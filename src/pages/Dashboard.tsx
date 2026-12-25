
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock3,
  Film,
  LoaderCircle,
  Play,
  RefreshCw,
  TrendingUp,
  UserRound,
  Eye,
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

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Film;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111111] px-5 py-10 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-[#E50914]/10 text-[#E50914]">
        <Icon size={25} />
      </div>

      <h3 className="mt-5 font-semibold text-white">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#A3A3A3]">
        {description}
      </p>

      <Link
        to="/explore"
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#E50914] transition hover:text-white"
      >
        Explore Movies <ArrowRight size={15} />
      </Link>
    </div>
  );
}

function MovieCard({
  movie,
  watched,
}: {
  movie: WatchlistMovie;
  watched?: boolean;
}) {
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  return (
    <article className="group min-w-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#141414] transition duration-300 hover:-translate-y-1 hover:border-[#E50914]/40">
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
            <span className="text-xs">Poster unavailable</span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/90 to-transparent" />

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs font-semibold text-white">
          {watched ? (
            <>
              <CheckCircle2 size={14} className="text-green-500" />
              Watched
            </>
          ) : (
            <>
              <Play size={14} className="text-[#E50914]" />
              To Watch
            </>
          )}
        </div>
      </Link>

      <div className="p-3">
        <Link
          to={`/movie/${movie.movie_id}`}
          className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-white transition hover:text-[#E50914]"
        >
          {movie.movie_title}
        </Link>

        <Link
          to={`/movie/${movie.movie_id}`}
          className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-white/[0.07] px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-[#E50914] hover:text-white"
        >
          View Details <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}

function Dashboard() {
  const [movies, setMovies] = useState<WatchlistMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("Movie Explorer");
  const [authenticated, setAuthenticated] = useState(false);

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setAuthenticated(false);
        setMovies([]);
        setUsername("Movie Explorer");
        return;
      }

      setAuthenticated(true);

      const displayName =
        user.user_metadata?.username ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Movie Explorer";

      setUsername(displayName);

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
      console.error("Dashboard fetch error:", err);
      setError("Unable to load your dashboard. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  // Get the first letter of the user's first name.
  const firstName = username.trim().split(/\s+/)[0] || "M";
  const profileInitial = firstName.charAt(0).toUpperCase();

  const watchedMovies = useMemo(
    () => movies.filter((movie) => movie.is_watched),
    [movies]
  );

  const toWatchMovies = useMemo(
    () => movies.filter((movie) => !movie.is_watched),
    [movies]
  );

  const completionRate =
    movies.length > 0
      ? Math.round((watchedMovies.length / movies.length) * 100)
      : 0;

  const stats = [
    {
      label: "Total Movies",
      value: movies.length.toString(),
      icon: Film,
    },
    {
      label: "Movies Watched",
      value: watchedMovies.length.toString(),
      icon: CheckCircle2,
    },
    {
      label: "To Watch",
      value: toWatchMovies.length.toString(),
      icon: Bookmark,
    },
    {
      label: "Completion Rate",
      value: `${completionRate}%`,
      icon: TrendingUp,
    },
  ];

  const latestToWatch = toWatchMovies.slice(0, 6);
  const latestWatched = watchedMovies.slice(0, 6);

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      {/* DASHBOARD HERO */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(229,9,20,0.13),transparent_55%)]" />

        <div className="relative mx-auto max-w-[1500px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 lg:px-12 lg:pt-16">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E50914]/25 bg-[#E50914]/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[#E50914]">
                <UserRound size={13} />
                YOUR PERSONAL SPACE
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Your <span className="text-[#E50914]">Dashboard.</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#A3A3A3] sm:text-base">
                Keep track of your movies, discover new stories and
                build your personal movie collection.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void fetchDashboard(true)}
                disabled={loading || refreshing}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#171717] px-5 py-3 text-sm font-bold text-white transition hover:border-white/20 hover:bg-[#222] disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <Link
                to="/explore"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#c90812]"
              >
                Discover Movies
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          {/* PROFILE CARD */}
          <div className="mt-10 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#141414]/80 p-5 backdrop-blur-xl sm:p-6">
            <div
              className={`flex size-14 shrink-0 items-center justify-center rounded-full border border-white/10 text-white shadow-lg ${
                authenticated
                  ? "bg-[#E50914] shadow-[#E50914]/20"
                  : "bg-[#252525]"
              }`}
              aria-label={
                authenticated
                  ? `${firstName}'s profile avatar`
                  : "Guest profile"
              }
            >
              {authenticated ? (
                <span className="text-2xl font-black">
                  {profileInitial}
                </span>
              ) : (
                <UserRound size={27} />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wider text-[#A3A3A3]">
                WELCOME BACK
              </p>

              <h2 className="mt-1 truncate text-lg font-bold sm:text-xl">
                {username}
              </h2>

              <p className="mt-1 text-xs text-[#737373]">
                Your cinematic journey starts here.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-12">
        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-4 text-sm text-red-400"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void fetchDashboard()}
              className="font-semibold text-white underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
            <LoaderCircle
              size={36}
              className="animate-spin text-[#E50914]"
            />
            <p className="text-sm text-zinc-400">
              Loading your dashboard...
            </p>
          </div>
        ) : !authenticated ? (
          <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
            <UserRound size={40} className="text-[#E50914]" />
            <h2 className="mt-5 text-2xl font-bold">Login Required</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Sign in to access your personal dashboard.
            </p>
            <Link
              to="/auth?mode=login"
              className="mt-6 rounded-xl bg-[#E50914] px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <>
            {/* STATISTICS */}
            <section className="pt-10">
              <div className="mb-6">
                <p className="text-[10px] font-bold tracking-[0.22em] text-[#E50914]">
                  YOUR ACTIVITY
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  Viewing Overview
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 transition hover:border-[#E50914]/30 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-[#A3A3A3]">
                        {stat.label}
                      </p>
                      <stat.icon
                        size={19}
                        className="text-[#E50914]"
                      />
                    </div>

                    <p className="mt-5 text-3xl font-black">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* UP NEXT */}
            <section className="pt-16">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                    <Play size={19} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Up Next</h2>
                    <p className="mt-1 text-xs text-[#737373]">
                      Movies waiting in your watchlist.
                    </p>
                  </div>
                </div>

                <Link
                  to="/watchlist"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#E50914] transition hover:text-white"
                >
                  View Watchlist <ArrowRight size={14} />
                </Link>
              </div>

              {latestToWatch.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6">
                  {latestToWatch.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Bookmark}
                  title="Nothing in your queue"
                  description="Add movies to your watchlist and they will appear here."
                />
              )}
            </section>

            {/* WATCHED MOVIES */}
            <section className="pt-16">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                  <Clock3 size={19} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">Watched Movies</h2>
                  <p className="mt-1 text-xs text-[#737373]">
                    Movies you have marked as watched.
                  </p>
                </div>
              </div>

              {latestWatched.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6">
                  {latestWatched.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      watched
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Eye}
                  title="Your history is waiting"
                  description="Mark movies as watched in your watchlist to see them here."
                />
              )}
            </section>

            {/* COLLECTION OVERVIEW */}
            <section className="py-16">
              <div className="grid gap-5 lg:grid-cols-2">
                <Link
                  to="/watchlist"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141414] p-6 transition hover:border-[#E50914]/40"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                      <Bookmark size={22} />
                    </div>

                    <div>
                      <h3 className="font-bold">My Watchlist</h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {movies.length} saved movies
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    size={20}
                    className="text-zinc-500 transition group-hover:translate-x-1 group-hover:text-[#E50914]"
                  />
                </Link>

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141414] p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-green-500/10 text-green-500">
                      <CheckCircle2 size={22} />
                    </div>

                    <div>
                      <h3 className="font-bold">Movies Completed</h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {watchedMovies.length} movies marked as watched
                      </p>
                    </div>
                  </div>

                  <span className="text-2xl font-black text-green-500">
                    {completionRate}%
                  </span>
                </div>
              </div>
            </section>

            {/* DISCOVERY CTA */}
            <section className="pb-20">
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#171717] p-7 sm:p-10">
                <div className="absolute -right-20 -top-28 size-64 rounded-full bg-[#E50914]/15 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-[#E50914]">
                      <TrendingUp size={17} />
                      <span className="text-[10px] font-bold tracking-[0.2em]">
                        KEEP DISCOVERING
                      </span>
                    </div>

                    <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                      There's more to explore.
                    </h2>

                    <p className="mt-3 max-w-lg text-sm leading-7 text-[#A3A3A3]">
                      Find your next favorite movie and build a
                      collection of stories worth remembering.
                    </p>
                  </div>

                  <Link
                    to="/explore"
                    className="inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#c90812]"
                  >
                    Explore Now <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default Dashboard;
