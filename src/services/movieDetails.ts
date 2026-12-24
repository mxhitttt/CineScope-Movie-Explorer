
import {
  getMovieDetails,
  type TMDBMovieDetails,
  type TMDBVideo,
} from "./tmdb";

// Fetch complete movie information
export async function fetchMovieDetails(
  movieId: number
): Promise<TMDBMovieDetails> {
  if (!movieId || !Number.isFinite(movieId)) {
    throw new Error("Invalid movie ID.");
  }

  return await getMovieDetails(movieId);
}

// Get the best available YouTube trailer
export function getMovieTrailer(
  videos: TMDBVideo[]
): TMDBVideo | null {
  const youtubeVideos = videos.filter(
    (video) =>
      video.site === "YouTube" &&
      video.key
  );

  return (
    youtubeVideos.find(
      (video) =>
        video.type === "Trailer" &&
        video.official
    ) ??
    youtubeVideos.find(
      (video) => video.type === "Trailer"
    ) ??
    youtubeVideos.find(
      (video) => video.type === "Teaser"
    ) ??
    null
  );
}

// Generate YouTube trailer URL
export function getYouTubeTrailerUrl(
  videoKey: string
): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoKey)}`;
}

// Generate YouTube thumbnail URL
export function getYouTubeThumbnail(
  videoKey: string
): string {
  return `https://img.youtube.com/vi/${encodeURIComponent(videoKey)}/hqdefault.jpg`;
}
