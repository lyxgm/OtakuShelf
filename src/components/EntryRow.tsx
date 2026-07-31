import { Link, useLocation } from "react-router-dom";
import { Heart, Trash2, RotateCcw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, categoryColor, categoryLabel, TYPE_LABELS, type Category } from "@/lib/categories";
import { useDeleteEntry, useUpdateEntry, type Entry } from "@/hooks/useEntries";
import { cn } from "@/lib/utils";
import { formatLabel } from "@/lib/anilist";
import { toast } from "@/hooks/use-toast";

interface Props {
  entry: Entry;
}

export function EntryRow({ entry }: Props) {
  const updateEntry = useUpdateEntry();
  const deleteEntry = useDeleteEntry();
  const location = useLocation();

  const countLabel =
    entry.type === "ANIME"
      ? entry.episodes
        ? `${entry.episodes} ep`
        : "—"
      : entry.chapters
        ? `${entry.chapters} ch`
        : entry.volumes
          ? `${entry.volumes} vol`
          : "—";

  return (
    <div className="group flex items-center gap-3 sm:gap-4 p-3 rounded-lg bg-card border border-border hover:border-primary/40 transition-colors">
      <Link to={`/title/${entry.id}`} state={{ from: location.pathname + location.search }} className="flex-shrink-0">
        {entry.cover_image ? (
          <img
            src={entry.cover_image}
            alt={entry.title}
            loading="lazy"
            className="w-12 h-16 sm:w-14 sm:h-20 object-cover rounded-md"
          />
        ) : (
          <div className="w-12 h-16 sm:w-14 sm:h-20 rounded-md bg-muted" />
        )}
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/title/${entry.id}`} state={{ from: location.pathname + location.search }} className="block">
          <h3 className="text-sm font-semibold truncate hover:text-primary transition-colors">
            {entry.title}
          </h3>
        </Link>
        <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span>{TYPE_LABELS[entry.type]}</span>
          {entry.format && <span>· {formatLabel(entry.format)}</span>}
          {entry.year && <span>· {entry.year}</span>}
          <span>· {countLabel}</span>
          {entry.release_status && <span>· {entry.release_status}</span>}
        </div>
        {entry.genres && entry.genres.length > 0 && (
          <div className="hidden sm:flex flex-wrap gap-1 mt-1.5">
            {entry.genres.slice(0, 3).map((g) => (
              <span
                key={g}
                className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-secondary text-muted-foreground"
              >
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <button
          onClick={() =>
            updateEntry.mutate({ id: entry.id, patch: { rewatch_count: (entry.rewatch_count ?? 0) + 1 } })
          }
          aria-label="Increase rewatch count"
          title={`Rewatched ${entry.rewatch_count ?? 0}x — click to +1`}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-secondary transition-colors text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {entry.rewatch_count ?? 0}
        </button>
        <button
          onClick={() =>
            updateEntry.mutate({ id: entry.id, patch: { is_favorite: !entry.is_favorite } })
          }
          aria-label={entry.is_favorite ? "Remove from favorites" : "Add to favorites"}
          className="p-2 rounded-md hover:bg-secondary transition-colors"
        >
          <Heart
            className={cn(
              "h-4 w-4",
              entry.is_favorite ? "fill-[hsl(var(--favorite))] text-[hsl(var(--favorite))]" : "text-muted-foreground",
            )}
          />
        </button>
        <Select
          value={entry.category}
          onValueChange={(v) => updateEntry.mutate({ id: entry.id, patch: { category: v as Category } })}
        >
          <SelectTrigger className="hidden sm:flex h-8 w-[140px] md:w-[160px] bg-secondary border-border text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c} className="text-xs">
                <span className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: categoryColor(c) }}
                  />
                  {categoryLabel(c, entry.type)}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span
          className="sm:hidden w-2 h-2 rounded-full"
          style={{ backgroundColor: categoryColor(entry.category) }}
          title={categoryLabel(entry.category, entry.type)}
        />
        <button
          onClick={() =>
            deleteEntry.mutate(entry.id, {
              onSuccess: () => toast({ title: "Removed", description: entry.title }),
            })
          }
          aria-label="Remove entry"
          className="p-2 rounded-md hover:bg-destructive/20 hover:text-destructive transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}