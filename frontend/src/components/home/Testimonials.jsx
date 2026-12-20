import { Star } from "lucide-react";
import Container from "../Container";
import SectionHeading from "../SectionHeading";
import { testimonials } from "../../utils/sampleData";

export default function Testimonials() {
  return (
    <section className="bg-cream/40 py-16">
      <Container>
        <SectionHeading eyebrow="Testimonials" title="Loved by Our Customers" />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure key={i} className="rounded-lg border border-gold/30 bg-white p-6">
              <div className="flex gap-1 text-gold">
                {[...Array(5)].map((_, n) => (
                  <Star key={n} size={16} className="fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-charcoal/80">
                “{t.text}”
              </blockquote>
              <figcaption className="mt-4 text-sm font-medium text-maroon">
                {t.name}, {t.city}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}