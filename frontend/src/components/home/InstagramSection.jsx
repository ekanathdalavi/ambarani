import Button from "../Button";
import Container from "../Container";
import InstagramIcon from "../InstagramIcon";
import SectionHeading from "../SectionHeading";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../../utils/constants";
import { orderedImages, squareImage } from "../../utils/media";

export default function InstagramSection({ products = [] }) {
  const seen = new Set();
  const photos = products
    .filter((p) => !seen.has(p._id) && seen.add(p._id))
    .map((p) => ({ id: p._id, name: p.name, url: orderedImages(p)[0]?.url }))
    .filter((p) => p.url)
    .slice(0, 6);

  return (
    <section className="py-12 md:py-16">
      <Container>
        <SectionHeading eyebrow="Follow us" title={INSTAGRAM_HANDLE} />

        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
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
                  src={squareImage(p.url, 400)}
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
        )}

        <div className="mt-8 text-center">
          <Button variant="outline" href={INSTAGRAM_URL} as="a" className="hidden" />
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-6 text-sm font-medium text-maroon transition hover:bg-maroon hover:text-cream"
          >
            <InstagramIcon size={18} /> Follow on Instagram
          </a>
        </div>
      </Container>
    </section>
  );
}