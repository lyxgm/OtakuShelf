import { Heart, MoreVertical, Trash2, RotateCcw } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CATEGORIES, categoryColor, categoryLabel, type Category } from "@/lib/categories";
import { TYPE_LABELS } from "@/lib/categories";
import { useDeleteEntry, useUpdateEntry, type Entry } from "@/hooks/useEntries";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface Props {
  entry: Entry;
}

export function EntryCard({ entry }: Props) {
  const updateEntry = useUpdateEntry();
  const deleteEntry = useDeleteEntry();
  const location = useLocation();

  function toggleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    updateEntry.mutate({ id: entry.id, patch: { is_favorite: !entry.is_favorite } });
  }

  function bumpRewatch(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    updateEntry.mutate({ id: entry.id, patch: { rewatch_count: (entry.rewatch_count ?? 0) + 1 } });
  }

  function setCategory(c: Category) {
    updateEntry.mutate({ id: entry.id, patch: { category: c } });
  }

  function handleDelete() {
    deleteEntry.mutate(entry.id, {
      onSuccess: () => toast({ title: "Removed", description: entry.title }),
    });
  }

  const countLabel =
    entry.type === "ANIME"
      ? entry.episodes
        ? `${entry.episodes} ep`
        : null
      : entry.chapters
        ? `${entry.chapters} ch`
        : entry.volumes
          ? `${entry.volumes} vol`
          : null;

  return (
    <div className="group relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card)]">
      <Link to={`/title/${entry.id}`} state={{ from: location.pathname + location.search }} className="block">
        <div className="aspect-[2/3] relative overflow-hidden bg-muted">
          {entry.cover_image ? (
            <img
              src={entry.cover_image}
              alt={entry.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30" />
          )}
          <div
            className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full ring-2 ring-background"
            style={{ backgroundColor: categoryColor(entry.category) }}
            title={categoryLabel(entry.category, entry.type)}
          />
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <button
              onClick={bumpRewatch}
              aria-label="Increase rewatch count"
              title={`Rewatched ${entry.rewatch_count ?? 0}x — click to +1`}
              className="inline-flex items-center gap-1 px-1.5 py-1 rounded-full bg-background/70 backdrop-blur hover:bg-background transition-colors text-[11px] font-medium"
            >
              <RotateCcw className="h-3 w-3" />
              {entry.rewatch_count ?? 0}
            </button>
            <button
              onClick={toggleFav}
              aria-label={entry.is_favorite ? "Remove from favorites" : "Add to favorites"}
              className="p-1.5 rounded-full bg-background/70 backdrop-blur hover:bg-background transition-colors"
            >
              <Heart
                className={cn(
                  "h-4 w-4 transition-colors",
                  entry.is_favorite ? "fill-[hsl(var(--favorite))] text-[hsl(var(--favorite))]" : "text-foreground/80",
                )}
              />
            </button>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        </div>
        <div className="p-3 pb-2">
          <h3 className="text-sm font-semibold leading-tight truncate" title={entry.title}>
            {entry.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {TYPE_LABELS[entry.type]}
            {countLabel && ` · ${countLabel}`}
            {entry.year && ` · ${entry.year}`}
          </p>
        </div>
      </Link>
      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="More actions"
              className="p-1.5 rounded-md bg-background/80 backdrop-blur hover:bg-background"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover">
            <DropdownMenuLabel>Move to</DropdownMenuLabel>
            {CATEGORIES.map((c) => (
              <DropdownMenuItem
                key={c}
                onClick={() => setCategory(c)}
                disabled={entry.category === c}
                className="gap-2"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: categoryColor(c) }}
                />
                {categoryLabel(c, entry.type)}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDelete} className="text-destructive gap-2">
              <Trash2 className="h-4 w-4" /> Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}