
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Eye,
  EyeOff,
  Film,
  LoaderCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { supabase } from "../lib/supabase";

interface WatchlistMovie {
  id: string;
  user_id: string;
  movie_id: number;
  movie_title: string;
  poster_path: string | null;
  is_watched: boolean;
  created_at: string;
}

type FilterType = "all" | "to-watch" | "watched";

function Watchlist() {
  const [movies, setMovies] = useState<WatchlistMovie[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Fetch the current user's watchlist.
  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setUserId(null);
        setIsAuthenticated(false);
        setMovies([]);
        return;
      }

      setUserId(user.id);
      setIsAuthenticated(true);

      const { data, error: fetchError } = await supabase
        .from("watchlist")
        .select(
          "id, user_id, movie_id, movie_title, poster_path, is_watched, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setMovies((data ?? []) as WatchlistMovie[]);
    } catch (err) {
      console.error("Watchlist fetch error:", err);
      setError("Unable to load your watchlist. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWatchlist();
  }, [fetchWatchlist]);

  // Filter movies.
  const filteredMovies = useMemo(() => {
    switch (activeFilter) {
      case "watched":
        return movies.filter((movie) => movie.is_watched);

      case "to-watch":
        return movies.filter((movie) => !movie.is_watched);

      default:
        return movies;
    }
  }, [movies, activeFilter]);

  // Statistics.
  const watchedCount = useMemo(
    () => movies.filter((movie) => movie.is_watched).length,
    [movies]
  );

  const toWatchCount = movies.length - watchedCount;

  // Toggle watched status.
  const handleToggleWatched = async (movie: WatchlistMovie) => {
    if (!userId || busyId) return;

    setBusyId(movie.id);
    setError("");

    try {
      const { data, error: updateError } = await supabase
        .from("watchlist")
        .update({ is_watched: !movie.is_watched })
        .eq("id", movie.id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!data) {
        throw new Error("Movie could not be updated.");
      }

      setMovies((currentMovies) =>
        currentMovies.map((item) =>
          item.id === movie.id
            ? { ...item, is_watched: !movie.is_watched }
            : item
        )
      );
    } catch (err) {
      console.error("Watchlist update error:", err);
      setError("Unable to update movie status. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  // Remove movie from watchlist.
  const handleRemove = async (movie: WatchlistMovie) => {
    if (!userId || busyId) return;

    setBusyId(movie.id);
    setError("");

    try {
      const { data, error: deleteError } = await supabase
        .from("watchlist")
        .delete()
        .eq("id", movie.id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

      if (deleteError) throw deleteError;

      if (!data) {
        throw new Error("Movie could not be removed.");
      }

      setMovies((currentMovies) =>
        currentMovies.filter((item) => item.id !== movie.id)
      );
    } catch (err) {
      console.error("Watchlist delete error:", err);
      setError("Unable to remove movie. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const filters: {
    label: string;
    value: FilterType;
    count: number;
  }[] = [
    { label: "All Movies", value: "all", count: movies.length },
    { label: "To Watch", value: "to-watch", count: toWatchCount },
    { label: "Watched", value: "watched", count: watchedCount },
  ];

  return (
    <section className="min-h-[80vh] bg-[#090909] px-4 py-10 text-white sm:px-6 sm:py-14 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* Page Header */}
        <div className="mb-9 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#E50914]">
              <Bookmark size={16} />
              Your Collection
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              My Watchlist
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
              Keep track of the movies you want to watch and the ones
              you have already enjoyed.
            </p>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => void fetchWatchlist()}
              disabled={loading || Boolean(busyId)}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#151515] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-[#222] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          )}
        </div>

        {/* Authentication State */}
        {!loading && !isAuthenticated && (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#111111] px-5 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E50914]/10">
              <Bookmark size={30} className="text-[#E50914]" />
            </div>

            <h2 className="text-xl font-bold">
              Login Required
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-400">
              Please sign in to access and manage your personal watchlist.
            </p>

            <Link
              to="/auth?mode=login"
              className="mt-6 rounded-lg bg-[#E50914] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Statistics */}
        {isAuthenticated && (
          <>
            <div className="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="rounded-xl border border-white/10 bg-[#111111] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Total Movies</span>
                  <Film size={19} className="text-[#E50914]" />
                </div>
                <p className="text-3xl font-bold">{movies.length}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111111] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-zinc-400">To Watch</span>
                  <Eye size={19} className="text-[#E50914]" />
                </div>
                <p className="text-3xl font-bold">{toWatchCount}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111111] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Watched</span>
                  <CheckCircle2 size={19} className="text-green-500" />
                </div>
                <p className="text-3xl font-bold">{watchedCount}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="mb-7 flex flex-wrap items-center gap-2 border-b border-white/10 pb-5">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  aria-pressed={activeFilter === filter.value}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors sm:px-4 ${
                    activeFilter === filter.value
                      ? "bg-[#E50914] text-white"
                      : "bg-[#151515] text-zinc-400 hover:bg-[#222222] hover:text-white"
                  }`}
                >
                  {filter.label}
                  <span className="ml-2 opacity-75">
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
              >
                <span>{error}</span>

                <button
                  type="button"
                  onClick={() => void fetchWatchlist()}
                  className="font-semibold text-white underline underline-offset-4"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
                <LoaderCircle
                  size={34}
                  className="animate-spin text-[#E50914]"
                />
                <p className="text-sm text-zinc-400">
                  Loading your watchlist...
                </p>
              </div>
            ) : filteredMovies.length === 0 ? (
              /* Empty State */
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111111] px-5 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E50914]/10">
                  <Clapperboard size={30} className="text-[#E50914]" />
                </div>

                <h2 className="text-xl font-bold">
                  {movies.length === 0
                    ? "Your Watchlist is Empty"
                    : activeFilter === "watched"
                      ? "No Watched Movies Yet"
                      : "No Movies Left to Watch"}
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                  {movies.length === 0
                    ? "Explore movies and add your favourites to your personal collection."
                    : "Movies matching this filter will appear here."}
                </p>

                {movies.length === 0 && (
                  <Link
                    to="/explore"
                    className="mt-6 rounded-lg bg-[#E50914] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
                  >
                    Explore Movies
                  </Link>
                )}
              </div>
            ) : (
              /* Movie Grid */
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {filteredMovies.map((movie) => {
                  const posterUrl = movie.poster_path
                    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                    : null;

                  const isBusy = busyId === movie.id;

                  return (
                    <article
                      key={movie.id}
                      className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#111111] transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
                    >
                      <Link
                        to={`/movie/${movie.movie_id}`}
                        className="relative block aspect-[2/3] overflow-hidden bg-[#1b1b1b]"
                      >
                        {posterUrl ? (
                          <img
                            src={posterUrl}
                            alt={`${movie.movie_title} poster`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-3 text-zinc-600">
                            <Film size={35} />
                            <span className="px-2 text-center text-xs">
                              Poster unavailable
                            </span>
                          </div>
                        )}

                        {movie.is_watched && (
                          <div className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-[10px] font-bold text-white">
                            <CheckCircle2 size={12} />
                            WATCHED
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
                      </Link>

                      <div className="p-2.5 sm:p-3">
                        <Link
                          to={`/movie/${movie.movie_id}`}
                          className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-white transition-colors hover:text-[#E50914]"
                        >
                          {movie.movie_title}
                        </Link>

                        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            disabled={isBusy || Boolean(busyId)}
                            onClick={() => void handleToggleWatched(movie)}
                            aria-label={
                              movie.is_watched
                                ? "Mark as to watch"
                                : "Mark as watched"
                            }
                            className="flex min-w-0 items-center justify-center gap-1 rounded-md bg-white/10 px-1.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:px-2"
                          >
                            {isBusy ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : movie.is_watched ? (
                              <EyeOff size={14} />
                            ) : (
                              <Eye size={14} />
                            )}

                            <span className="truncate">
                              {movie.is_watched ? "Unwatch" : "Watched"}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || Boolean(busyId)}
                            onClick={() => void handleRemove(movie)}
                            aria-label={`Remove ${movie.movie_title} from watchlist`}
                            className="flex min-w-0 items-center justify-center gap-1 rounded-md bg-red-500/10 px-1.5 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:px-2"
                          >
                            <Trash2 size={14} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default Watchlist;
