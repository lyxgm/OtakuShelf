import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FavoriteQuotes } from "./FavoriteQuotes";
import { Link } from "react-router-dom";
import { useAddEntry, type Entry } from "@/hooks/useEntries";

import {
  CATEGORIES,
  categoryColor,
  categoryLabel,
} from "@/lib/categories";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


interface HeroRecommendationProps {
  entries: Entry[];
  firstName: string;
}

interface AniListMedia {
  id: number;
  bannerImage: string | null;
  coverImage: { extraLarge: string };
  title: { romaji: string; english: string | null };
  description: string;
  genres: string[];
  averageScore: number;
  seasonYear: number;
}

const QUERY = `
query($genre:String){
  Page(page:1,perPage:30){
    media(type:ANIME,sort:TRENDING_DESC,genre:$genre,isAdult:false){
      id
      bannerImage
      description(asHtml:false)
      genres
      averageScore
      seasonYear
      title{romaji english}
      coverImage{extraLarge}
    }
  }
}`;

export function HeroRecommendation({entries, firstName}:HeroRecommendationProps){
  const [shows,setShows]=useState<AniListMedia[]>([]);
  const [current,setCurrent]=useState(0);
  const [loading,setLoading]=useState(true);
  const [paused,setPaused]=useState(false);
  const timer=useRef<ReturnType<typeof setInterval>|null>(null);
  const addEntry = useAddEntry();

  const greeting=useMemo(()=>{
    const h=new Date().getHours();
    if(h<12) return "🌅 Good Morning";
    if(h<17) return "☀️ Good Afternoon";
    if(h<21) return "🌆 Good Evening";
    return "🌙 Good Night";
  },[]);

  const today=useMemo(()=>new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}),[]);

  const favoriteGenre=useMemo(()=>{
    const m=new Map<string,number>();
    entries.forEach(e=>e.genres?.forEach(g=>m.set(g,(m.get(g)||0)+1)));
    return [...m.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]??null;
  },[entries]);

  useEffect(()=>{
    (async()=>{
      setLoading(true);
      try{
        const res=await fetch("https://graphql.anilist.co",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({query:QUERY,variables:{genre:favoriteGenre}})
        });
        const json=await res.json();
        const ids=new Set(entries.map(e=>Number(e.id)));
        const media=(json?.data?.Page?.media??[]).filter((m:AniListMedia)=>!ids.has(m.id));
        media.sort(()=>Math.random()-0.5);
        setShows(media);
      }finally{setLoading(false);}
    })();
  },[favoriteGenre,entries]);

  useEffect(()=>{
    if(paused||shows.length<2) return;
    timer.current=setInterval(()=>setCurrent(p=>(p+1)%shows.length),8000);
    return ()=>{ if(timer.current) clearInterval(timer.current); };
  },[paused,shows.length]);

  if(loading) return <div className="hidden lg:block h-[240px] rounded-2xl bg-card animate-pulse"/>;

  if(!shows.length) return null;

  const hero=shows[current];
  const existingEntry = entries.find(
      (entry) => entry.anilist_id === hero.id
    );

  return (
    <section
        className="group relative hidden h-[400px] lg:block overflow-hidden rounded-2xl border border-border"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        >
        {/* Background */}
        <img
            src={hero.bannerImage || hero.coverImage.extraLarge}
            alt={hero.title.english ?? hero.title.romaji}
            className="absolute inset-0 h-full w-full object-cover object-right scale-110 transition-transform duration-[12000ms] group-hover:scale-105"
        />

            {/* ========================================= */}
            {/* BACKGROUND OVERLAYS */}
            {/* ========================================= */}

            {/* EDIT: Overlay darkness (via-black/85, to-black/20) */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/20" />

            {/* EDIT: Vignette strength (180px blur) */}
            <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(0,0,0,0.85)]" />

            {/* ========================================= */}
            {/* CONTENT */}
            {/* ========================================= */}

            <div
            className="
                relative z-10
                flex h-full flex-col justify-center

                max-w-[560px]   /* EDIT: Content width */
                px-8            /* EDIT: Left & right padding */
            "
            >

                {/* ===================================== */}
                {/* GREETING */}
                {/* ===================================== */}

                <p
                className="
                    text-sm       /* EDIT: Greeting font size */
                    font-normal
                    text-primary
                "
                >
                {greeting}

                <span
                    className="
                    ml-1         /* EDIT: Space before date */
                    text-muted-foreground
                    "
                >
                    • {today}
                </span>
                </p>

                {/* ===================================== */}
                {/* WELCOME TITLE */}
                {/* ===================================== */}

                <h1
                className="
                    mt-1               /* EDIT: Space below greeting */

                    font-display
                    font-bold
                    leading-tight

                    text-1xl           /* EDIT: Desktop title size */
                    xl:text-[30px]     /* EDIT: Large screen size */
                "
                >
                Welcome back,
                <br />

                <span className="text-primary capitalize">
                    {firstName}
                </span>
                </h1>

                {/* ===================================== */}
                {/* SUBTITLE */}
                {/* ===================================== */}

                <p
                className="
                    mt-1             /* EDIT: Space below title */
                    text-sm          /* EDIT: Subtitle font size */
                    text-muted-foreground
                "
                >
                Ready to continue your journey?
                </p>

                {/* ===================================== */}
                {/* RECOMMENDATION */}
                {/* ===================================== */}

                <div
                className="
                    mt-20             /* EDIT: Space before recommendation */
                "
                >

                {/* Recommendation Label */}

                <p
                    className="
                    text-xs                     /* EDIT: Label font size */
                    font-normal
                    uppercase
                    leading-tight

                    tracking-[0.1em]           /* EDIT: Letter spacing */

                    text-violet-300
                    "
                >
                    {favoriteGenre
                    ? `Because you like ${favoriteGenre}`
                    : "Trending Now"}
                </p>

                {/* Anime Title */}

                <h2
                    className="
                        mt-1
                        text-lg
                        font-bold
                        leading-tight
                        truncate
                    "
                    >
                    {hero.title.english ?? hero.title.romaji}
                </h2>

                {/* ===================================== */}
                {/* STATS */}
                {/* ===================================== */}

                <div
                    className="
                    mt-1.5               /* EDIT: Space below anime title */

                    flex flex-wrap
                    items-center

                    gap-4              /* EDIT: Space between stats */

                    text-xs            /* EDIT: Stats font size */
                    "
                >

                    <span
                    className="
                        text-muted-foreground
                       
                    "
                    >
                    ⭐ {hero.averageScore ?? "--"}%
                    </span>

                    <span className="text-muted-foreground">
                    {hero.seasonYear}
                    </span>

                    {hero.genres.slice(0, 2).map((genre) => (
                    <span
                        key={genre}
                        className="
                        text-muted-foreground
                        /* EDIT: Genre font */
                        "
                    >
                        {genre}
                    </span>
                    ))}

                </div>

                {/* ===================================== */}
                {/* BUTTONS */}
                {/* ===================================== */}

                <div
                    className="
                    mt-3          /* EDIT: Space above buttons */

                    flex

                    gap-3         /* EDIT: Space between buttons */
                    "
                >

                    {/* Primary Button */}

                    {existingEntry ? (
  <Button
    size="sm"
    className="h-8 px-4 rounded-xl text-xs"
    asChild
  >
    <Link to={`/library/${existingEntry.id}`}>
      View in Library
    </Link>
  </Button>
) : (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        size="sm"
        className="h-8 px-4 rounded-xl text-xs"
        disabled={addEntry.isPending}
      >
        {addEntry.isPending ? "Adding..." : "+ Add to Library"}
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="start" className="w-52">
      <DropdownMenuLabel>Add to Library</DropdownMenuLabel>
      <DropdownMenuSeparator />

      {CATEGORIES.map((category) => (
        <DropdownMenuItem
          key={category}
          className="gap-2 rounded-lg"
          onClick={() =>
            addEntry.mutate({
              anilist_id: hero.id,
              title: hero.title.english ?? hero.title.romaji,
              synopsis: hero.description,
              type: "ANIME",
              format: null,
              season: null,
              season_year: hero.seasonYear,
              year: hero.seasonYear,
              episodes: null,
              chapters: null,
              volumes: null,
              duration: null,
              genres: hero.genres,
              release_status: null,
              cover_image: hero.coverImage.extraLarge,
              banner_image: hero.bannerImage,
              category,
              is_favorite: false,
              rewatch_count: 0,
              quote: null,
            })
          }
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: categoryColor(category) }}
          />
          {categoryLabel(category, "ANIME")}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
)}

                    {/* Secondary Button */}

                    <Button
                    size="sm"
                    variant="outline"
                    className="
                        h-8          /* EDIT: Button height */
                        px-4          /* EDIT: Button width */
                        rounded-xl
                        text-xs       /* EDIT: Stats font size */
                    "
                    asChild
                    >
                    <a
                        href={`https://anilist.co/anime/${hero.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View Details
                    </a>
                    </Button>

                </div>

                </div>

            </div>

            {/* ========================================= */}
            {/* NEXT ARROW */}
            {/* ========================================= */}

            <button
            onClick={() =>
                setCurrent((current + 1) % shows.length)
            }
            className="
                absolute

                right-8          /* EDIT: Distance from right */

                top-1/2
                -translate-y-1/2

                flex
                items-center
                justify-center

                h-14             /* EDIT: Arrow button height */
                w-14             /* EDIT: Arrow button width */

                rounded-full

                bg-black/10      /* EDIT: Background opacity */

                backdrop-blur

                transition
                hover:bg-black/20
            "
            >
            <span
                className="
                text-xl         /* EDIT: Arrow icon size */
                "
            >
                →
            </span>
            </button>

            {/* ========================================= */}
            {/* CAROUSEL INDICATORS (5 Dots Infinite) */}
            {/* ========================================= */}

            <div
            className="
                absolute
                bottom-6
                left-1/2
                -translate-x-1/2
                flex
                gap-3
            "
            >
            {[0, 1, 2, 3, 4].map((dot) => (
                <button
                key={dot}
                onClick={() => {
                    // Jump to the closest recommendation that matches this dot
                    setCurrent(dot % shows.length);
                }}
                className={`
                    rounded-full transition-all duration-300
                    ${
                    current % 5 === dot
                        ? "h-2 w-8 bg-primary"
                        : "h-2 w-2 bg-white/40 hover:bg-white/70"
                    }
                `}
                />
            ))}
            </div>
        </section>
  );
}