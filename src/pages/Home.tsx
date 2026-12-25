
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
  Film,
  ArrowDown,
  Clapperboard,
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
    <section className="w-full px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
      <div className="mx-auto w-full max-w-[1800px]">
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
    <main className="min-h-screen w-full overflow-x-hidden bg-[#090909]">

      {/* Premium Cinematic Hero */}
      <section
        id="home"
        className="
          relative isolate w-full overflow-hidden bg-[#090909]
          h-[clamp(560px,calc(100svh-5rem),740px)]
          max-sm:h-[calc(100svh-5rem)]
          max-sm:min-h-[570px]
        "
      >
        {/* Background */}
        <img
          src="https://image.tmdb.org/t/p/original/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="
            absolute inset-0 h-full w-full object-cover
            object-[58%_center]
            max-sm:object-[62%_center]
          "
        />

        {/* Cinematic Lighting */}
        <div className="absolute inset-0 bg-black/20" />

        <div className="
          absolute inset-0
          bg-gradient-to-r
          from-[#090909] via-[#090909]/75 to-[#090909]/10
        " />

        <div className="
          absolute inset-0
          bg-gradient-to-t
          from-[#090909]/95 via-transparent to-[#090909]/35
        " />

        <div className="
          absolute inset-0
          bg-gradient-to-b
          from-transparent via-transparent to-[#090909]/25
        " />

        {/* Hero Layout */}
        <div className="
          relative z-10 mx-auto flex h-full w-full max-w-[2000px]
          flex-col justify-between
          px-6 pb-7 pt-5
          sm:px-10 sm:pb-9 sm:pt-6
          lg:px-16 lg:pb-10 lg:pt-7
          xl:px-24 2xl:px-32
        ">

          {/* CineScope Original Discovery Branding */}
          <div className="flex items-center">
            <div className="
              flex items-center gap-3
              rounded-xl border border-white/10
              bg-black/25 px-3 py-2
              backdrop-blur-md
            ">
              <div className="
                flex h-10 w-10 items-center justify-center
                rounded-lg bg-[#E50914]
                shadow-lg shadow-red-950/30
              ">
                <Clapperboard size={21} className="text-white" />
              </div>

              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white sm:text-xs">
                  CINESCOPE
                </p>

                <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#E50914] sm:text-[10px]">
                  Original Discovery
                </p>
              </div>
            </div>

            <div className="ml-4 hidden h-px max-w-32 flex-1 bg-white/15 sm:block" />

            <span className="ml-4 hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 lg:block">
              Your World of Cinema
            </span>
          </div>

          {/* Main Content */}
          <div className="flex w-full flex-1 items-center py-5">
            <div className="w-full max-w-[1800px]">

              <div className="max-w-3xl">

                {/* Eyebrow */}
                <div className="mb-5 flex items-center gap-3 sm:mb-6">
                  <span className="
                    rounded-md bg-[#E50914]
                    px-3 py-1.5 text-[10px]
                    font-bold uppercase tracking-[0.16em] text-white
                  ">
                    Featured Experience
                  </span>

                  <span className="flex items-center gap-1.5 text-xs font-medium text-white/65 sm:text-sm">
                    <Sparkles size={14} className="text-[#E50914]" />
                    Discover Something Extraordinary
                  </span>
                </div>

                {/* Heading */}
                <h1 className="
                  font-display font-extrabold
                  text-[clamp(3.2rem,6.5vw,6.5rem)]
                  leading-[0.98] tracking-[-0.055em] text-white
                ">
                  Discover.
                  <br />
                  Experience.
                  <br />
                  <span className="text-[#E50914]">
                    Cinematic.
                  </span>
                </h1>

                {/* Description */}
                <p className="
                  mt-5 max-w-[520px]
                  text-sm leading-7 text-white/70
                  sm:mt-6 sm:text-base sm:leading-8
                  lg:text-[17px]
                ">
                  Explore unforgettable stories, discover trending
                  movies, and find your next favorite film.
                  Your cinematic journey starts here.
                </p>

                {/* Buttons */}
                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">

                  <a
                    href="#trending"
                    className="
                      group flex items-center gap-2.5
                      rounded-lg bg-[#E50914]
                      px-6 py-3.5 text-sm font-bold text-white
                      shadow-xl shadow-red-950/30
                      transition-all duration-300
                      hover:-translate-y-1 hover:bg-red-700
                    "
                  >
                    <Play size={17} fill="currentColor" />
                    Explore Movies

                    <ChevronRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </a>

                  <a
                    href="#explore"
                    className="
                      flex items-center gap-2.5
                      rounded-lg border border-white/20
                      bg-white/[0.06] px-6 py-3.5
                      text-sm font-semibold text-white
                      backdrop-blur-sm
                      transition-all duration-300
                      hover:border-white/50 hover:bg-white/10
                    "
                  >
                    <Info size={17} />
                    Discover More
                  </a>

                </div>

                {/* Stats */}
                <div className="
                  mt-8 flex flex-wrap items-center gap-6
                  border-t border-white/15 pt-5
                  sm:mt-10 sm:gap-9 sm:pt-6
                ">

                  <div>
                    <p className="text-xl font-extrabold text-white sm:text-2xl">
                      10K+
                    </p>
                    <p className="mt-1 text-[10px] text-white/50 sm:text-xs">
                      Movies to explore
                    </p>
                  </div>

                  <div className="h-9 w-px bg-white/20" />

                  <div>
                    <p className="text-xl font-extrabold text-white sm:text-2xl">
                      24/7
                    </p>
                    <p className="mt-1 text-[10px] text-white/50 sm:text-xs">
                      Entertainment
                    </p>
                  </div>

                  <div className="h-9 w-px bg-white/20" />

                  <div>
                    <p className="text-xl font-extrabold text-white sm:text-2xl">
                      ∞
                    </p>
                    <p className="mt-1 text-[10px] text-white/50 sm:text-xs">
                      Stories to discover
                    </p>
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Indicator */}
          <a
            href="#trending"
            aria-label="Scroll to trending movies"
            className="
              absolute bottom-8 right-7
              hidden items-center gap-3
              text-[10px] font-semibold uppercase
              tracking-[0.2em] text-white/45
              transition hover:text-white
              lg:flex xl:right-12
            "
          >
            Explore the collection
            <span className="
              flex h-9 w-9 items-center justify-center
              rounded-full border border-white/20
              transition hover:border-[#E50914]
            ">
              <ArrowDown size={15} />
            </span>
          </a>

        </div>
      </section>

      {/* Trending */}
      <div id="trending" className="scroll-mt-20">
        <MovieSection
          title="Trending Now"
          subtitle="The movies everyone's talking about."
          icon={TrendingUp}
          movies={trendingMovies}
        />
      </div>

      {/* Popular */}
      <div id="explore" className="scroll-mt-20 border-t border-white/5">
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
