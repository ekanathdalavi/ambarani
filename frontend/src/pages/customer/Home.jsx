import Hero from "../../components/home/Hero";
import InstagramSection from "../../components/home/InstagramSection";
import Newsletter from "../../components/home/Newsletter";
import OffersBanner from "../../components/home/OffersBanner";
import Testimonials from "../../components/home/Testimonials";
import ProductSection from "../../components/ProductSection";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getProducts } from "../../services/shopService";

const EMPTY = [];

export default function Home() {
  useDocumentTitle(null);

  const featured = useApi(() => getProducts({ featured: true, limit: 4 }), "home-featured");
  const fresh = useApi(() => getProducts({ newArrival: true, limit: 4 }), "home-new");
  const popular = useApi(() => getProducts({ sort: "popular", limit: 4 }), "home-popular");

  const featuredList = featured.data?.products ?? EMPTY;
  const freshList = fresh.data?.products ?? EMPTY;
  const popularList = popular.data?.products ?? EMPTY;

  const maxOff = Math.max(0, ...[...featuredList, ...freshList, ...popularList].map((p) => p.discountPercent || 0));

  return (
    <>
      <Hero products={featuredList} />
      <ProductSection
        eyebrow="Handpicked"
        title="Featured Jewellery"
        subtitle="Our most loved temple and bridal sets."
        products={featuredList}
        loading={featured.loading && !featured.data}
        error={featured.error}
        onRetry={featured.retry}
        viewAllTo="/shop"
      />
      <OffersBanner maxOff={maxOff} />
      <ProductSection
        eyebrow="Just in"
        title="New Arrivals"
        products={freshList}
        loading={fresh.loading && !fresh.data}
        error={fresh.error}
        onRetry={fresh.retry}
        viewAllTo="/shop?sort=newest"
      />
      <ProductSection
        eyebrow="Customer favourites"
        title="Best Sellers"
        products={popularList}
        loading={popular.loading && !popular.data}
        error={popular.error}
        onRetry={popular.retry}
        viewAllTo="/shop?sort=popular"
        className="bg-cream/40"
      />
      <Testimonials />
      <InstagramSection products={[...featuredList, ...freshList, ...popularList]} />
      <Newsletter />
    </>
  );
}