
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import {
  Menu,
  X,
  Search,
  UserRound,
  LogOut,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const navLinks = [
  { label: "Home", href: "/", end: true },
  { label: "Explore", href: "/explore" },
  { label: "Trending", href: "/trending" },
  { label: "Popular", href: "/popular" },
  { label: "Top Rated", href: "/top-rated" },
  { label: "Watchlist", href: "/watchlist" },
];

function Navbar() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<User | null>(null);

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

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }

    closeMenu();
    navigate("/");
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#090909]/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">

        {/* Brand */}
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

          {/* Search */}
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
              onClick={() => setSearchOpen((prev) => !prev)}
              className="shrink-0 text-[#A3A3A3] transition hover:text-[#E50914]"
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {searchOpen && (
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                autoFocus
                className="ml-3 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#737373]"
              />
            )}
          </form>

          {/* Account */}
          {user ? (
            <>
              <Link
                to="/dashboard"
                aria-label="My Profile"
                title="My Profile"
                className="rounded-full border border-[#292929] p-2.5 text-[#A3A3A3] transition hover:border-[#E50914] hover:text-[#E50914]"
              >
                <UserRound size={19} />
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
              onClick={closeMenu}
              className="rounded-full border border-[#292929] p-2.5 text-white transition hover:border-[#E50914] hover:text-[#E50914]"
            >
              <UserRound size={19} />
            </Link>
          ) : (
            <Link
              to="/auth?mode=signup"
              className="rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-white transition hover:bg-white/10"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* Mobile and Tablet Navigation */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#090909] px-4 py-5 shadow-2xl xl:hidden">
          <div className="mx-auto flex max-w-xl flex-col gap-2">

            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="mb-3 flex items-center gap-3 rounded-xl border border-[#333333] bg-[#171717] px-4 py-3"
            >
              <Search size={19} className="shrink-0 text-[#A3A3A3]" />

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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

            {/* Main Navigation */}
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

            {/* Account Actions */}
            {user && (
              <>
                <div className="my-2 border-t border-white/10" />

                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3.5 text-sm font-semibold text-[#A3A3A3] transition hover:bg-[#E50914]/10 hover:text-[#E50914]"
                >
                  My Profile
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
    </header>
  );
}

export default Navbar;