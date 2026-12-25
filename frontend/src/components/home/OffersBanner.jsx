import Button from "../Button";
import Container from "../Container";

export default function OffersBanner({ maxOff }) {
  if (!maxOff) return null;

  return (
    <section className="py-6">
      <Container>
        <div className="rounded-lg border border-gold/60 bg-maroon-dark p-2">
          <div className="rounded border border-gold/30 px-6 py-10 text-center text-cream md:py-12">
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Special Offers</p>
            <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Save up to {maxOff}%</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-cream/80">
              Beautiful temple, pearl and antique sets at special prices.
            </p>
            <Button variant="gold" to="/shop?sort=price-asc" className="mt-6">Shop the Offers</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}