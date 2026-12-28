import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Heart, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import MediaGallery from "../../components/MediaGallery";
import ProductCard from "../../components/ProductCard";
import { ProductGridSkeleton } from "../../components/ProductCardSkeleton";
import SectionHeading from "../../components/SectionHeading";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getProduct, getRelatedProducts } from "../../services/shopService";
import { whatsappLink } from "../../utils/constants";
import { discountPercent, formatPrice } from "../../utils/format";
import { orderedImages } from "../../utils/media";
import { useToast } from "../../context/ToastContext";

function ProductSkeleton() {
  return (
    <Container className="py-8" aria-hidden="true">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-lg bg-cream/70" />
        <div className="space-y-4">
          <div className="h-9 w-3/4 animate-pulse rounded bg-cream" />
          <div className="h-7 w-1/3 animate-pulse rounded bg-cream" />
          <div className="h-24 animate-pulse rounded bg-cream" />
        </div>
      </div>
    </Container>
  );
}

function ProductView({ product, related }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const toast = useToast();

  const off = product.discountPercent ?? discountPercent(product.mrp, product.price);
  const soldOut = product.stock <= 0 || product.status === "out_of_stock";
  const wished = isWishlisted(product._id);
  const images = orderedImages(product);
  const videos = [...(product.videos || [])].sort((a, b) => a.order - b.order);

  const specs = [
    ["Material", product.material],
    ["Category", product.category?.name],
    ["Availability", soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"],
    ...(product.specifications || []).map((s) => [s.label, s.value]),
  ].filter(([, value]) => value);

  const handleAdd = async () => {
    try {
      await addToCart(product, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      toast.error(err.userMessage || err.message);
    }
  };

  const handleBuyNow = () =>
    navigate("/checkout", { state: { buyNow: { productId: product._id, quantity } } });

  return (
    <div className="pb-28 md:pb-0">
      <Container className="py-6 md:py-8">
        <nav className="mb-5 hidden text-xs text-charcoal/60 md:block" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-maroon">Home</Link> /{" "}
          <Link to="/shop" className="hover:text-maroon">Shop</Link>
          {product.category && (
            <>
              {" "}/{" "}
              <Link to={`/shop?category=${product.category.slug}`} className="hover:text-maroon">
                {product.category.name}
              </Link>
            </>
          )}{" "}
          / <span className="text-maroon">{product.name}</span>
        </nav>

        <div className="grid gap-6 md:gap-10 lg:grid-cols-2">
          {/* Photos always; videos only when the product has them */}
          <MediaGallery images={images} videos={videos} name={product.name} />

          <div>
            <h1 className="text-3xl font-semibold leading-tight text-maroon md:text-4xl">{product.name}</h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold">{formatPrice(product.price)}</span>
              {off > 0 && (
                <>
                  <span className="text-base text-charcoal/50 line-through">{formatPrice(product.mrp)}</span>
                  <span className="rounded-full bg-maroon px-3 py-0.5 text-xs font-medium text-cream">{off}% OFF</span>
                </>
              )}
            </div>

            <p className={`mt-2 text-sm ${soldOut ? "text-red-700" : product.stock <= 5 ? "text-amber-700" : "text-green-700"}`}>
              {soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
            </p>

            {product.description && (
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{product.description}</p>
            )}

            <dl className="mt-6 divide-y divide-gold/30 rounded-lg border border-gold/30 bg-white text-sm">
              {specs.map(([label, value]) => (
                <div key={label} className="grid grid-cols-3 gap-4 px-4 py-3">
                  <dt className="font-medium text-maroon">{label}</dt>
                  <dd className="col-span-2 text-charcoal/80">{value}</dd>
                </div>
              ))}
            </dl>

            {!soldOut && (
              <div className="mt-6 flex items-center gap-4">
                <span className="text-sm font-medium text-maroon">Quantity</span>
                <div className="flex items-center rounded-full border border-maroon/30">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((n) => Math.max(1, n - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-maroon disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((n) => Math.min(product.stock, n + 1))}
                    disabled={quantity >= product.stock}
                    className="flex h-11 w-11 items-center justify-center text-maroon disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                className="inline-flex min-h-10 items-center gap-2 text-maroon hover:text-gold-dark"
              >
                <Heart size={18} className={wished ? "fill-current" : ""} />
                {wished ? "Saved to wishlist" : "Add to wishlist"}
              </button>
              <a
                href={whatsappLink(`Hello AMBARANI, I'm interested in "${product.name}".`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-2 text-maroon hover:text-gold-dark"
              >
                <MessageCircle size={18} /> Enquire on WhatsApp
              </a>
            </div>

            {/* Sticks to the bottom of the screen on phones, sits in the page on larger screens */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-ivory/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:static md:z-auto md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
              {soldOut ? (
                <p className="text-center text-sm text-red-700 md:text-left">
                  This piece is sold out. Message us on WhatsApp to ask about restocking.
                </p>
              ) : (
                <div className="mx-auto grid max-w-xl grid-cols-2 gap-3 md:max-w-none">
                  <Button variant="outline" onClick={handleAdd} className="min-h-12">
                    {added ? <Check size={16} /> : <ShoppingBag size={16} />}
                    {added ? "Added" : "Add to Cart"}
                  </Button>
                  <Button onClick={handleBuyNow} className="min-h-12">Buy Now</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>

      {(related.loading || related.items.length > 0) && (
        <section className="bg-cream/40 py-12">
          <Container>
            <SectionHeading eyebrow="You may also like" title="Related Products" />
            {related.loading ? (
              <ProductGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {related.items.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )}
          </Container>
        </section>
      )}
    </div>
  );
}

function ProductPage({ slug }) {
  const product = useApi(() => getProduct(slug), `product-${slug}`);
  const related = useApi(() => getRelatedProducts(slug), `related-${slug}`);
  useDocumentTitle(product.data?.name);

  if (product.loading && !product.data) return <ProductSkeleton />;

  if (product.status === 404) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-4xl text-maroon">Piece not found</h1>
        <p className="mt-3 text-charcoal/70">This design may no longer be available.</p>
        <Button to="/shop" className="mt-6">Back to Shop</Button>
      </Container>
    );
  }

  if (product.error && !product.data) {
    return (
      <Container className="py-10">
        <ErrorState message={product.error} onRetry={product.retry} />
      </Container>
    );
  }

  return (
    <ProductView
      product={product.data}
      related={{ loading: related.loading && !related.data, items: related.data ?? [] }}
    />
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  // key: moving between products starts fresh (quantity, gallery position)
  return <ProductPage key={slug} slug={slug} />;
}