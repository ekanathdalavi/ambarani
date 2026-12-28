import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Heart, ShoppingBag } from "lucide-react";
import Button from "./Button";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { discountPercent, formatPrice } from "../utils/format";
import { cardImage, orderedImages, srcSetFor } from "../utils/media";
import { useToast } from "../context/ToastContext";

const WIDTHS = [240, 360, 480, 640];
const SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw";

export default function ProductCard({ product, priority = false }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const toast = useToast();

  const [added, setAdded] = useState(false);
  const [peek, setPeek] = useState(false);

  const images = orderedImages(product);
  const first = images[0]?.url;
  const second = images[1]?.url;
  const off = product.discountPercent ?? discountPercent(product.mrp, product.price);
  const soldOut = product.stock <= 0 || product.status === "out_of_stock";
  const wished = isWishlisted(product._id);
  const link = `/product/${product.slug}`;

  const handleAdd = async () => {
    try {
      await addToCart(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      toast.error(err.userMessage || err.message);
    }
  };

  const handleBuyNow = () =>
    navigate("/checkout", { state: { buyNow: { productId: product._id, quantity: 1 } } });

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-gold/30 bg-white transition hover:shadow-lg hover:shadow-maroon/10">
      <div className="relative aspect-[3/4] overflow-hidden bg-cream/40">
        <Link to={link} className="block h-full" onMouseEnter={() => second && setPeek(true)}>
          {first ? (
            <img
              src={cardImage(first, 480)}
              srcSet={srcSetFor(first, WIDTHS, cardImage)}
              sizes={SIZES}
              alt={product.name}
              width="480"
              height="640"
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-cream/60" />
          )}
          {/* The second photo is only downloaded when a mouse hovers, so phones never pay for it */}
          {peek && second && (
            <img
              src={cardImage(second, 480)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {off > 0 && (
            <span className="rounded-full bg-maroon px-2.5 py-0.5 text-[11px] font-medium text-cream">{off}% OFF</span>
          )}
          {product.isNewArrival && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-medium text-maroon-dark">NEW</span>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product._id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-maroon shadow transition hover:scale-110"
        >
          <Heart size={19} className={wished ? "fill-current" : ""} />
        </button>

        {soldOut && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-medium tracking-widest text-maroon">
            SOLD OUT
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-lg font-semibold leading-snug text-maroon">
          <Link to={link}>{product.name}</Link>
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-semibold">{formatPrice(product.price)}</span>
          {off > 0 && <span className="text-xs text-charcoal/50 line-through">{formatPrice(product.mrp)}</span>}
        </div>

        {!soldOut && product.stock <= 5 && (
          <p className="mt-1 text-xs text-amber-700">Only {product.stock} left</p>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" className="min-h-10 px-2 py-2 text-xs" onClick={handleAdd} disabled={soldOut}>
            {added ? <Check size={14} /> : <ShoppingBag size={14} />}
            {added ? "Added" : "Add"}
          </Button>
          <Button className="min-h-10 px-2 py-2 text-xs" onClick={handleBuyNow} disabled={soldOut}>
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}