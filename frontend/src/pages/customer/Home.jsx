import Button from "../../components/Button";
import Container from "../../components/Container";
import SectionHeading from "../../components/SectionHeading";

export default function Home() {
  return (
    <>
      <section className="bg-maroon py-20 text-center text-cream">
        <Container>
          <p className="text-xs uppercase tracking-[0.4em] text-gold">New Collection</p>
          <h1 className="mt-4 text-5xl font-semibold sm:text-6xl">Heritage of Grace</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-cream/80">
            Traditional temple, pearl and antique jewellery, crafted for every occasion.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button variant="gold" to="/shop">Shop Now</Button>
            <Button variant="outline" className="border-cream text-cream hover:bg-cream hover:text-maroon">
              Explore
            </Button>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Theme check"
            title="Our Collections"
            subtitle="This section confirms fonts, colours and components are working."
          />
          <div className="mx-auto aspect-[3/4] max-w-xs rounded-lg border border-gold/40 bg-cream/40" />
        </Container>
      </section>
    </>
  );
}