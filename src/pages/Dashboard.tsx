
import {
  ArrowRight,
  Bookmark,
  Clock3,
  Film,
  Heart,
  Play,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  {
    label: "Movies Watched",
    value: "0",
    icon: Film,
  },
  {
    label: "Watchlist",
    value: "0",
    icon: Bookmark,
  },
  {
    label: "Favorites",
    value: "0",
    icon: Heart,
  },
  {
    label: "Watch Time",
    value: "0h",
    icon: Clock3,
  },
];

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

function Dashboard() {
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
                Keep track of your movies, discover new stories and pick up
                right where you left off.
              </p>
            </div>

            <Link
              to="/explore"
              className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#c90812]"
            >
              Discover Movies
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* PROFILE CARD */}
          <div className="mt-10 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#141414]/80 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#E50914] text-white">
              <UserRound size={27} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wider text-[#A3A3A3]">
                WELCOME BACK
              </p>
              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                Movie Explorer
              </h2>
              <p className="mt-1 text-xs text-[#737373]">
                Your cinematic journey starts here.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="mx-auto max-w-[1500px] px-5 pt-10 sm:px-8 lg:px-12">
        <div className="mb-6">
          <p className="text-[10px] font-bold tracking-[0.22em] text-[#E50914]">
            YOUR ACTIVITY
          </p>
          <h2 className="mt-2 text-2xl font-bold">Viewing overview</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-[#171717] p-5 transition hover:border-[#E50914]/30 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#A3A3A3]">{stat.label}</p>
                <stat.icon size={19} className="text-[#E50914]" />
              </div>
              <p className="mt-5 text-3xl font-black">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTINUE WATCHING */}
      <section className="mx-auto max-w-[1500px] px-5 pt-16 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
            <Play size={19} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Continue Watching</h2>
            <p className="mt-1 text-xs text-[#737373]">
              Pick up where you left off.
            </p>
          </div>
        </div>

        <EmptyState
          icon={Play}
          title="Nothing to continue yet"
          description="Your recently played movies and shows will appear here."
        />
      </section>

      {/* RECENTLY WATCHED */}
      <section className="mx-auto max-w-[1500px] px-5 pt-14 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
            <Clock3 size={19} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Recently Watched</h2>
            <p className="mt-1 text-xs text-[#737373]">
              Your latest movie activity.
            </p>
          </div>
        </div>

        <EmptyState
          icon={Film}
          title="Your history is waiting"
          description="Movies you explore and watch will be collected here."
        />
      </section>

      {/* WATCHLIST AND FAVORITES */}
      <section className="mx-auto max-w-[1500px] px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                <Bookmark size={19} />
              </div>
              <div>
                <h2 className="text-xl font-bold">My Watchlist</h2>
                <p className="mt-1 text-xs text-[#737373]">
                  Movies saved for later.
                </p>
              </div>
            </div>

            <EmptyState
              icon={Bookmark}
              title="Your watchlist is empty"
              description="Save movies you want to watch next."
            />
          </div>

          <div>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                <Heart size={19} />
              </div>
              <div>
                <h2 className="text-xl font-bold">My Favorites</h2>
                <p className="mt-1 text-xs text-[#737373]">
                  Your all-time favorites.
                </p>
              </div>
            </div>

            <EmptyState
              icon={Heart}
              title="No favorites yet"
              description="Add movies to your favorites to find them here."
            />
          </div>
        </div>
      </section>

      {/* DISCOVERY CTA */}
      <section className="mx-auto max-w-[1500px] px-5 pb-20 sm:px-8 lg:px-12">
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
                Find your next favorite movie and build a collection of
                stories worth remembering.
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
    </main>
  );
}

export default Dashboard;
