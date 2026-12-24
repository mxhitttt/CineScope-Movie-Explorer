
import { useState } from "react";
import {
  Play,
  Info,
  ChevronRight,
  TrendingUp,
  Star,
  Flame,
  Sparkles,
  Skull,
} from "lucide-react";

import MovieCard, { type Movie } from "../components/movie/MovieCard";

const demoMovies: Movie[] = [
  {
    id: 1,
    title: "Dune: Part Two",
    posterUrl: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    releaseDate: "2024-02-27",
    rating: 8.2,
  },
  {
    id: 2,
    title: "Oppenheimer",
    posterUrl: "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
    releaseDate: "2023-07-19",
    rating: 8.1,
  },
  {
    id: 3,
    title: "Interstellar",
    posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    releaseDate: "2014-11-05",
    rating: 8.7,
  },
  {
    id: 4,
    title: "The Batman",
    posterUrl: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    releaseDate: "2022-03-01",
    rating: 7.7,
  },
  {
    id: 5,
    title: "Avatar: The Way of Water",
    posterUrl: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    releaseDate: "2022-12-14",
    rating: 7.6,
  },
  {
    id: 6,
    title: "Joker",
    posterUrl: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
    releaseDate: "2019-10-02",
    rating: 8.2,
  },
];

const trendingMovies = demoMovies;
const popularMovies = [...demoMovies].reverse();
const topRatedMovies = [...demoMovies].sort(
  (a, b) => (b.rating ?? 0) - (a.rating ?? 0)
);

function MovieSection({
  title,
  subtitle,
  icon: Icon,
  movies,
}: {
  title: string;
  subtitle: string;
  icon: typeof Flame;
  movies: Movie[];
}) {
  const [watchlist, setWatchlist] = useState<number[]>([]);

  const toggleWatchlist = (movie: Movie) => {
    setWatchlist((current) =>
      current.includes(movie.id)
        ? current.filter((id) => id !== movie.id)
        : [...current, movie.id]
    );
  };

  return (
    <section className="px-5 py-10 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1600px]">

        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#E50914]">
              <Icon size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                CineScope Collection
              </span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {title}
            </h2>

            <p className="mt-2 text-sm text-[#A3A3A3]">
              {subtitle}
            </p>
          </div>

          <a
            href="#explore"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#A3A3A3] transition hover:text-[#E50914]"
          >
            View All
            <ChevronRight size={17} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 xl:gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isInWatchlist={watchlist.includes(movie.id)}
              onToggleWatchlist={toggleWatchlist}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <main className="min-h-screen bg-[#090909]">

      {/* Hero Section */}
      <section
        id="home"
        className="relative flex min-h-[560px] items-center overflow-hidden bg-[#090909] sm:min-h-[620px]"
      >
        <img
          src="https://image.tmdb.org/t/p/original/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#090909] via-[#090909]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-[#090909]/30" />

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 py-20 sm:px-8 lg:px-10">
          <div className="max-w-2xl">

            <div className="mb-6 flex items-center gap-2">
              <span className="rounded-md bg-[#E50914] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Featured
              </span>
              <span className="text-sm font-medium text-[#A3A3A3]">
                CineScope Original Collection
              </span>
            </div>

            <h1 className="font-display text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Discover.
              <br />
              Experience.
              <br />
              <span className="text-[#E50914]">Cinematic.</span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-[#D4D4D4] sm:text-base">
              Explore unforgettable stories, discover trending movies,
              and find your next favorite film. Your cinematic journey
              starts here.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#trending"
                className="flex items-center gap-2 rounded-xl bg-[#E50914] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <Play size={18} fill="currentColor" />
                Explore Movies
              </a>

              <a
                href="#explore"
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
              >
                <Info size={18} />
                Discover More
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="text-xl font-extrabold text-white">10K+</p>
                <p className="mt-1 text-xs text-[#A3A3A3]">Movies to explore</p>
              </div>

              <div className="h-9 w-px bg-white/15" />

              <div>
                <p className="text-xl font-extrabold text-white">24/7</p>
                <p className="mt-1 text-xs text-[#A3A3A3]">Entertainment</p>
              </div>

              <div className="h-9 w-px bg-white/15" />

              <div>
                <p className="text-xl font-extrabold text-white">∞</p>
                <p className="mt-1 text-xs text-[#A3A3A3]">Stories to discover</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending */}
      <div id="trending">
        <MovieSection
          title="Trending Now"
          subtitle="The movies everyone's talking about."
          icon={TrendingUp}
          movies={trendingMovies}
        />
      </div>

      {/* Popular */}
      <div id="explore" className="border-t border-white/5">
        <MovieSection
          title="Popular Movies"
          subtitle="Discover popular picks worth watching."
          icon={Flame}
          movies={popularMovies}
        />
      </div>

      {/* Top Rated */}
      <div className="border-t border-white/5">
        <MovieSection
          title="Top Rated"
          subtitle="Highly rated movies selected for movie lovers."
          icon={Star}
          movies={topRatedMovies}
        />
      </div>

      {/* Anime */}
      <div id="anime" className="border-t border-white/5">
        <MovieSection
          title="Anime Collection"
          subtitle="Explore animated stories and adventures."
          icon={Sparkles}
          movies={demoMovies.slice(0, 4)}
        />
      </div>

      {/* Horror */}
      <div id="horror" className="border-t border-white/5">
        <MovieSection
          title="Horror Nights"
          subtitle="Dark stories, suspense, and unforgettable scares."
          icon={Skull}
          movies={demoMovies.slice(2, 6)}
        />
      </div>

    </main>
  );
}

export default Home;
