
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

if (!TMDB_TOKEN) {
  throw new Error("TMDB token is missing. Please check your .env file.");
}

const API_HEADERS = {
  accept: "application/json",
  Authorization: `Bearer ${TMDB_TOKEN}`,
};

// -----------------------------
// Pagination Helper
// -----------------------------

function getPageParam(page: number): string {
  const safePage = Math.min(500, Math.max(1, Math.floor(page)));
  return String(safePage);
}

// -----------------------------
// TypeScript Types
// -----------------------------

export interface TMDBMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBMovieResponse {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TMDBCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TMDBProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TMDBProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface TMDBSpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface TMDBMovieDetails extends TMDBMovie {
  genres: TMDBGenre[];
  runtime: number | null;
  status: string;
  tagline: string;
  budget: number;
  revenue: number;
  homepage: string | null;
  imdb_id: string | null;
  production_companies: TMDBProductionCompany[];
  production_countries: TMDBProductionCountry[];
  spoken_languages: TMDBSpokenLanguage[];
  credits: {
    cast: TMDBCastMember[];
    crew: TMDBCrewMember[];
  };
  videos: {
    results: TMDBVideo[];
  };
  recommendations: TMDBMovieResponse;
  similar: TMDBMovieResponse;
}

// -----------------------------
// API Request Handler
// -----------------------------

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);

  url.searchParams.set("language", "en-US");

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: API_HEADERS,
  });

  if (!response.ok) {
    let message = `TMDB API error: ${response.status}`;

    try {
      const errorData = await response.json();
      message = errorData.status_message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

// -----------------------------
// Image URL Helper
// -----------------------------

export function getImageUrl(
  path: string | null,
  size: string = "w500"
): string | null {
  if (!path) return null;

  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// -----------------------------
// Movie Categories
// -----------------------------

export const getTrendingMovies = (page: number = 1) =>
  tmdbFetch<TMDBMovieResponse>("/trending/movie/week", {
    page: getPageParam(page),
  });

export const getPopularMovies = (page: number = 1) =>
  tmdbFetch<TMDBMovieResponse>("/movie/popular", {
    page: getPageParam(page),
  });

export const getTopRatedMovies = (page: number = 1) =>
  tmdbFetch<TMDBMovieResponse>("/movie/top_rated", {
    page: getPageParam(page),
  });

export const getUpcomingMovies = (page: number = 1) =>
  tmdbFetch<TMDBMovieResponse>("/movie/upcoming", {
    region: "IN",
    page: getPageParam(page),
  });

export const getNowPlayingMovies = (page: number = 1) =>
  tmdbFetch<TMDBMovieResponse>("/movie/now_playing", {
    region: "IN",
    page: getPageParam(page),
  });

// -----------------------------
// Genres
// -----------------------------

export const getMovieGenres = () =>
  tmdbFetch<{ genres: TMDBGenre[] }>("/genre/movie/list");

export const getMoviesByGenre = (
  genreId: number,
  page: number = 1
) =>
  tmdbFetch<TMDBMovieResponse>("/discover/movie", {
    with_genres: String(genreId),
    page: getPageParam(page),
    sort_by: "popularity.desc",
  });

// -----------------------------
// Search
// -----------------------------

export const searchMovies = (
  query: string,
  page: number = 1
) =>
  tmdbFetch<TMDBMovieResponse>("/search/movie", {
    query,
    page: getPageParam(page),
    include_adult: "false",
    region: "IN",
  });

// -----------------------------
// Movie Details
// -----------------------------

export const getMovieDetails = (movieId: number) =>
  tmdbFetch<TMDBMovieDetails>(`/movie/${movieId}`, {
    append_to_response: "credits,videos,recommendations,similar",
  });
