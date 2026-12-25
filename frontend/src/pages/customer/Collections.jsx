import { Link } from "react-router-dom";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import SectionHeading from "../../components/SectionHeading";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getCollections } from "../../services/shopService";
import { optimizedImage, srcSetFor } from "../../utils/media";

export default function Collections() {
  useDocumentTitle("Collections");
  const { data, loading, error, retry } = useApi(getCollections, "collections-page");

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading eyebrow="AMBARANI" title="Our Collections" subtitle="Explore jewellery curated for every occasion." />

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : loading && !data ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-cream/70" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-charcoal/70">New collections are coming soon.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <Link
              key={c._id}
              to={`/shop?collection=${c.slug}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-lg border border-gold/40 bg-maroon"
            >
              {c.banner?.url && (
                <img
                  src={optimizedImage(c.banner.url, 640)}
                  srcSet={srcSetFor(c.banner.url, [400, 640, 960])}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-maroon-dark/90 via-maroon-dark/30 to-transparent p-5 text-cream">
                <h2 className="text-2xl font-semibold">{c.name}</h2>
                {c.description && <p className="mt-1 line-clamp-2 text-sm text-cream/85">{c.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}