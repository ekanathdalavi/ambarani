import Container from "../Container";
import InstagramIcon from "../InstagramIcon";
import SectionHeading from "../SectionHeading";
import { products } from "../../utils/sampleData";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../../utils/constants";

export default function InstagramSection() {
  const photos = products.slice(0, 6);

  return (
    <section className="py-16">
      <Container>
        <SectionHeading eyebrow="Follow us" title={INSTAGRAM_HANDLE} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {photos.map((p) => (
            <a
              key={p.id}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Open AMBARANI on Instagram"
              className="group relative block aspect-square overflow-hidden"
            >
              <img
                src={p.images[0]}
                alt={p.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-maroon/60 text-cream opacity-0 transition group-hover:opacity-100">
                <InstagramIcon size={28} />
              </span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}