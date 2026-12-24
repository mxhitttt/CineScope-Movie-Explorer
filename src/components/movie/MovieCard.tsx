
import { Bookmark, Star, Film } from "lucide-react";

export interface Movie {
  id: number;
  title: string;
  posterUrl: string | null;
  releaseDate?: string;
  rating?: number;
  overview?: string;
}

interface MovieCardProps {
  movie: Movie;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (movie: Movie) => void;
}

function MovieCard({
  movie,
  isInWatchlist = false,
  onToggleWatchlist,
}: MovieCardProps) {
  const releaseYear = movie.releaseDate
    ? new Date(movie.releaseDate).getFullYear()
    : "Coming Soon";

  const rating =
    typeof movie.rating === "number"
      ? movie.rating.toFixed(1)
      : "N/A";

  return (
    <article className="group relative w-full min-w-0 overflow-hidden rounded-xl border border-[#292929] bg-[#171717] transition-all duration-300 hover:-translate-y-1 hover:border-[#E50914]/60 hover:shadow-xl hover:shadow-black/40">

      {/* Movie Poster */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#222222]">

        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} movie poster`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#737373]">
            <Film size={42} strokeWidth={1.3} />
            <span className="text-xs font-medium">
              No Poster Available
            </span>
          </div>
        )}

        {/* Rating */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/80 px-2.5 py-1.5 backdrop-blur-sm">
          <Star
            size={14}
            fill="#E50914"
            color="#E50914"
          />
          <span className="text-xs font-bold text-white">
            {rating}
          </span>
        </div>

        {/* Watchlist Button */}
        {onToggleWatchlist && (
          <button
            type="button"
            onClick={() => onToggleWatchlist(movie)}
            aria-label={
              isInWatchlist
                ? `Remove ${movie.title} from watchlist`
                : `Add ${movie.title} to watchlist`
            }
            aria-pressed={isInWatchlist}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 ${
              isInWatchlist
                ? "border-[#E50914] bg-[#E50914] text-white"
                : "border-white/20 bg-black/80 text-white hover:border-[#E50914] hover:bg-[#E50914]"
            }`}
          >
            <Bookmark
              size={17}
              fill={isInWatchlist ? "currentColor" : "none"}
            />
          </button>
        )}

        {/* Bottom Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/90 to-transparent opacity-80" />

        <span className="absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
          Movie
        </span>
      </div>

      {/* Movie Details */}
      <div className="space-y-2 p-3.5">
        <h3
          title={movie.title}
          className="truncate text-sm font-bold text-white transition-colors group-hover:text-[#E50914]"
        >
          {movie.title}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#A3A3A3]">
            {releaseYear}
          </span>

          <span className="flex items-center gap-1 text-xs font-medium text-[#A3A3A3]">
            <Star size={12} color="#E50914" />
            {rating}
          </span>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
