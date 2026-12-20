import Button from "./Button";
import Container from "./Container";
import ProductCard from "./ProductCard";
import SectionHeading from "./SectionHeading";

export default function ProductSection({ eyebrow, title, subtitle, products, className = "" }) {
  return (
    <section className={`py-16 ${className}`}>
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button variant="outline" to="/shop">View All</Button>
        </div>
      </Container>
    </section>
  );
}