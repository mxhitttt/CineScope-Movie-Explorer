
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Film,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  Play,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import MovieCard, { type Movie } from "../components/movie/MovieCard";
import MovieCardSkeleton from "../components/movie/MovieCardSkeleton";
import {
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  getNowPlayingMovies,
  getMovieGenres,
  getMoviesByGenre,
  searchMovies,
  getImageUrl,
  type TMDBMovie,
  type TMDBGenre,
} from "../services/tmdb";
import {
  getCurrentWatchlistUser,
  getWatchlistMovieIds,
  addMovieToWatchlist,
  removeMovieFromWatchlist,
  subscribeToWatchlistAuth,
} from "../services/watchlist";

type Category =
  | "trending"
  | "popular"
  | "top-rated"
  | "upcoming"
  | "now-playing";

const CATEGORIES: { label: string; value: Category }[] = [
  { label: "Trending", value: "trending" },
  { label: "Popular", value: "popular" },
  { label: "Top Rated", value: "top-rated" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Now Playing", value: "now-playing" },
];

const MAX_PAGES = 500;

// Responsive TMDB image URLs for the featured hero.
function getResponsiveHeroImage(movie: TMDBMovie) {
  if (movie.backdrop_path) {
    const small = getImageUrl(movie.backdrop_path, "w780");
    const large = getImageUrl(movie.backdrop_path, "w1280");

    return {
      src: large,
      srcSet: `${small} 780w, ${large} 1280w`,
    };
  }

  const poster = getImageUrl(movie.poster_path, "w500");

  return {
    src: poster,
    srcSet: poster
      ? `${getImageUrl(movie.poster_path, "w342")} 342w, ${poster} 500w`
      : undefined,
  };
}

function Explore() {
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("trending");
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [retry, setRetry] = useState(0);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<number[]>([]);
  const watchlistInFlightRef = useRef<Set<number>>(new Set());
  const requestIdRef = useRef(0);
  const [watchlistMessage, setWatchlistMessage] = useState("");

  // Load the current user's watchlist and listen for auth changes.
  useEffect(() => {
    let active = true;

    const loadUserWatchlist = async (currentUserId: string | null) => {
      if (!currentUserId) {
        if (active) {
          setUserId(null);
          setWatchlistIds([]);
        }
        return;
      }

      try {
        const ids = await getWatchlistMovieIds(currentUserId);

        if (active) {
          setUserId(currentUserId);
          setWatchlistIds(ids);
        }
      } catch (err) {
        console.error("Watchlist loading error:", err);
        if (active) setWatchlistIds([]);
      }
    };

    getCurrentWatchlistUser()
      .then((user) => loadUserWatchlist(user.id))
      .catch(() => {
        if (active) {
          setUserId(null);
          setWatchlistIds([]);
        }
      });

    const { data } = subscribeToWatchlistAuth((nextUserId) => {
      void loadUserWatchlist(nextUserId);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  // Load genres once.
  useEffect(() => {
    let active = true;

    getMovieGenres()
      .then((data) => {
        if (active) setGenres(data.genres);
      })
      .catch((err) => console.error("Genre loading error:", err));

    return () => {
      active = false;
    };
  }, []);

  // Fetch the exact selected page and replace the previous page's movies.
  useEffect(() => {
    let active = true;
    const currentRequestId = ++requestIdRef.current;

    async function fetchMovies() {
      setLoading(true);
      setError("");
      setMovies([]);
      setFeaturedIndex(0);

      try {
        let data;

        if (searchQuery.trim()) {
          data = await searchMovies(searchQuery.trim(), page);
        } else if (selectedGenre !== null) {
          data = await getMoviesByGenre(selectedGenre, page);
        } else {
          switch (selectedCategory) {
            case "popular":
              data = await getPopularMovies(page);
              break;
            case "top-rated":
              data = await getTopRatedMovies(page);
              break;
            case "upcoming":
              data = await getUpcomingMovies(page);
              break;
            case "now-playing":
              data = await getNowPlayingMovies(page);
              break;
            default:
              data = await getTrendingMovies(page);
          }
        }

        if (active && requestIdRef.current === currentRequestId) {
          setMovies(data.results);
          setTotalPages(Math.min(data.total_pages, MAX_PAGES));
          setTotalResults(data.total_results);
        }
      } catch (err) {
        if (active && requestIdRef.current === currentRequestId) {
          setError(
            err instanceof Error ? err.message : "Unable to load movies."
          );
          setMovies([]);
          setTotalPages(1);
          setTotalResults(0);
        }
      } finally {
        if (active && requestIdRef.current === currentRequestId) {
          setLoading(false);
        }
      }
    }

    void fetchMovies();

    return () => {
      active = false;
    };
  }, [selectedCategory, selectedGenre, searchQuery, page, retry]);

  // Optimistic watchlist update.
  const handleToggleWatchlist = async (movie: Movie) => {
    if (!userId) {
      setWatchlistMessage("Please sign in to manage your watchlist.");
      return;
    }

    if (watchlistInFlightRef.current.has(movie.id)) return;

    watchlistInFlightRef.current.add(movie.id);
    setWatchlistMessage("");

    const wasSaved = watchlistIds.includes(movie.id);

    setWatchlistIds((current) =>
      wasSaved
        ? current.filter((id) => id !== movie.id)
        : current.includes(movie.id)
          ? current
          : [...current, movie.id]
    );

    try {
      if (wasSaved) {
        await removeMovieFromWatchlist(movie.id, userId);
        setWatchlistMessage(`${movie.title} removed from your watchlist.`);
      } else {
        await addMovieToWatchlist(
          {
            id: movie.id,
            title: movie.title,
            poster_path: movie.posterPath ?? null,
          },
          userId
        );
        setWatchlistMessage(`${movie.title} added to your watchlist.`);
      }
    } catch (err) {
      console.error("Watchlist update error:", err);

      setWatchlistIds((current) =>
        wasSaved
          ? current.includes(movie.id)
            ? current
            : [...current, movie.id]
          : current.filter((id) => id !== movie.id)
      );

      setWatchlistMessage(
        err instanceof Error
          ? err.message
          : "Unable to update your watchlist. Please try again."
      );
    } finally {
      watchlistInFlightRef.current.delete(movie.id);
    }
  };

  const activeGenre = useMemo(
    () => genres.find((genre) => genre.id === selectedGenre),
    [genres, selectedGenre]
  );

  const isDefaultCollection =
    !searchQuery.trim() && selectedGenre === null;

  const featuredMovies = useMemo(
    () => (isDefaultCollection ? movies.slice(0, 5) : []),
    [isDefaultCollection, movies]
  );

  const featuredMovie = featuredMovies[featuredIndex] || null;

  const featuredHeroImage = featuredMovie
    ? getResponsiveHeroImage(featuredMovie)
    : null;

  const visibleMovies = useMemo(
    () =>
      featuredMovie
        ? movies.filter((movie) => movie.id !== featuredMovie.id)
        : movies,
    [movies, featuredMovie]
  );

  const watchlistIdSet = useMemo(
    () => new Set(watchlistIds),
    [watchlistIds]
  );

  const cardMovies = useMemo(
    () =>
      visibleMovies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        posterUrl: getImageUrl(movie.poster_path),
        posterPath: movie.poster_path,
        releaseDate: movie.release_date,
        rating: movie.vote_average,
        overview: movie.overview,
      })),
    [visibleMovies]
  );

  // Automatically rotate featured movies.
  useEffect(() => {
    if (
      !isDefaultCollection ||
      featuredMovies.length <= 1 ||
      loading ||
      heroPaused
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setFeaturedIndex((current) => (current + 1) % featuredMovies.length);
    }, 4500);

    return () => window.clearInterval(interval);
  }, [isDefaultCollection, featuredMovies.length, loading, heroPaused]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    setSelectedGenre(null);
    setSearchQuery("");
    setPage(1);
    setFeaturedIndex(0);
  };

  const handleGenreChange = (genreId: number | null) => {
    setSelectedGenre(genreId);
    setSearchQuery("");
    setPage(1);
    setFeaturedIndex(0);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setSelectedGenre(null);
    setPage(1);
  };

  const heading = searchQuery
    ? "Search Results"
    : activeGenre?.name ||
      CATEGORIES.find((item) => item.value === selectedCategory)?.label;

  const changeFeatured = (direction: number) => {
    if (!featuredMovies.length) return;

    setFeaturedIndex(
      (current) =>
        (current + direction + featuredMovies.length) %
        featuredMovies.length
    );
  };

  const changePage = (nextPage: number) => {
    if (
      loading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage > MAX_PAGES ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);

    window.requestAnimationFrame(() => {
      document
        .getElementById("movie-collection")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#090909] text-white">
      {featuredMovie && !loading && (
        <section
          className="group/hero relative isolate min-h-[570px] overflow-hidden bg-[#090909] sm:min-h-[640px] lg:min-h-[710px]"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          <img
            key={featuredMovie.id}
            src={featuredHeroImage?.src || ""}
            srcSet={featuredHeroImage?.srcSet}
            sizes="100vw"
            alt={`${featuredMovie.title} cinematic backdrop`}
            width="1280"
            height="720"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="hero-background absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#090909] via-[#090909]/85 to-[#090909]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/15 to-black/35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,transparent_0%,rgba(9,9,9,0.12)_55%,rgba(9,9,9,0.55)_100%)]" />

          <div className="pointer-events-none absolute -left-32 top-1/4 h-72 w-72 rounded-full bg-[#E50914]/10 blur-[120px]" />

          <div className="relative mx-auto flex min-h-[570px] max-w-[1600px] items-center px-5 pb-24 pt-28 sm:min-h-[640px] sm:px-8 sm:pb-28 lg:min-h-[710px] lg:px-12">
            <div key={featuredMovie.id} className="hero-content w-full max-w-3xl">
              <div className="mb-7 flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full border border-[#E50914]/40 bg-[#E50914]/10 text-[#E50914]">
                  <Sparkles size={16} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E50914]">
                    CINESCOPE ORIGINAL DISCOVERY
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/55">
                    Featured film · {selectedCategory.replace("-", " ")}
                  </p>
                </div>
              </div>

              <h1 className="max-w-3xl text-4xl font-black leading-[1.04] tracking-[-0.04em] sm:text-6xl lg:text-[76px]">
                {featuredMovie.title}
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {featuredMovie.release_date && (
                  <span className="rounded-md border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
                    {new Date(featuredMovie.release_date).getFullYear()}
                  </span>
                )}

                <span className="flex items-center gap-1.5 rounded-md border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
                  <Star size={14} fill="#E50914" color="#E50914" />
                  {featuredMovie.vote_average.toFixed(1)} / 10
                </span>

                <span className="rounded-md border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 backdrop-blur-md">
                  Movie
                </span>
              </div>

              <p className="mt-6 line-clamp-3 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
                {featuredMovie.overview ||
                  "Discover more about this film on CineScope."}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to={`/movie/${featuredMovie.id}`}
                  className="group/btn inline-flex h-12 items-center gap-3 rounded-lg bg-[#E50914] px-6 text-sm font-bold text-white shadow-lg shadow-[#E50914]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#c40812] hover:shadow-xl hover:shadow-[#E50914]/25"
                >
                  <Play size={17} fill="currentColor" />
                  Explore Film
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1"
                  />
                </Link>

                <a
                  href="#movie-collection"
                  className="group/browse inline-flex h-12 items-center gap-3 rounded-lg border border-white/20 bg-white/[0.06] px-6 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/50 hover:bg-white/10"
                >
                  Browse Collection
                  <ChevronRight
                    size={17}
                    className="transition-transform duration-300 group-hover/browse:translate-x-1"
                  />
                </a>
              </div>

              <div className="mt-12 flex items-center gap-3">
                <span className="h-px w-9 bg-[#E50914]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Stories worth discovering
                </span>
              </div>
            </div>

            <div className="absolute bottom-12 right-5 flex items-center gap-3 sm:right-8 lg:right-12">
              <div className="mr-2 text-right">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
                  Now showing
                </p>
                <p className="mt-1 text-sm font-bold tabular-nums text-white">
                  {String(featuredIndex + 1).padStart(2, "0")}
                  <span className="mx-1 text-white/40">/</span>
                  {String(featuredMovies.length).padStart(2, "0")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => changeFeatured(-1)}
                aria-label="Previous featured movie"
                className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition duration-300 hover:border-[#E50914] hover:bg-[#E50914]"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                onClick={() => changeFeatured(1)}
                aria-label="Next featured movie"
                className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition duration-300 hover:border-[#E50914] hover:bg-[#E50914]"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-10 flex gap-1.5 px-5 sm:px-8 lg:px-12">
            {featuredMovies.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => setFeaturedIndex(index)}
                aria-label={`Show featured movie ${index + 1}`}
                aria-current={featuredIndex === index ? "true" : undefined}
                className={`hero-indicator h-[3px] flex-1 rounded-full transition-all duration-500 ${
                  featuredIndex === index ? "active" : ""
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {isDefaultCollection && loading && (
        <div
          aria-hidden="true"
          className="min-h-[570px] bg-[#090909] sm:min-h-[640px] lg:min-h-[710px]"
        />
      )}

      <div className="mx-auto w-full max-w-[1600px] px-4 pb-20 sm:px-6 lg:px-10">
        {!featuredMovie && (
          <section className="border-b border-[#292929] py-12 sm:py-16">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#E50914]">
              CINESCOPE / DISCOVER
            </p>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              {searchQuery
                ? "Find your film."
                : activeGenre
                  ? activeGenre.name
                  : "Explore Movies."}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A3A3A3]">
              Discover stories, explore different genres and find your next
              favourite film.
            </p>
          </section>
        )}

        <section id="movie-collection" className="scroll-mt-24 pt-12">
          <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
                The collection
              </p>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Explore Movies
              </h2>

              <p className="mt-2 text-sm text-[#A3A3A3]">
                {loading
                  ? "Finding films..."
                  : `${totalResults.toLocaleString()} movies to discover`}
              </p>
            </div>

            <div className="relative w-full lg:max-w-[360px]">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373]"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                className="h-12 w-full rounded-lg border border-[#292929] bg-[#171717] pl-12 pr-11 text-sm text-white outline-none transition placeholder:text-[#737373] focus:border-[#E50914] focus:ring-2 focus:ring-[#E50914]/10"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A3A3A3] transition hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="mb-7 flex gap-2 overflow-x-auto border-b border-[#292929] pb-3">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                onClick={() => handleCategoryChange(category.value)}
                aria-pressed={
                  selectedCategory === category.value &&
                  selectedGenre === null &&
                  !searchQuery
                }
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  selectedCategory === category.value &&
                  selectedGenre === null &&
                  !searchQuery
                    ? "border-[#E50914] text-white"
                    : "border-transparent text-[#888888] hover:text-white"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="mb-9">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
                Browse by genre
              </h3>

              {selectedGenre !== null && (
                <button
                  type="button"
                  onClick={() => handleGenreChange(null)}
                  className="text-xs font-semibold text-[#E50914] hover:text-white"
                >
                  Clear filter
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => handleGenreChange(null)}
                className={`shrink-0 rounded-md px-4 py-2.5 text-xs font-semibold transition ${
                  selectedGenre === null
                    ? "bg-[#E50914] text-white"
                    : "border border-[#292929] bg-[#171717] text-[#A3A3A3] hover:border-[#E50914] hover:text-white"
                }`}
              >
                All Genres
              </button>

              {genres.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleGenreChange(genre.id)}
                  aria-pressed={selectedGenre === genre.id}
                  className={`shrink-0 rounded-md px-4 py-2.5 text-xs font-semibold transition ${
                    selectedGenre === genre.id
                      ? "bg-[#E50914] text-white"
                      : "border border-[#292929] bg-[#171717] text-[#A3A3A3] hover:border-[#E50914] hover:text-white"
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold sm:text-2xl">
                {searchQuery
                  ? "Search Results"
                  : selectedGenre !== null
                    ? activeGenre?.name
                    : heading}
              </h3>

              <p className="mt-1 text-xs text-[#737373]">
                {searchQuery
                  ? `Results for "${searchQuery}"`
                  : "Discover your next favourite movie"}
              </p>
            </div>

            {!loading && !error && (
              <span className="text-xs text-[#A3A3A3]">
                Page {page} of {totalPages}
              </span>
            )}
          </div>

          {watchlistMessage && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-[#E50914]/30 bg-[#E50914]/10 px-4 py-3 text-sm text-white"
            >
              {watchlistMessage}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-[#292929] bg-[#171717] p-8 text-center">
              <Film size={36} className="mx-auto mb-4 text-[#E50914]" />
              <h3 className="font-bold">Unable to load movies</h3>
              <p className="mt-2 text-sm text-[#A3A3A3]">{error}</p>

              <button
                type="button"
                onClick={() => setRetry((value) => value + 1)}
                className="mt-5 rounded-lg bg-[#E50914] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#c40812]"
              >
                Try Again
              </button>
            </div>
          )}

          {loading && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {Array.from({ length: 12 }).map((_, index) => (
                <MovieCardSkeleton key={index} />
              ))}
            </div>
          )}

          {!loading && !error && visibleMovies.length === 0 && (
            <div className="rounded-xl border border-[#292929] bg-[#171717] px-5 py-16 text-center">
              <Film size={40} className="mx-auto mb-4 text-[#737373]" />
              <h3 className="text-lg font-bold">No Movies Found</h3>
              <p className="mt-2 text-sm text-[#A3A3A3]">
                Try another search or genre.
              </p>
            </div>
          )}

          {!loading && !error && visibleMovies.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {cardMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isInWatchlist={watchlistIdSet.has(movie.id)}
                    onToggleWatchlist={handleToggleWatchlist}
                  />
                ))}
              </div>

              <div className="mt-12 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => changePage(page - 1)}
                  disabled={loading || page <= 1}
                  className="flex h-10 items-center gap-2 rounded-lg border border-[#292929] px-4 text-sm font-semibold text-white transition hover:border-[#E50914] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span className="text-sm font-semibold text-[#A3A3A3]">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => changePage(page + 1)}
                  disabled={loading || page >= totalPages}
                  className="flex h-10 items-center gap-2 rounded-lg border border-[#292929] px-4 text-sm font-semibold text-white transition hover:border-[#E50914] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Explore;
