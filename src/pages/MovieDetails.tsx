
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  Clock3,
  Clapperboard,
  Film,
  Globe,
  Play,
  Star,
  Ticket,
  TrendingUp,
  Wallet,
} from "lucide-react";

import {
  getImageUrl,
  type TMDBMovie,
  type TMDBMovieDetails,
} from "../services/tmdb";

import {
  fetchMovieDetails,
  getMovieTrailer,
  getYouTubeThumbnail,
  getYouTubeTrailerUrl,
} from "../services/movieDetails";

import {
  getCurrentWatchlistUser,
  getWatchlistMovieIds,
  addMovieToWatchlist,
  removeMovieFromWatchlist,
  subscribeToWatchlistAuth,
} from "../services/watchlist";

type CastMember = {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
};

type CrewMember = {
  job: string;
  name: string;
};

type MovieGenre = {
  id: number;
  name: string;
};

type ProductionCompany = {
  id: number;
  name: string;
};

type ProductionCountry = {
  iso_3166_1: string;
  name: string;
};

type WatchlistMovie = {
  id: number;
  title: string;
  poster_path: string | null;
};

function formatRuntime(minutes?: number | null) {
  if (!minutes) return "Not available";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return hours
    ? `${hours}h ${remainingMinutes}m`
    : `${minutes}m`;
}

function formatMoney(amount?: number | null) {
  if (!amount) return "Not disclosed";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date?: string) {
  if (!date) return "Release date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function FloatingBackButton() {
  return (
    <>
      <style>
        {`
          @keyframes cineFloat {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-8px);
            }
          }
        `}
      </style>

      <Link
        to="/explore"
        style={{
          animation: "cineFloat 3s ease-in-out infinite",
        }}
        className="fixed left-4 top-24 z-[100] inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-black/40 px-4 py-2.5 text-sm font-semibold text-white shadow-xl backdrop-blur-xl transition-colors duration-300 hover:border-[#E50914] hover:bg-[#E50914] sm:left-7"
      >
        <ArrowLeft size={16} />
        Back to Explore
      </Link>
    </>
  );
}

function MovieCard({
  movie,
  isInWatchlist,
  isSaving,
  onToggleWatchlist,
}: {
  movie: TMDBMovie;
  isInWatchlist: boolean;
  isSaving: boolean;
  onToggleWatchlist: (movie: WatchlistMovie) => void;
}) {
  return (
    <div className="group min-w-0">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.07] bg-[#171717]">
        <Link
          to={`/movie/${movie.id}`}
          aria-label={`View ${movie.title} details`}
          className="absolute inset-0 z-0"
        >
          {movie.poster_path ? (
            <img
              src={getImageUrl(movie.poster_path, "w500") ?? undefined}
              alt={movie.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-white/20">
              <Film size={36} />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />

          <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white backdrop-blur">
            <Star size={12} className="fill-[#E50914] text-[#E50914]" />
            {movie.vote_average?.toFixed(1) ?? "N/A"}
          </div>

          <div className="absolute right-3 top-3 flex size-8 translate-y-1 items-center justify-center rounded-full bg-[#E50914] text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight size={17} />
          </div>
        </Link>

        <button
          type="button"
          disabled={isSaving}
          onClick={() =>
            onToggleWatchlist({
              id: movie.id,
              title: movie.title,
              poster_path: movie.poster_path ?? null,
            })
          }
          aria-label={
            isInWatchlist
              ? `Remove ${movie.title} from watchlist`
              : `Add ${movie.title} to watchlist`
          }
          title={
            isInWatchlist
              ? "Remove from Watchlist"
              : "Add to Watchlist"
          }
          className={`absolute right-3 bottom-3 z-10 flex size-10 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
            isInWatchlist
              ? "border-[#E50914] bg-[#E50914] text-white"
              : "border-white/20 bg-black/75 text-white hover:border-[#E50914] hover:bg-[#E50914]"
          }`}
        >
          {isInWatchlist ? (
            <Check size={17} strokeWidth={2.5} />
          ) : (
            <Bookmark size={17} />
          )}
        </button>
      </div>

      <Link
        to={`/movie/${movie.id}`}
        className="block"
      >
        <h3 className="mt-3 line-clamp-1 text-sm font-semibold text-white transition group-hover:text-[#E50914]">
          {movie.title}
        </h3>

        <p className="mt-1 text-xs text-[#A3A3A3]">
          {movie.release_date?.slice(0, 4) || "Release year unavailable"}
        </p>
      </Link>
    </div>
  );
}

function MovieDetails() {
  const { id } = useParams();

  const [movie, setMovie] = useState<TMDBMovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Watchlist state
  const [userId, setUserId] = useState<string | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<Set<number>>(
    new Set()
  );
  const [savingIds, setSavingIds] = useState<Set<number>>(
    new Set()
  );
  const savingIdsRef = useRef<Set<number>>(new Set());
  const [watchlistMessage, setWatchlistMessage] = useState("");
  const [showLoginLink, setShowLoginLink] = useState(false);

  // Load movie details
  useEffect(() => {
    let active = true;

    async function loadMovie() {
      if (!id || !Number.isFinite(Number(id))) {
        setError("Invalid movie ID.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setMovie(null);

      try {
        const data = await fetchMovieDetails(Number(id));

        if (active) {
          setMovie(data);
        }
      } catch {
        if (active) {
          setError("We couldn't load this movie. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMovie();

    return () => {
      active = false;
    };
  }, [id]);

  // Load and synchronize the user's watchlist
  useEffect(() => {
    let active = true;

    async function loadUserWatchlist(currentUserId: string) {
      try {
        const ids = await getWatchlistMovieIds(currentUserId);

        if (active) {
          setWatchlistIds(new Set(ids));
        }
      } catch {
        if (active) {
          setWatchlistIds(new Set());
        }
      }
    }

    async function loadInitialUser() {
      try {
        const user = await getCurrentWatchlistUser();

        if (!active) return;

        setUserId(user.id);
        await loadUserWatchlist(user.id);
      } catch {
        if (active) {
          setUserId(null);
          setWatchlistIds(new Set());
        }
      }
    }

    loadInitialUser();

    const {
      data: { subscription },
    } = subscribeToWatchlistAuth((nextUserId) => {
      if (!active) return;

      setUserId(nextUserId);
      setWatchlistMessage("");
      setShowLoginLink(false);

      if (!nextUserId) {
        setWatchlistIds(new Set());
        return;
      }

      loadUserWatchlist(nextUserId);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Optimistic update: update the bookmark immediately, then sync with Supabase.
  const handleToggleWatchlist = useCallback(
    async (targetMovie: WatchlistMovie) => {
      if (!userId) {
        setWatchlistMessage("Please sign in to manage your watchlist.");
        setShowLoginLink(true);
        return;
      }

      if (savingIdsRef.current.has(targetMovie.id)) return;

      savingIdsRef.current.add(targetMovie.id);
      setSavingIds((previous) => {
        const next = new Set(previous);
        next.add(targetMovie.id);
        return next;
      });

      setWatchlistMessage("");
      setShowLoginLink(false);

      const wasSaved = watchlistIds.has(targetMovie.id);

      // Reflect the desired state immediately.
      setWatchlistIds((previous) => {
        const next = new Set(previous);
        if (wasSaved) next.delete(targetMovie.id);
        else next.add(targetMovie.id);
        return next;
      });

      try {
        if (wasSaved) {
          await removeMovieFromWatchlist(targetMovie.id, userId);
          setWatchlistMessage(
            `${targetMovie.title} removed from your watchlist.`
          );
        } else {
          await addMovieToWatchlist(
            {
              id: targetMovie.id,
              title: targetMovie.title,
              poster_path: targetMovie.poster_path,
            },
            userId
          );
          setWatchlistMessage(
            `${targetMovie.title} added to your watchlist.`
          );
        }
      } catch (error) {
        // Restore the previous bookmark state if Supabase rejects the change.
        setWatchlistIds((previous) => {
          const next = new Set(previous);
          if (wasSaved) next.add(targetMovie.id);
          else next.delete(targetMovie.id);
          return next;
        });

        setWatchlistMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."
        );
        setShowLoginLink(false);
      } finally {
        savingIdsRef.current.delete(targetMovie.id);
        setSavingIds((previous) => {
          const next = new Set(previous);
          next.delete(targetMovie.id);
          return next;
        });
      }
    },
    [userId, watchlistIds]
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#090909] px-4 pb-20 pt-28 text-white sm:px-8">
        <FloatingBackButton />

        <div className="mx-auto max-w-[1500px] animate-pulse">
          <div className="h-[420px] rounded-3xl bg-[#171717] sm:h-[550px]" />

          <div className="mt-10 grid gap-5 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-2xl bg-[#171717]"
              />
            ))}
          </div>

          <div className="mt-10 h-8 w-64 rounded bg-[#171717]" />
          <div className="mt-5 h-28 rounded-2xl bg-[#171717]" />
        </div>
      </main>
    );
  }

  if (error || !movie) {
    return (
      <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#090909] px-5 text-center text-white">
        <FloatingBackButton />

        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#E50914]/10 text-[#E50914]">
          <Film size={30} />
        </div>

        <h2 className="mt-6 text-2xl font-bold">
          Movie unavailable
        </h2>

        <p className="mt-3 max-w-md text-sm leading-7 text-[#A3A3A3]">
          {error || "We couldn't find this movie. Please try again."}
        </p>

        <Link
          to="/explore"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c90812]"
        >
          <ArrowLeft size={16} />
          Back to Explore
        </Link>
      </main>
    );
  }

  const trailer = getMovieTrailer(movie.videos?.results ?? []);

  const recommendationSource = (
    movie.recommendations?.results?.length
      ? movie.recommendations.results
      : movie.similar?.results ?? []
  ) as TMDBMovie[];

  const recommendations: TMDBMovie[] = Array.from(
    new Map(
      recommendationSource
        .filter((item: TMDBMovie) => item.id !== movie.id)
        .map((item: TMDBMovie) => [item.id, item])
    ).values()
  ).slice(0, 12);

  const similarSource = (movie.similar?.results ?? []) as TMDBMovie[];

  const similarMovies: TMDBMovie[] = Array.from(
    new Map(
      similarSource
        .filter(
          (item: TMDBMovie) =>
            item.id !== movie.id &&
            !recommendations.some(
              (recommended: TMDBMovie) =>
                recommended.id === item.id
            )
        )
        .map((item: TMDBMovie) => [item.id, item])
    ).values()
  ).slice(0, 8);

  const backdrop = movie.backdrop_path
    ? getImageUrl(movie.backdrop_path, "original")
    : "";

  const poster = movie.poster_path
    ? getImageUrl(movie.poster_path, "w500")
    : "";

  const cast = (movie.credits?.cast ?? []) as CastMember[];
  const crew = (movie.credits?.crew ?? []) as CrewMember[];

  const director = crew.find(
    (person: CrewMember) => person.job === "Director"
  );

  const writer = crew.find(
    (person: CrewMember) =>
      person.job === "Screenplay" || person.job === "Writer"
  );

  const genres = (movie.genres ?? []) as MovieGenre[];

  const isMainMovieSaved = watchlistIds.has(movie.id);
  const isMainMovieSaving = savingIds.has(movie.id);

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <FloatingBackButton />

      {/* CINEMATIC HERO */}
      <section className="relative isolate min-h-[680px] overflow-hidden sm:min-h-[760px] lg:min-h-[790px]">
        {backdrop && (
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage: `url("${backdrop}")`,
            }}
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#090909] via-[#090909]/90 to-[#090909]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090909] via-[#090909]/20 to-[#090909]/35" />
        <div className="absolute inset-0 -z-10 bg-black/20" />

        {/* MOVIE CONTENT */}
        <div className="mx-auto flex min-h-[680px] max-w-[1500px] flex-col justify-end px-5 pb-16 pt-28 sm:min-h-[760px] sm:px-8 sm:pb-20 sm:pt-32 lg:min-h-[790px] lg:px-12">
          <div className="grid items-end gap-9 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
            <div className="max-w-4xl">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-[#E50914] px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-white">
                  CINESCOPE FEATURE
                </span>

                <span className="flex items-center gap-1.5 text-xs font-medium text-white/70">
                  <Film size={14} />
                  Movie Details
                </span>
              </div>

              <h1 className="max-w-4xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="mt-4 text-base italic text-white/65 sm:text-lg">
                  “{movie.tagline}”
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/75">
                <span className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  {movie.release_date?.slice(0, 4) || "N/A"}
                </span>

                <span className="flex items-center gap-2">
                  <Clock3 size={16} />
                  {formatRuntime(movie.runtime)}
                </span>

                <span className="flex items-center gap-2">
                  <Star
                    size={16}
                    className="fill-[#E50914] text-[#E50914]"
                  />
                  <strong className="text-white">
                    {movie.vote_average?.toFixed(1) ?? "N/A"}
                  </strong>
                  <span className="text-white/50">
                    ({movie.vote_count?.toLocaleString() ?? 0} votes)
                  </span>
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {genres.map((genre: MovieGenre) => (
                  <span
                    key={genre.id}
                    className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-xs text-white/80 backdrop-blur"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <p className="mt-7 max-w-2xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
                {movie.overview ||
                  "No overview is available for this movie yet."}
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                {trailer && (
                  <a
                    href={getYouTubeTrailerUrl(trailer.key)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-[#E50914] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#c90812]"
                  >
                    <Play size={17} fill="currentColor" />
                    Watch Trailer
                    <ArrowUpRight size={15} />
                  </a>
                )}

                <button
                  type="button"
                  disabled={isMainMovieSaving}
                  onClick={() =>
                    handleToggleWatchlist({
                      id: movie.id,
                      title: movie.title,
                      poster_path: movie.poster_path ?? null,
                    })
                  }
                  className={`inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border px-6 py-3 text-sm font-bold transition duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isMainMovieSaved
                      ? "border-[#E50914] bg-[#E50914] text-white hover:bg-[#c90812]"
                      : "border-white/20 bg-white/[0.07] text-white backdrop-blur hover:border-[#E50914] hover:bg-[#E50914]"
                  }`}
                >
                  {isMainMovieSaved ? (
                    <Check size={17} />
                  ) : (
                    <Bookmark size={17} />
                  )}

                  {isMainMovieSaving
                    ? "Updating..."
                    : isMainMovieSaved
                      ? "Added to Watchlist"
                      : "Add to Watchlist"}
                </button>

                {movie.homepage && (
                  <a
                    href={movie.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10"
                  >
                    Official Website
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="group relative mx-auto w-full max-w-[260px]">
                <div className="absolute -inset-3 rounded-2xl bg-[#E50914]/15 blur-2xl transition group-hover:bg-[#E50914]/25" />

                {poster ? (
                  <img
                    src={poster ?? undefined}
                    alt={`${movie.title} poster`}
                    className="relative aspect-[2/3] w-full rounded-2xl border border-white/15 object-cover shadow-2xl shadow-black/60"
                  />
                ) : (
                  <div className="relative flex aspect-[2/3] items-center justify-center rounded-2xl border border-white/10 bg-[#171717]">
                    <Film size={42} className="text-white/30" />
                  </div>
                )}

                <div className="absolute -bottom-4 -right-4 flex items-center gap-2 rounded-xl border border-white/10 bg-[#171717] px-4 py-3 shadow-xl">
                  <Star
                    size={18}
                    className="fill-[#E50914] text-[#E50914]"
                  />

                  <div>
                    <p className="text-lg font-bold leading-none">
                      {movie.vote_average?.toFixed(1) ?? "N/A"}
                    </p>
                    <p className="mt-1 text-[10px] text-[#A3A3A3]">
                      TMDB Rating
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK INFORMATION */}
      <section className="relative z-10 mx-auto -mt-2 max-w-[1500px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 sm:p-6">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
              <Star size={19} />
            </div>
            <p className="text-2xl font-bold">
              {movie.vote_average?.toFixed(1) ?? "N/A"}
              <span className="ml-1 text-xs font-medium text-[#A3A3A3]">
                / 10
              </span>
            </p>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Audience Rating
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 sm:p-6">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
              <Clock3 size={19} />
            </div>
            <p className="text-2xl font-bold">
              {formatRuntime(movie.runtime)}
            </p>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Running Time
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 sm:p-6">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
              <Ticket size={19} />
            </div>
            <p className="text-2xl font-bold">
              {movie.status || "Unknown"}
            </p>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Movie Status
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 sm:p-6">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
              <TrendingUp size={19} />
            </div>
            <p className="text-2xl font-bold">
              {movie.popularity?.toFixed(0) ?? "N/A"}
            </p>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Popularity Score
            </p>
          </div>
        </div>
      </section>

      {/* MOVIE INFORMATION */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
          <div>
            <div className="mb-8">
              <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
                THE STORY
              </p>
              <h2 className="text-2xl font-bold sm:text-3xl">
                About the movie
              </h2>
              <p className="mt-5 max-w-3xl text-sm leading-8 text-[#A3A3A3] sm:text-base">
                {movie.overview ||
                  "No description is available for this title."}
              </p>
            </div>

            <div className="mt-12 border-t border-white/[0.08] pt-9">
              <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
                PRODUCTION
              </p>
              <h2 className="text-2xl font-bold">
                Behind the scenes
              </h2>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5">
                  <div className="flex items-center gap-3 text-[#E50914]">
                    <Clapperboard size={19} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                      Director
                    </span>
                  </div>
                  <p className="mt-4 font-semibold">
                    {director?.name || "Not available"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5">
                  <div className="flex items-center gap-3 text-[#E50914]">
                    <Film size={19} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                      Writer
                    </span>
                  </div>
                  <p className="mt-4 font-semibold">
                    {writer?.name || "Not available"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5">
                  <div className="flex items-center gap-3 text-[#E50914]">
                    <CalendarDays size={19} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                      Release Date
                    </span>
                  </div>
                  <p className="mt-4 font-semibold">
                    {formatDate(movie.release_date)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5">
                  <div className="flex items-center gap-3 text-[#E50914]">
                    <Globe size={19} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                      Original Language
                    </span>
                  </div>
                  <p className="mt-4 font-semibold uppercase">
                    {movie.original_language || "Not available"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SIDE INFORMATION */}
          <aside className="h-fit rounded-2xl border border-white/[0.07] bg-[#171717] p-6">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
              MOVIE PROFILE
            </p>
            <h3 className="mt-3 text-xl font-bold">
              Additional details
            </h3>

            <div className="mt-7 space-y-6">
              <div>
                <p className="mb-2 text-xs text-[#A3A3A3]">
                  Production Budget
                </p>
                <p className="flex items-center gap-2 font-semibold">
                  <Wallet size={16} className="text-[#E50914]" />
                  {formatMoney(movie.budget)}
                </p>
              </div>

              <div className="border-t border-white/[0.07] pt-5">
                <p className="mb-2 text-xs text-[#A3A3A3]">
                  Box Office Revenue
                </p>
                <p className="flex items-center gap-2 font-semibold">
                  <TrendingUp size={16} className="text-[#E50914]" />
                  {formatMoney(movie.revenue)}
                </p>
              </div>

              <div className="border-t border-white/[0.07] pt-5">
                <p className="mb-2 text-xs text-[#A3A3A3]">
                  Production Companies
                </p>

                <div className="space-y-2">
                  {movie.production_companies?.length ? (
                    movie.production_companies
                      .slice(0, 5)
                      .map((company: ProductionCompany) => (
                        <p
                          key={company.id}
                          className="flex items-start gap-2 text-sm text-white/85"
                        >
                          <Check
                            size={15}
                            className="mt-0.5 shrink-0 text-[#E50914]"
                          />
                          {company.name}
                        </p>
                      ))
                  ) : (
                    <p className="text-sm text-white/60">
                      Not available
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-white/[0.07] pt-5">
                <p className="mb-2 text-xs text-[#A3A3A3]">
                  Production Countries
                </p>

                <div className="flex flex-wrap gap-2">
                  {movie.production_countries?.length ? (
                    movie.production_countries.map(
                      (country: ProductionCountry) => (
                        <span
                          key={country.iso_3166_1}
                          className="rounded-lg bg-white/[0.06] px-3 py-2 text-xs text-white/80"
                        >
                          {country.name}
                        </span>
                      )
                    )
                  ) : (
                    <span className="text-sm text-white/60">
                      Not available
                    </span>
                  )}
                </div>
              </div>

              {movie.imdb_id && (
                <a
                  href={`https://www.imdb.com/title/${movie.imdb_id}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold transition hover:border-[#E50914]/50 hover:bg-[#E50914]/10"
                >
                  View on IMDb
                  <ArrowUpRight
                    size={16}
                    className="text-[#E50914]"
                  />
                </a>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* CAST */}
      <section className="border-y border-white/[0.06] bg-[#101010]">
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="mb-9 flex items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
                THE PEOPLE
              </p>
              <h2 className="text-2xl font-bold sm:text-3xl">
                Meet the cast
              </h2>
              <p className="mt-2 text-sm text-[#A3A3A3]">
                The talent behind the story.
              </p>
            </div>

            <span className="hidden rounded-full border border-white/10 px-4 py-2 text-xs text-[#A3A3A3] sm:block">
              {cast.length} Featured Members
            </span>
          </div>

          {cast.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6">
              {cast.map((person: CastMember) => (
                <div
                  key={person.id}
                  className="group overflow-hidden rounded-xl border border-white/[0.07] bg-[#171717] transition hover:-translate-y-1 hover:border-[#E50914]/40"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#222222]">
                    {person.profile_path ? (
                      <img
                        src={
                          getImageUrl(person.profile_path, "w342") ??
                          undefined
                        }
                        alt={person.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white/20">
                        <Film size={32} />
                      </div>
                    )}
                  </div>

                  <div className="p-3">
                    <h3 className="line-clamp-1 text-sm font-semibold">
                      {person.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#A3A3A3]">
                      {person.character || "Cast Member"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-white/[0.07] bg-[#171717] p-6 text-sm text-[#A3A3A3]">
              Cast information is not available for this movie.
            </p>
          )}
        </div>
      </section>

      {/* TRAILER */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mb-9">
          <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
            TAKE A LOOK
          </p>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Official trailer
          </h2>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            Get a glimpse into the world of {movie.title}.
          </p>
        </div>

        {trailer ? (
          <a
            href={getYouTubeTrailerUrl(trailer.key)}
            target="_blank"
            rel="noreferrer"
            className="group relative block aspect-video max-h-[650px] overflow-hidden rounded-2xl border border-white/10 bg-[#171717]"
          >
            <img
              src={getYouTubeThumbnail(trailer.key)}
              alt={`${movie.title} official trailer`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 bg-black/35 transition group-hover:bg-black/50" />

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-[#E50914] text-white shadow-2xl shadow-red-950/50 transition duration-300 group-hover:scale-110 sm:size-20">
                <Play
                  size={30}
                  fill="currentColor"
                  className="ml-1"
                />
              </div>

              <p className="mt-5 text-sm font-bold tracking-wide text-white sm:text-base">
                Watch on YouTube
              </p>

              <p className="mt-2 flex items-center gap-1 text-xs text-white/70">
                {trailer.name}
                <ArrowUpRight size={13} />
              </p>
            </div>

            <span className="absolute bottom-4 left-4 rounded-md bg-black/60 px-3 py-1.5 text-[10px] font-bold tracking-widest text-white backdrop-blur">
              OFFICIAL TRAILER
            </span>
          </a>
        ) : (
          <div className="flex aspect-video max-h-[500px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#171717] px-5 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#E50914]/10 text-[#E50914]">
              <Play size={24} />
            </div>

            <h3 className="font-semibold">
              Trailer not available
            </h3>

            <p className="mt-2 text-sm text-[#A3A3A3]">
              No official YouTube trailer was found for this title.
            </p>
          </div>
        )}
      </section>

      {/* RECOMMENDATIONS */}
      {recommendations.length > 0 && (
        <section className="border-t border-white/[0.06] bg-[#101010]">
          <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12">
            <div className="mb-9 flex items-end justify-between gap-4">
              <div>
                <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
                  HANDPICKED FOR YOU
                </p>
                <h2 className="text-2xl font-bold sm:text-3xl">
                  You might also like
                </h2>
                <p className="mt-2 text-sm text-[#A3A3A3]">
                  Discover more movies worth watching.
                </p>
              </div>

              <Link
                to="/explore"
                className="hidden items-center gap-2 text-sm font-semibold text-[#E50914] transition hover:text-white sm:flex"
              >
                Explore all
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {recommendations.map((item: TMDBMovie) => (
                <MovieCard
                  key={item.id}
                  movie={item}
                  isInWatchlist={watchlistIds.has(item.id)}
                  isSaving={savingIds.has(item.id)}
                  onToggleWatchlist={handleToggleWatchlist}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SIMILAR MOVIES */}
      {similarMovies.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="mb-9">
            <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#E50914]">
              KEEP EXPLORING
            </p>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Similar movies
            </h2>
            <p className="mt-2 text-sm text-[#A3A3A3]">
              More stories with a similar vibe.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {similarMovies.map((item: TMDBMovie) => (
              <MovieCard
                key={item.id}
                movie={item}
                isInWatchlist={watchlistIds.has(item.id)}
                isSaving={savingIds.has(item.id)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* BOTTOM CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="relative mx-auto max-w-[1500px] overflow-hidden rounded-3xl border border-white/10 bg-[#171717] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-32 size-72 rounded-full bg-[#E50914]/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 size-72 rounded-full bg-[#E50914]/10 blur-3xl" />

          <div className="relative">
            <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
              <Film size={23} />
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              There's always another story.
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#A3A3A3]">
              Explore a world of movies, discover hidden gems and find your next favourite.
            </p>

            <Link
              to="/explore"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#c90812]"
            >
              Explore More Movies
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* WATCHLIST NOTIFICATION */}
      {watchlistMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-4 right-4 z-[200] mx-auto flex max-w-md items-center gap-3 rounded-xl border border-white/10 bg-[#171717] px-4 py-4 text-sm text-white shadow-2xl shadow-black/50 sm:left-auto sm:right-6"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E50914]/10 text-[#E50914]">
            {showLoginLink ? (
              <Bookmark size={17} />
            ) : (
              <Check size={17} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="leading-6">{watchlistMessage}</p>

            {showLoginLink && (
              <Link
                to="/auth?mode=login"
                className="mt-1 inline-flex font-bold text-[#E50914] transition hover:text-white"
              >
                Sign in now
                <ArrowUpRight size={14} className="ml-1" />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setWatchlistMessage("");
              setShowLoginLink(false);
            }}
            aria-label="Dismiss notification"
            className="shrink-0 text-white/50 transition hover:text-white"
          >
            ✕
          </button>
        </div>
      )}
    </main>
  );
}

export default MovieDetails;
