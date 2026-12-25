
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/layout/ProtectedRoute";

import Explore from "./pages/Explore";

const Footer = lazy(() => import("./components/layout/Footer"));
const MovieDetails = lazy(() => import("./pages/MovieDetails"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Auth = lazy(() => import("./pages/Auth"));
const Watchlist = lazy(() => import("./pages/Watchlist"));

function PageLoader() {
  return (
    <div
      className="flex min-h-[60vh] w-full items-center justify-center bg-[#090909]"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#292929] border-t-[#E50914]" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#090909] text-white">
        <Navbar />

        <main className="flex-1 pt-20">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Explore />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/trending" element={<Explore />} />
              <Route path="/popular" element={<Explore />} />
              <Route path="/top-rated" element={<Explore />} />

              <Route path="/movie/:id" element={<MovieDetails />} />
              <Route path="/auth" element={<Auth />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/watchlist"
                element={
                  <ProtectedRoute>
                    <Watchlist />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </div>
    </BrowserRouter>
  );
}

export default App;
