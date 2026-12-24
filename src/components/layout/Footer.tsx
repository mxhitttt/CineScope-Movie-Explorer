
import { useState } from "react";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { FaGithub, FaLinkedinIn, FaEnvelope } from "react-icons/fa";

const email = "mxhitttt.09@gmail.com";

const exploreLinks = [
  { label: "Home", path: "/" },
  { label: "Explore Movies", path: "/explore" },
  { label: "Trending Movies", path: "/trending" },
  { label: "Popular Movies", path: "/popular" },
  { label: "Top Rated Movies", path: "/top-rated" },
  { label: "Watchlist", path: "/watchlist" },
];

const genreLinks = [
  { label: "Action", path: "/genre/28" },
  { label: "Adventure", path: "/genre/12" },
  { label: "Comedy", path: "/genre/35" },
  { label: "Horror", path: "/genre/27" },
  { label: "Romance", path: "/genre/10749" },
  { label: "Animation", path: "/genre/16" },
  { label: "Sci-Fi", path: "/genre/878" },
  { label: "Thriller", path: "/genre/53" },
];

function Footer() {
  const [copied, setCopied] = useState(false);
  const currentYear = new Date().getFullYear();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="w-full border-t border-white/10 bg-background">
      <div className="mx-auto max-w-[1600px] px-5 pb-7 pt-14 sm:px-8 sm:pt-16 lg:px-10">
        {/* Brand and Contact */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 lg:grid-cols-2 lg:gap-16 lg:pb-16">
          {/* Brand */}
          <div>
            <Link
              to="/"
              aria-label="CineScope Home"
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand bg-black">
                <img
                  src="/cinescope-logo.webp"
                  alt="CineScope logo"
                  className="h-full w-full scale-150 object-cover"
                />
              </span>

              <span className="font-display text-3xl font-extrabold text-white">
                Cine<span className="text-[#E50914]">Scope</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[#A3A3A3] sm:text-base">
              Discover movies, explore cinematic worlds, find your next
              favourite film and experience everything about cinema in
              one place. Explore trending movies, discover amazing casts,
              watch trailers and create your personal watchlist.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {["Discover Movies", "Explore Trailers", "Build Watchlists"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-[#171717] px-4 py-2 text-xs font-medium text-[#D4D4D4]"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-[#A3A3A3] transition hover:text-white"
            >
              Movie data provided by TMDB
              <Icons.ExternalLink size={14} />
            </a>
          </div>

          {/* Email Card */}
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-[#141414] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E50914]/10 text-[#E50914]">
                <Icons.Mail size={21} />
              </span>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E50914]">
                  Get in touch
                </p>
                <h3 className="mt-1 text-lg font-bold text-white">
                  Let's connect
                </h3>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-[#A3A3A3]">
              Have a question, suggestion or feedback? Feel free to
              connect with me through email.
            </p>

            <div className="mt-6 flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#090909] p-3 sm:p-4">
              <div className="min-w-0">
                <p className="mb-1 text-[11px] text-[#737373]">
                  Email address
                </p>
                <a
                  href={`mailto:${email}`}
                  className="break-all text-sm font-medium text-white transition hover:text-[#E50914]"
                >
                  {email}
                </a>
              </div>

              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#A3A3A3] transition hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                {copied ? (
                  <Icons.Check size={18} />
                ) : (
                  <Icons.Copy size={18} />
                )}
              </button>
            </div>

            <p className="mt-3 min-h-4 text-xs text-[#737373]" aria-live="polite">
              {copied
                ? "Email copied successfully!"
                : "Click the copy icon to copy the email address."}
            </p>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="grid grid-cols-2 gap-9 border-b border-white/10 py-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-12">
          {/* Discover */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-white">
              Discover
            </h3>
            <ul className="space-y-4">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.path}
                    className="text-sm text-[#A3A3A3] transition hover:text-[#E50914]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-white">
              Categories
            </h3>
            <ul className="space-y-4">
              {genreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.path}
                    className="text-sm text-[#A3A3A3] transition hover:text-[#E50914]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-white">
              About CineScope
            </h3>
            <ul className="space-y-4 text-sm text-[#A3A3A3]">
              <li className="flex items-center gap-2">
                <Icons.Film size={16} className="text-[#E50914]" />
                Movie Discovery
              </li>
              <li className="flex items-center gap-2">
                <Icons.Clapperboard size={16} className="text-[#E50914]" />
                Movie Trailers
              </li>
              <li className="flex items-center gap-2">
                <Icons.Users size={16} className="text-[#E50914]" />
                Cast & Crew Details
              </li>
              <li className="flex items-center gap-2">
                <Icons.Bookmark size={16} className="text-[#E50914]" />
                Personal Watchlist
              </li>
              <li className="flex items-center gap-2">
                <Icons.Database size={16} className="text-[#E50914]" />
                TMDB Movie Data
              </li>
            </ul>
          </div>

          {/* Developer */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-white">
              Meet the Developer
            </h3>

            <h4 className="text-xl font-bold text-white">
              Built by <span className="text-[#E50914]">Mohit</span>
            </h4>

            <p className="mt-3 text-sm leading-7 text-[#A3A3A3]">
              Frontend Developer focused on creating modern, responsive
              and user-friendly digital experiences.
            </p>

            <a
              href="https://mohitttt.site.je"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#E50914]"
            >
              Visit My Portfolio
              <Icons.ArrowUpRight size={16} />
            </a>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://github.com/mxhitttt"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#A3A3A3] transition-colors hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <FaGithub size={18} />
              </a>

              <a
                href="https://www.linkedin.com/in/mohit-sharma-06b905437/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#A3A3A3] transition-colors hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <FaLinkedinIn size={18} />
              </a>

              <a
                href={`mailto:${email}`}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#A3A3A3] transition-colors hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <FaEnvelope size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col gap-5 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs leading-6 text-[#737373] sm:text-left">
            © {currentYear} CineScope. All rights reserved.
          </p>

          <p className="flex items-center justify-center gap-2 text-xs text-[#737373]">
            Designed & developed with
            <Icons.Heart size={14} fill="#E50914" color="#E50914" />
            by <span className="font-semibold text-white">Mohit</span>
          </p>

          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-xs leading-5 text-[#737373] transition hover:text-white"
          >
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
