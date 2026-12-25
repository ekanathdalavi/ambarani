import Button from "./Button";
import Container from "./Container";
import ErrorState from "./ErrorState";
import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "./ProductCardSkeleton";
import SectionHeading from "./SectionHeading";

export default function ProductSection({
  eyebrow,
  title,
  subtitle,
  products,
  loading = false,
  error = "",
  onRetry,
  viewAllTo = "/shop",
  className = "",
}) {
  // Nothing to show yet? Leave the section out instead of showing an empty heading
  if (!loading && !error && (!products || products.length === 0)) return null;

  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        {error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Button variant="outline" to={viewAllTo}>View All</Button>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}