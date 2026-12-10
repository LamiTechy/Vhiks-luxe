const card = (
  <div className="space-y-3">
    <div className="shimmer aspect-[3/4] rounded-card" />
    <div className="shimmer h-3 w-1/3 rounded-full" />
    <div className="shimmer h-4 w-2/3 rounded-full" />
    <div className="shimmer h-3 w-1/2 rounded-full" />
  </div>
);

export function ShopSkeleton() {
  return (
    <div className="px-6 pb-24 pt-6 sm:px-10">
      <div className="shimmer h-8 w-40 rounded-full" />
      <div className="shimmer mt-5 h-12 w-full rounded-full" />
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>{card}</div>
        ))}
      </div>
    </div>
  );
}
