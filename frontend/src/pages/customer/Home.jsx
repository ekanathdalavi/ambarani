import Hero from "../../components/home/Hero";
import OffersBanner from "../../components/home/OffersBanner";
import Testimonials from "../../components/home/Testimonials";
import InstagramSection from "../../components/home/InstagramSection";
import Newsletter from "../../components/home/Newsletter";
import ProductSection from "../../components/ProductSection";
import { products } from "../../utils/sampleData";

export default function Home() {
  const featured = products.filter((p) => p.isFeatured).slice(0, 8);
const newArrivals = products.filter((p) => p.isNew).slice(0, 8);
const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 8);

  return (
    <>
      <Hero />
      <ProductSection
        eyebrow="Handpicked"
        title="Featured Jewellery"
        subtitle="Our most loved temple and bridal sets."
        products={featured}
      />
      <OffersBanner />
      <ProductSection eyebrow="Just in" title="New Arrivals" products={newArrivals} />
      <ProductSection
        eyebrow="Customer favourites"
        title="Best Sellers"
        products={bestSellers}
        className="bg-cream/40"
      />
      <Testimonials />
      <InstagramSection />
      <Newsletter />
    </>
  );
}