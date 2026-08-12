import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Hero />
      <Footer />
    </div>
  );
}

function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo/icon-only.png" alt="" className="h-7 w-7" />
          <span className="font-display font-bold text-base">
            <span className="text-foreground">Otaku</span>
            <span className="text-primary">Shelf</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {["Features", "Library", "Discover", "Pricing", "About"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link to="/auth">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Log in
            </Button>
          </Link>
          <Link to="/auth">
            <Button size="sm" className="rounded-lg">
              Sign up
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden pt-14">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/lp-bg.png"
          alt=""
          className="h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left: text */}
          <div className="max-w-xl animate-fade-in-up">
            <h1 className="font-display text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Your Collection.
              <br />
              <span className="text-primary">Your World.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              The all-in-one platform to collect, organize,
              and explore anime, manga, and light novels.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/auth">
                <Button size="lg" className="w-full rounded-xl sm:w-auto">
                  Start Your Shelf
                </Button>
              </Link>
              <Link to="/auth">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-xl border-border/60 bg-card/30 backdrop-blur hover:bg-card/60 sm:w-auto"
                >
                  Explore Library
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right: "S" icon */}
          <div className="flex items-center justify-center animate-fade-in [animation-delay:200ms]">
            <div className="relative">
              {/* Glow rings */}
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl scale-110" />
              <div className="absolute inset-4 rounded-full bg-primary/10 blur-2xl" />
              <img
                src="/logo/icon-only.png"
                alt="OtakuShelf"
                className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 object-contain drop-shadow-2xl animate-float"
                style={{ filter: "drop-shadow(0 0 40px hsl(16 95% 56% / 0.4))" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <img src="/logo/icon-only.png" alt="" className="h-6 w-6" />
            <span className="font-display font-bold text-sm">
              <span className="text-foreground">Otaku</span>
              <span className="text-primary">Shelf</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            OtakuShelf is more than a tracker. It's a home for the stories that shape you.
          </p>
          <Link to="/auth">
            <Button size="sm" className="rounded-lg">
              Get started
            </Button>
          </Link>
        </div>
      </div>
    </footer>
  );
}
