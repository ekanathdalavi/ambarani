import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Heart, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import MediaGallery from "../../components/MediaGallery";
import ProductCard from "../../components/ProductCard";
import SectionHeading from "../../components/SectionHeading";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { discountPercent, formatPrice } from "../../utils/format";
import { whatsappLink } from "../../utils/constants";
import { getCategoryName, getProductBySlug, products } from "../../utils/sampleData";

function ProductView({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const off = discountPercent(product.mrp, product.price);
  const soldOut = product.stock <= 0;
  const wished = isWishlisted(product.id);
  const categoryName = getCategoryName(product.category);

  const specs = [
    ["Material", product.material],
    ["Category", categoryName],
    ["Availability", soldOut ? "Out of stock" : `${product.stock} in stock`],
    ...product.specifications,
  ];

  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 4);

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () =>
    navigate("/checkout", { state: { buyNow: { productId: product.id, quantity } } });

  return (
    <>
      <Container className="py-8">
        <nav className="mb-6 text-xs text-charcoal/60" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-maroon">Home</Link> /{" "}
          <Link to="/shop" className="hover:text-maroon">Shop</Link> /{" "}
          <Link to={`/shop?category=${product.category}`} className="hover:text-maroon">
            {categoryName}
          </Link>{" "}
          / <span className="text-maroon">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <MediaGallery
            key={product.id}
            images={product.images}
            videos={product.videos}
            name={product.name}
          />

          <div>
            <h1 className="text-4xl font-semibold text-maroon">{product.name}</h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold">{formatPrice(product.price)}</span>
              {off > 0 && (
                <>
                  <span className="text-base text-charcoal/50 line-through">
                    {formatPrice(product.mrp)}
                  </span>
                  <span className="rounded-full bg-maroon px-3 py-0.5 text-xs font-medium text-cream">
                    {off}% OFF
                  </span>
                </>
              )}
            </div>

            <p className={`mt-2 text-sm ${soldOut ? "text-red-700" : "text-green-700"}`}>
              {soldOut
                ? "Out of stock"
                : product.stock <= 5
                  ? `Only ${product.stock} left`
                  : "In stock"}
            </p>

            <p className="mt-6 text-sm leading-relaxed text-charcoal/80">{product.description}</p>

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
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-9 w-9 items-center justify-center text-maroon disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    className="flex h-9 w-9 items-center justify-center text-maroon disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={handleAdd} disabled={soldOut} className="py-3">
                {added ? <Check size={16} /> : <ShoppingBag size={16} />}
                {added ? "Added to Cart" : "Add to Cart"}
              </Button>
              <Button onClick={handleBuyNow} disabled={soldOut} className="py-3">
                Buy Now
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center gap-2 text-maroon hover:text-gold-dark"
              >
                <Heart size={18} className={wished ? "fill-current" : ""} />
                {wished ? "Saved to wishlist" : "Add to wishlist"}
              </button>
              <a
                href={whatsappLink(`Hello AMBARANI, I'm interested in "${product.name}".`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-maroon hover:text-gold-dark"
              >
                <MessageCircle size={18} /> Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Container>

      <section className="bg-cream/40 py-14">
        <Container>
          <SectionHeading title="Customer Reviews" />
          <p className="text-center text-sm text-charcoal/70">
            No reviews yet. Reviews from customers who bought this piece will appear here.
          </p>
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionHeading eyebrow="You may also like" title="Related Products" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-4xl text-maroon">Product not found</h1>
        <p className="mt-3 text-charcoal/70">This piece may no longer be available.</p>
        <Button to="/shop" className="mt-6">Back to Shop</Button>
      </Container>
    );
  }

  // key resets quantity etc. when moving between products
  return <ProductView key={product.id} product={product} />;
}