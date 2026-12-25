
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Menu, X, Search, UserRound, LogOut } from "lucide-react";
import { supabase } from "../../lib/supabase";

const navLinks = [
  { label: "Home", href: "/", end: true },
  { label: "Explore", href: "/explore", end: true },
  { label: "Trending", href: "/trending", end: true },
  { label: "Popular", href: "/popular", end: true },
  { label: "Top Rated", href: "/top-rated", end: true },
  { label: "Watchlist", href: "/watchlist", end: true },
];

function Navbar() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<User | null>(null);

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const username = (
    user?.user_metadata?.username ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    ""
  ).trim();

  const firstName = username.split(/\s+/)[0] || "";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    setLogoutError("");
    setLogoutConfirmOpen(true);
  };

  const confirmLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);
    setLogoutError("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setLogoutConfirmOpen(false);
      closeMenu();
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);

      setLogoutError(
        err instanceof Error
          ? err.message
          : "Unable to log out. Please try again."
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  const cancelLogout = () => {
    if (logoutLoading) return;

    setLogoutConfirmOpen(false);
    setLogoutError("");
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    navigate(`/explore?search=${encodeURIComponent(query)}`);

    setSearchQuery("");
    setSearchOpen(false);
    closeMenu();
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? "text-[#E50914]"
        : "text-[#A3A3A3] hover:text-[#E50914]"
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-xl px-4 py-3.5 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? "bg-[#E50914]/10 text-[#E50914]"
        : "text-[#A3A3A3] hover:bg-[#E50914]/10 hover:text-[#E50914]"
    }`;

  const ProfileAvatar = () => (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E50914]/40 bg-[#171717] font-bold text-white transition hover:border-[#E50914]">
      {firstName ? (
        <span className="text-base font-black uppercase">
          {firstName.charAt(0)}
        </span>
      ) : (
        <UserRound size={19} />
      )}
    </span>
  );

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#090909]/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Brand: image and name both navigate to Home */}
        <Link
          to="/"
          aria-label="CineScope Home"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#E50914] bg-black sm:h-12 sm:w-12">
            <img
              src="/cinescope-logo.webp"
              alt="CineScope Logo"
              width="48"
              height="48"
              className="h-full w-full scale-150 object-cover"
            />
          </span>

          <span className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Cine<span className="text-[#E50914]">Scope</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-4 xl:flex 2xl:gap-6">
          {navLinks.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.end}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <form
            onSubmit={handleSearch}
            className={`flex h-10 items-center overflow-hidden rounded-full border transition-all duration-300 ${
              searchOpen
                ? "w-60 border-[#E50914] bg-[#171717] px-3"
                : "w-10 border-transparent"
            }`}
          >
            <button
              type="button"
              aria-label={searchOpen ? "Close search" : "Open search"}
              onClick={() => setSearchOpen((previous) => !previous)}
              className="shrink-0 text-[#A3A3A3] transition hover:text-[#E50914]"
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {searchOpen && (
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                autoFocus
                className="ml-3 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#737373]"
              />
            )}
          </form>

          {user ? (
            <>
              <Link
                to="/dashboard"
                aria-label="My Profile"
                title={firstName || "My Profile"}
                className="rounded-full transition hover:scale-105"
              >
                <ProfileAvatar />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth?mode=signup"
              className="whitespace-nowrap rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile and Tablet Actions */}
        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          {user ? (
            <Link
              to="/dashboard"
              aria-label="My Profile"
              title={firstName || "My Profile"}
              onClick={closeMenu}
              className="rounded-full transition hover:scale-105"
            >
              <ProfileAvatar />
            </Link>
          ) : (
            <Link
              to="/auth?mode=signup"
              onClick={closeMenu}
              className="rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((previous) => !previous)}
            className="rounded-lg p-2 text-white transition hover:bg-white/10"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#090909] px-4 py-5 shadow-2xl xl:hidden">
          <div className="mx-auto flex max-w-xl flex-col gap-2">
            <form
              onSubmit={handleSearch}
              className="mb-3 flex items-center gap-3 rounded-xl border border-[#333333] bg-[#171717] px-4 py-3"
            >
              <Search size={19} className="shrink-0 text-[#A3A3A3]" />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-[#737373]"
              />

              <button
                type="submit"
                className="text-xs font-semibold text-[#E50914] transition hover:text-white"
              >
                Search
              </button>
            </form>

            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.end}
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                {link.label}
              </NavLink>
            ))}

            {user && (
              <>
                <div className="my-2 border-t border-white/10" />

                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E50914]/10"
                >
                  <ProfileAvatar />
                  <span>{firstName || "My Profile"}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#171717] p-6 shadow-2xl sm:p-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E50914]/10">
              <LogOut size={30} className="text-[#E50914]" />
            </div>

            <h2
              id="logout-title"
              className="text-center text-2xl font-bold text-white"
            >
              Ready to Leave?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-zinc-400">
              Are you sure you want to log out of your CineScope account?
            </p>

            {logoutError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {logoutError}
              </p>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={logoutLoading}
                onClick={cancelLogout}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={logoutLoading}
                onClick={confirmLogout}
                className="rounded-xl bg-[#E50914] px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {logoutLoading ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
