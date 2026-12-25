
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Film,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  Play,
  ArrowUpRight,
  Volume2,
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

const CATEGORY_PATHS: Partial<Record<Category, string>> = {
  trending: "/trending",
  popular: "/popular",
  "top-rated": "/top-rated",
};

const PATH_CATEGORIES: Record<string, Category> = {
  "/trending": "trending",
  "/popular": "popular",
  "/top-rated": "top-rated",
};

// Cache trailer results so the same movie is not requested repeatedly.
const trailerCache = new Map<number, string | null>();

function getResponsiveHeroImage(movie: TMDBMovie) {
  if (movie.backdrop_path) {
    const small = getImageUrl(movie.backdrop_path, "w500");
    const medium = getImageUrl(movie.backdrop_path, "w780");
    const large = getImageUrl(movie.backdrop_path, "w1280");

    return {
      src: medium || small || large,
      srcSet: [
        small ? `${small} 500w` : "",
        medium ? `${medium} 780w` : "",
        large ? `${large} 1280w` : "",
      ]
        .filter(Boolean)
        .join(", "),
    };
  }

  const smallPoster = getImageUrl(movie.poster_path, "w342");
  const largePoster = getImageUrl(movie.poster_path, "w500");

  return {
    src: smallPoster || largePoster,
    srcSet: [
      smallPoster ? `${smallPoster} 342w` : "",
      largePoster ? `${largePoster} 500w` : "",
    ]
      .filter(Boolean)
      .join(", "),
  };
}

function isCategory(value: string | null): value is Category {
  return CATEGORIES.some((category) => category.value === value);
}

function Explore() {
  const location = useLocation();
  const navigate = useNavigate();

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
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [trailerLoading, setTrailerLoading] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<number[]>([]);
  const [watchlistMessage, setWatchlistMessage] = useState("");

  const watchlistInFlightRef = useRef<Set<number>>(new Set());
  const requestIdRef = useRef(0);
  const featuredMovieIdRef = useRef<number | null>(null);

  // Sync filters with the current URL.
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const categoryFromPath = PATH_CATEGORIES[location.pathname];
    const categoryFromQuery = params.get("category");
    const genreFromQuery = params.get("genre");

    const nextCategory =
      categoryFromPath ||
      (isCategory(categoryFromQuery) ? categoryFromQuery : "trending");

    const parsedGenre = genreFromQuery ? Number(genreFromQuery) : null;

    const nextGenre =
      parsedGenre !== null &&
      Number.isInteger(parsedGenre) &&
      parsedGenre > 0
        ? parsedGenre
        : null;

    setSelectedCategory(nextCategory);
    setSelectedGenre(nextGenre);
    setSearchQuery(params.get("search") || "");
    setPage(1);
    setFeaturedIndex(0);

    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.requestAnimationFrame(() => {
        document.getElementById("movie-collection")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.pathname, location.search]);

  // Load the signed-in user's watchlist.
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

        if (active) {
          setWatchlistIds([]);
        }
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

  // Load movie genres.
  useEffect(() => {
    let active = true;

    getMovieGenres()
      .then((data) => {
        if (active) {
          setGenres(data.genres);
        }
      })
      .catch((err) => {
        console.error("Genre loading error:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  // Fetch movies according to the selected filters.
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

  // Add or remove a movie from the watchlist.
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

  const isDefaultCollection = !searchQuery.trim() && selectedGenre === null;

  const featuredMovies = useMemo(
    () => (isDefaultCollection ? movies.slice(0, 5) : []),
    [isDefaultCollection, movies]
  );

  const featuredMovie = featuredMovies[featuredIndex] || null;

  featuredMovieIdRef.current = featuredMovie?.id ?? null;

  const featuredHeroImage = featuredMovie
    ? getResponsiveHeroImage(featuredMovie)
    : null;

  // Reset the previous movie's trailer when the featured movie changes.
  useEffect(() => {
    setTrailerUrl(null);
    setTrailerLoading(false);
  }, [featuredMovie?.id]);

  // Load a trailer only when the visitor requests it.
  const handleLoadTrailer = async () => {
    if (!featuredMovie || trailerLoading) return;

    const movieId = featuredMovie.id;

    if (trailerCache.has(movieId)) {
      setTrailerUrl(trailerCache.get(movieId) ?? null);
      return;
    }

    setTrailerLoading(true);

    try {
      const token = import.meta.env.VITE_TMDB_TOKEN;

      if (!token) {
        throw new Error("TMDB token is missing.");
      }

      const response = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}/videos?language=en-US`,
        {
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load movie trailer.");
      }

      const data: {
        results: {
          key: string;
          site: string;
          type: string;
          official?: boolean;
        }[];
      } = await response.json();

      const videos = data.results || [];

      const selectedTrailer =
        videos.find(
          (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer" &&
            video.official
        ) ||
        videos.find(
          (video) =>
            video.site === "YouTube" && video.type === "Trailer"
        ) ||
        videos.find(
          (video) =>
            video.site === "YouTube" && video.type === "Teaser"
        );

      const url = selectedTrailer?.key
        ? `https://www.youtube.com/watch?v=${selectedTrailer.key}`
        : null;

      trailerCache.set(movieId, url);

      if (featuredMovieIdRef.current === movieId) {
        setTrailerUrl(url);
      }
    } catch (err) {
      console.error("Trailer loading error:", err);

      if (featuredMovieIdRef.current === movieId) {
        setWatchlistMessage(
          "Unable to load the trailer. Please try again."
        );
      }
    } finally {
      if (featuredMovieIdRef.current === movieId) {
        setTrailerLoading(false);
      }
    }
  };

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
    setSelectedGenre(null);
    setSearchQuery("");
    setPage(1);
    setFeaturedIndex(0);

    const path = CATEGORY_PATHS[category];

    if (path) {
      navigate(path);
      return;
    }

    setSelectedCategory(category);
    navigate(`/explore?category=${category}`);
  };

  const handleGenreChange = (genreId: number | null) => {
    setSelectedGenre(genreId);
    setSearchQuery("");
    setPage(1);
    setFeaturedIndex(0);

    navigate(
      genreId !== null ? `/explore?genre=${genreId}` : "/explore"
    );
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setSelectedGenre(null);
    setPage(1);
    setFeaturedIndex(0);
  };

  const heading = searchQuery
    ? "Search Results"
    : activeGenre?.name ||
      CATEGORIES.find((item) => item.value === selectedCategory)?.label;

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
      document.getElementById("movie-collection")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#090909] text-white">
      {featuredMovie && !loading && (
        <section
          className="relative isolate h-[min(660px,calc(100svh-5rem))] min-h-[530px] overflow-hidden bg-[#090909] sm:min-h-[570px]"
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
            fetchPriority={featuredIndex === 0 ? "high" : "low"}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090909]/95 via-[#090909]/70 to-[#090909]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-[#090909]/25" />

          <div className="relative mx-auto flex h-full w-full max-w-[1600px] flex-col px-5 pb-20 pt-3 sm:px-8 sm:pt-4 lg:px-12 xl:px-16">
            <div className="flex items-center gap-3">
              <img
                src="/cinescope-logo.webp"
                alt="CineScope"
                width="54"
                height="54"
                loading="eager"
                decoding="async"
                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/15 sm:h-11 sm:w-11"
              />

              <div className="border-l border-white/25 pl-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-white sm:text-[11px]">
                  CineScope Original Discovery
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.17em] text-white/50">
                  Find your next favourite film
                </p>
              </div>
            </div>

            <div
              key={featuredMovie.id}
              className="my-auto grid w-full grid-cols-1 items-center gap-8 py-8 md:grid-cols-[minmax(0,1fr)_minmax(230px,310px)] lg:grid-cols-[minmax(0,1fr)_minmax(260px,360px)] lg:gap-14"
            >
              <div className="max-w-3xl">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/75">
                    Featured film
                  </span>
                  <span className="text-white/30">/</span>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-white/55">
                    {selectedCategory.replace("-", " ")}
                  </span>
                </div>

                <h1 className="max-w-3xl text-[clamp(2.5rem,5.5vw,5.2rem)] font-extrabold leading-[0.99] tracking-[-0.045em] text-white [text-wrap:balance]">
                  {featuredMovie.title}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-white/80">
                  {featuredMovie.release_date && (
                    <span>
                      {new Date(featuredMovie.release_date).getFullYear()}
                    </span>
                  )}

                  <span className="flex items-center gap-1.5">
                    <Star size={14} fill="#E50914" color="#E50914" />
                    {featuredMovie.vote_average.toFixed(1)}
                    <span className="text-white/45">/ 10</span>
                  </span>

                  <span className="border border-white/25 px-2 py-1 text-[9px] uppercase tracking-[0.15em] text-white/75">
                    Movie
                  </span>
                </div>

                <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-7 text-white/75 sm:text-[15px]">
                  {featuredMovie.overview ||
                    "Discover more about this film on CineScope."}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/movie/${featuredMovie.id}`}
                    className="group inline-flex h-11 items-center gap-3 rounded-md bg-[#E50914] px-5 text-xs font-bold text-white transition-colors hover:bg-[#c40812] sm:text-sm"
                  >
                    <Play size={15} fill="currentColor" />
                    Explore Film
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>

                  <a
                    href="#movie-collection"
                    onClick={(event) => {
                      event.preventDefault();
                      document
                        .getElementById("movie-collection")
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 bg-black/20 px-5 text-xs font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 sm:text-sm"
                  >
                    Browse Collection
                    <ChevronRight size={16} />
                  </a>
                </div>
              </div>

              <div className="hidden w-full justify-self-end md:block">
                {trailerUrl ? (
                  <a
                    href={trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch ${featuredMovie.title} trailer on YouTube`}
                    className="group relative block overflow-hidden rounded-sm border border-white/20 bg-[#111] shadow-2xl shadow-black/50"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={featuredHeroImage?.src || ""}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        className="h-full w-full scale-100 object-cover object-center opacity-75 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                      />

                      <div className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/20" />

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex size-[58px] items-center justify-center rounded-full border border-white/70 bg-white/15 text-white shadow-lg backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-[#E50914]">
                          <Play size={21} fill="currentColor" className="ml-1" />
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white">
                          Official trailer
                        </span>
                        <Volume2 size={14} className="text-white/75" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 bg-[#111]/95 px-4 py-3">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.18em] text-white/45">
                          Now showing
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs font-semibold text-white">
                          {featuredMovie.title}
                        </p>
                      </div>

                      <span className="ml-3 shrink-0 text-[9px] font-bold uppercase tracking-[0.14em] text-[#FF5C65]">
                        Watch
                        <ArrowUpRight size={12} className="ml-1 inline" />
                      </span>
                    </div>
                  </a>
                ) : (
                  <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden border border-white/15 bg-white/[0.035] p-5">
                    <div className="absolute -right-12 -top-16 size-52 rounded-full border border-white/[0.07]" />
                    <div className="absolute -right-4 -top-8 size-36 rounded-full border border-white/[0.07]" />

                    <div className="relative flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">
                        CineScope selection
                      </span>
                      <Film size={17} className="text-white/40" />
                    </div>

                    <div className="relative">
                      <p className="text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight tracking-tight text-white/90">
                        A story worth
                        <br />
                        discovering.
                      </p>

                      <p className="mt-3 text-[9px] uppercase tracking-[0.16em] text-white/40">
                        {trailerLoading
                          ? "Finding the trailer..."
                          : "Selected for your next movie night"}
                      </p>
                    </div>

                    <div className="relative flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="h-px w-8 bg-[#E50914]" />
                        <span className="text-[9px] uppercase tracking-[0.17em] text-white/55">
                          {String(featuredIndex + 1).padStart(2, "0")} —{" "}
                          {String(featuredMovies.length).padStart(2, "0")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleLoadTrailer}
                        disabled={trailerLoading}
                        className="rounded-md border border-white/25 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white transition hover:border-[#E50914] hover:bg-[#E50914] disabled:cursor-wait disabled:opacity-50"
                      >
                        {trailerLoading ? "Loading..." : "Find Trailer"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div
              className="absolute bottom-0 left-0 right-0 flex gap-1 px-5 sm:px-8 lg:px-12 xl:px-16"
              role="group"
              aria-label="Featured movie navigation"
            >
              {featuredMovies.map((movie, index) => {
                const isActive = featuredIndex === index;

                return (
                  <button
                    key={movie.id}
                    type="button"
                    onMouseEnter={() => setFeaturedIndex(index)}
                    onFocus={() => setFeaturedIndex(index)}
                    onClick={() => setFeaturedIndex(index)}
                    aria-label={`Show ${movie.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`h-[4px] flex-1 cursor-pointer transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090909] ${
                      isActive
                        ? "bg-[#E50914]"
                        : "bg-white/25 hover:bg-[#E50914]/70"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {isDefaultCollection && loading && (
        <div
          aria-hidden="true"
          className="h-[min(660px,calc(100svh-5rem))] min-h-[530px] bg-[#090909]"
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
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF5C65]">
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
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A3A3A3]"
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
                aria-pressed={selectedGenre === null}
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
                    ? activeGenre?.name || "Filtered Movies"
                    : heading}
              </h3>

              <p className="mt-1 text-xs text-[#8A8A8A]">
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
              <Film size={36} className="mx-auto mb-4 text-[#FF5C65]" />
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
