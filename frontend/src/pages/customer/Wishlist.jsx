import { Heart } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import ProductCard from "../../components/ProductCard";
import { ProductGridSkeleton } from "../../components/ProductCardSkeleton";
import SectionHeading from "../../components/SectionHeading";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import { useWishlist } from "../../context/WishlistContext";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getProducts } from "../../services/shopService";

export default function Wishlist() {
  useDocumentTitle("Wishlist");
  const { ids, ready, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const toast = useToast();

  const key = [...ids].sort().join(",");
  const { data, error, retry } = useApi(
    () => (ids.length ? getProducts({ ids: ids.join(","), limit: 50 }) : Promise.resolve({ products: [] })),
    `wishlist-${key}`
  );

  const products = (data?.products ?? [])
    .filter((p) => ids.includes(p._id)) // a removed heart disappears instantly
    .sort((a, b) => ids.indexOf(b._id) - ids.indexOf(a._id)); // most recently saved first

  const moveToCart = async (product) => {
    try {
      await addToCart(product);
      await toggleWishlist(product._id); // takes it off the wishlist
      toast.success("Moved to your cart");
    } catch (err) {
      toast.error(err.userMessage || err.message);
    }
  };

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading eyebrow="AMBARANI" title="My Wishlist" />

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !ready || (ids.length > 0 && !data) ? (
        <ProductGridSkeleton count={4} className="grid-cols-2 lg:grid-cols-4" />
      ) : products.length === 0 ? (
        <div className="py-16 text-center">
          <Heart size={48} className="mx-auto text-gold" />
          <h2 className="mt-4 text-2xl font-semibold text-maroon">Nothing saved yet</h2>
          <p className="mt-2 text-sm text-charcoal/70">Tap the heart on any piece you love, and find it here later.</p>
          <Button to="/shop" className="mt-6">Explore Jewellery</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {products.map((p) => {
            const soldOut = p.stock <= 0 || p.status === "out_of_stock";
            return (
              <div key={p._id} className="flex flex-col gap-2">
                <ProductCard product={p} />
                <Button
                  variant="gold"
                  className="min-h-11 w-full"
                  disabled={soldOut}
                  onClick={() => moveToCart(p)}
                >
                  {soldOut ? "Sold out" : "Move to Cart"}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}