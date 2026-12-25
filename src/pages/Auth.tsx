
import { useState, type FormEvent, type CSSProperties } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Film,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  PartyPopper,
  Sparkles,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type PopupType = "welcome" | "signup" | null;

function Auth() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const isLogin = searchParams.get("mode") === "login";

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [popup, setPopup] = useState<PopupType>(null);
  const [emailConfirmation, setEmailConfirmation] = useState(false);

  const toggleMode = () => {
    setSearchParams({ mode: isLogin ? "signup" : "login" });
    setError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setPopup(null);

    try {
      if (isLogin) {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (loginError) throw loginError;

        setPopup("welcome");
      } else {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { username },
            },
          });

        if (signupError) throw signupError;

        setEmailConfirmation(!data.session);
        setPopup("signup");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePopupContinue = () => {
    setPopup(null);

    if (popup === "welcome") {
      navigate("/dashboard");
      return;
    }

    if (popup === "signup" && !emailConfirmation) {
      navigate("/dashboard");
    } else if (popup === "signup" && emailConfirmation) {
      setSearchParams({ mode: "login" });
      setUsername("");
      setPassword("");
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden bg-[#090909] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#171717] p-6 shadow-2xl sm:p-9">
        <Link
          to="/explore"
          className="mb-8 flex items-center gap-2 text-xl font-bold text-white"
        >
          <Film className="text-[#FF5C65]" />
          CineScope
        </Link>

        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#FF5C65]">
          {isLogin ? "Welcome Back" : "Join CineScope"}
        </p>

        <h1 className="text-3xl font-bold text-white">
          {isLogin ? "Welcome Back!" : "Create Your Account"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#A3A3A3]">
          {isLogin
            ? "Sign in to continue discovering movies and managing your collection."
            : "Create your personal space for movies, watchlists and favorites."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm text-[#D4D4D4]">
                Username
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your username"
                className="w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 text-white outline-none transition placeholder:text-[#A3A3A3] focus:border-[#FF5C65]"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-[#D4D4D4]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 text-white outline-none transition placeholder:text-[#A3A3A3] focus:border-[#FF5C65]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#D4D4D4]">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 pr-12 text-white outline-none transition placeholder:text-[#A3A3A3] focus:border-[#FF5C65]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A3A3A3] transition hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-[#FF8A8A]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-5 py-3.5 font-semibold text-white transition hover:bg-[#C90812] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Log In"
                : "Create Account"}

            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-7 border-t border-white/10 pt-6 text-center">
          <p className="text-sm text-[#A3A3A3]">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}
          </p>

          <button
            type="button"
            onClick={toggleMode}
            className="mt-2 font-semibold text-white transition hover:text-[#FF5C65]"
          >
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </div>
      </div>

      {popup && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/80 px-4 py-6 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-popup-title"
        >
          {popup === "signup" && (
            <>
              <style>{`
                @keyframes confetti-fall {
                  0% {
                    transform: translate3d(0, -10vh, 0) rotate(0deg);
                    opacity: 1;
                  }
                  100% {
                    transform: translate3d(var(--drift), 110vh, 0) rotate(900deg);
                    opacity: 0;
                  }
                }
                .confetti-piece {
                  position: absolute;
                  top: -20px;
                  left: var(--left);
                  width: 9px;
                  height: 15px;
                  border-radius: 2px;
                  background: var(--piece-color);
                  animation: confetti-fall var(--duration) linear var(--delay) infinite;
                  pointer-events: none;
                }
              `}</style>

              {Array.from({ length: 65 }).map((_, index) => {
                const colors = [
                  "#E50914",
                  "#FFD700",
                  "#00D4FF",
                  "#FFFFFF",
                  "#22C55E",
                  "#FF7A00",
                  "#C084FC",
                ];

                return (
                  <span
                    key={index}
                    className="confetti-piece"
                    style={
                      {
                        "--left": `${(index * 37) % 100}%`,
                        "--drift": `${(index % 2 ? 1 : -1) * (30 + (index % 80))}px`,
                        "--duration": `${3 + (index % 5)}s`,
                        "--delay": `${(index % 15) * 0.12}s`,
                        "--piece-color": colors[index % colors.length],
                      } as CSSProperties
                    }
                  />
                );
              })}
            </>
          )}

          <div className="relative z-10 w-full max-w-md animate-[popup-in_0.35s_ease-out] rounded-3xl border border-white/10 bg-[#171717] p-7 text-center shadow-[0_0_80px_rgba(229,9,20,0.15)] sm:p-9">
            <button
              type="button"
              onClick={handlePopupContinue}
              aria-label="Close popup"
              className="absolute right-4 top-4 rounded-full p-2 text-[#A3A3A3] transition hover:bg-white/10 hover:text-white"
            >
              <X size={19} />
            </button>

            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#E50914]/10">
              {popup === "signup" ? (
                <PartyPopper size={38} className="text-[#FF5C65]" />
              ) : (
                <CheckCircle2 size={40} className="text-green-400" />
              )}
            </div>

            {popup === "signup" && (
              <div className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#FF5C65]">
                <Sparkles size={16} />
                Celebration Time
                <Sparkles size={16} />
              </div>
            )}

            <h2
              id="auth-popup-title"
              className="text-2xl font-extrabold text-white sm:text-3xl"
            >
              {popup === "welcome"
                ? "Welcome Back!"
                : "Account Created Successfully!"}
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#A3A3A3]">
              {popup === "welcome"
                ? "Great to see you again! Your CineScope movie experience is waiting for you."
                : emailConfirmation
                  ? "Your account has been created. Please check your email and confirm your address before logging in."
                  : "Your CineScope journey starts now. Discover movies, save your favourites and build your watchlist!"}
            </p>

            <button
              type="button"
              onClick={handlePopupContinue}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-5 py-3.5 font-semibold text-white transition hover:bg-[#C90812]"
            >
              {popup === "welcome"
                ? "Continue to Dashboard"
                : emailConfirmation
                  ? "Continue to Login"
                  : "Let's Explore"}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Auth;
