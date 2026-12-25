export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-gold/20 bg-white">
      <div className="aspect-[3/4] animate-pulse bg-cream/70" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-4/5 animate-pulse rounded bg-cream" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-cream" />
        <div className="h-10 animate-pulse rounded-full bg-cream" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, className = "grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid gap-3 sm:gap-6 ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}