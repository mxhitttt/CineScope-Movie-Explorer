
function MovieCardSkeleton() {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#292929] bg-[#171717]">

      {/* Poster Skeleton */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#222222]">
        <div className="absolute inset-0 animate-pulse bg-[#292929]" />

        {/* Rating Placeholder */}
        <div className="absolute left-3 top-3 h-7 w-14 animate-pulse rounded-lg bg-[#383838]" />

        {/* Watchlist Placeholder */}
        <div className="absolute right-3 top-3 h-9 w-9 animate-pulse rounded-full bg-[#383838]" />

        {/* Bottom Label Placeholder */}
        <div className="absolute bottom-3 left-3 h-5 w-12 animate-pulse rounded-md bg-[#383838]" />
      </div>

      {/* Movie Details Skeleton */}
      <div className="space-y-3 p-3.5">

        {/* Movie Title */}
        <div className="h-4 w-4/5 animate-pulse rounded-md bg-[#383838]" />

        {/* Release Year and Rating */}
        <div className="flex items-center justify-between">
          <div className="h-3 w-16 animate-pulse rounded-md bg-[#292929]" />
          <div className="h-3 w-10 animate-pulse rounded-md bg-[#292929]" />
        </div>
      </div>
    </div>
  );
}

export default MovieCardSkeleton;
