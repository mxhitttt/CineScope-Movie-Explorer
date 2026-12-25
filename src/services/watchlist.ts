
import { supabase } from "../lib/supabase";

export interface WatchlistMovieInput {
  id: number;
  title: string;
  poster_path?: string | null;
}

export interface WatchlistEntry {
  id: string;
  user_id: string;
  movie_id: number;
  movie_title: string;
  poster_path: string | null;
  is_watched: boolean;
  created_at: string;
}

/**
 * Get the currently authenticated user.
 */
export async function getCurrentWatchlistUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;

  if (!user) {
    throw new Error("Please sign in to manage your watchlist.");
  }

  return user;
}

/**
 * Get all movie IDs saved by the current user.
 */
export async function getWatchlistMovieIds(
  userId?: string
): Promise<number[]> {
  const user = userId
    ? { id: userId }
    : await getCurrentWatchlistUser();

  const { data, error } = await supabase
    .from("watchlist")
    .select("movie_id")
    .eq("user_id", user.id);

  if (error) throw error;

  return (data ?? []).map((item) => item.movie_id);
}

/**
 * Check whether a movie already exists in the user's watchlist.
 */
export async function isMovieInWatchlist(
  movieId: number,
  userId?: string
): Promise<boolean> {
  const user = userId
    ? { id: userId }
    : await getCurrentWatchlistUser();

  const { data, error } = await supabase
    .from("watchlist")
    .select("id")
    .eq("user_id", user.id)
    .eq("movie_id", movieId)
    .maybeSingle();

  if (error) throw error;

  return Boolean(data);
}

/**
 * Add a movie to the current user's watchlist.
 * Checks for an existing entry before inserting.
 */
export async function addMovieToWatchlist(
  movie: WatchlistMovieInput,
  userId?: string
): Promise<boolean> {
  const user = userId
    ? { id: userId }
    : await getCurrentWatchlistUser();

  const { data: existingMovie, error: checkError } = await supabase
    .from("watchlist")
    .select("id")
    .eq("user_id", user.id)
    .eq("movie_id", movie.id)
    .maybeSingle();

  if (checkError) throw checkError;

  if (existingMovie) return false;

  const { error: insertError } = await supabase
    .from("watchlist")
    .insert({
      user_id: user.id,
      movie_id: movie.id,
      movie_title: movie.title,
      poster_path: movie.poster_path ?? null,
      is_watched: false,
    });

  if (insertError) throw insertError;

  return true;
}

/**
 * Remove a movie from the current user's watchlist.
 */
export async function removeMovieFromWatchlist(
  movieId: number,
  userId?: string
): Promise<void> {
  const user = userId
    ? { id: userId }
    : await getCurrentWatchlistUser();

  const { data, error } = await supabase
    .from("watchlist")
    .delete()
    .eq("user_id", user.id)
    .eq("movie_id", movieId)
    .select("id");

  if (error) throw error;

  if (!data || data.length === 0) {
    throw new Error("Movie was not found in your watchlist.");
  }
}

/**
 * Toggle a movie between added and removed.
 */
export async function toggleMovieInWatchlist(
  movie: WatchlistMovieInput,
  isAlreadySaved: boolean,
  userId?: string
): Promise<boolean> {
  if (isAlreadySaved) {
    await removeMovieFromWatchlist(movie.id, userId);
    return false;
  }

  await addMovieToWatchlist(movie, userId);
  return true;
}

/**
 * Subscribe to authentication changes.
 */
export function subscribeToWatchlistAuth(
  callback: (userId: string | null) => void
) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user?.id ?? null);
  });
}
