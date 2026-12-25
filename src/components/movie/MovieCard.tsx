
import { Link } from "react-router-dom";
import { Bookmark, Star, Film } from "lucide-react";

export interface Movie {
  id: number;
  title: string;
  posterUrl: string | null;
  posterPath?: string | null;
  releaseDate?: string;
  rating?: number;
  overview?: string;
}

interface MovieCardProps {
  movie: Movie;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (movie: Movie) => void;
}

interface OptimizedPoster {
  src: string;
  srcSet?: string;
}

function getOptimizedPoster(url: string | null): OptimizedPoster | null {
  if (!url) return null;

  try {
    const imageUrl = new URL(url);

    if (imageUrl.hostname !== "image.tmdb.org") {
      return { src: url };
    }

    const originalPath = imageUrl.pathname;

    const getSizedUrl = (size: string) => {
      const sizedUrl = new URL(imageUrl.toString());

      sizedUrl.pathname = originalPath.replace(
        /\/t\/p\/(?:original|w\d+)\//,
        `/t/p/${size}/`
      );

      return sizedUrl.toString();
    };

    return {
      src: getSizedUrl("w342"),
      srcSet: [
        `${getSizedUrl("w185")} 185w`,
        `${getSizedUrl("w342")} 342w`,
        `${getSizedUrl("w500")} 500w`,
      ].join(", "),
    };
  } catch {
    return { src: url };
  }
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

  const poster = getOptimizedPoster(movie.posterUrl);

  return (
    <article className="group relative w-full min-w-0 overflow-hidden rounded-xl border border-[#292929] bg-[#171717] transition-all duration-300 hover:-translate-y-1 hover:border-[#E50914]/60 hover:shadow-xl hover:shadow-black/40">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#222222]">
        <Link
          to={`/movie/${movie.id}`}
          aria-label={`View ${movie.title} details`}
          className="block h-full w-full"
        >
          {poster ? (
            <img
              src={poster.src}
              srcSet={poster.srcSet}
              sizes="(max-width: 639px) 44vw, (max-width: 1023px) 28vw, 224px"
              alt={`${movie.title} movie poster`}
              width={342}
              height={513}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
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
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/80 px-2.5 py-1.5 backdrop-blur-sm">
          <Star size={14} fill="#E50914" color="#E50914" />
          <span className="text-xs font-bold text-white">
            {rating}
          </span>
        </div>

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
            className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 ${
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

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/90 to-transparent opacity-80" />

        <span className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
          Movie
        </span>
      </div>

      <div className="space-y-2 p-3.5">
        <Link
          to={`/movie/${movie.id}`}
          title={movie.title}
          className="block truncate text-sm font-bold text-white transition-colors group-hover:text-[#E50914]"
        >
          {movie.title}
        </Link>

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
