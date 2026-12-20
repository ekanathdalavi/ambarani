import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Heart, ShoppingBag } from "lucide-react";
import Button from "./Button";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { discountPercent, formatPrice } from "../utils/format";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const off = discountPercent(product.mrp, product.price);
  const soldOut = product.stock <= 0;
  const wished = isWishlisted(product.id);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () =>
    navigate("/checkout", { state: { buyNow: { productId: product.id, quantity: 1 } } });

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-gold/30 bg-white transition hover:shadow-lg hover:shadow-maroon/10">
      <div className="relative aspect-[3/4] overflow-hidden bg-cream/40">
        <Link to={`/product/${product.slug}`} className="block h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {off > 0 && (
            <span className="rounded-full bg-maroon px-2.5 py-0.5 text-[11px] font-medium text-cream">
              {off}% OFF
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-medium text-maroon-dark">
              NEW
            </span>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-maroon shadow transition hover:scale-110"
        >
          <Heart size={18} className={wished ? "fill-current" : ""} />
        </button>

        {soldOut && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-medium tracking-widest text-maroon">
            OUT OF STOCK
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-lg font-semibold leading-snug text-maroon">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-base font-semibold">{formatPrice(product.price)}</span>
          {off > 0 && (
            <span className="text-xs text-charcoal/50 line-through">{formatPrice(product.mrp)}</span>
          )}
        </div>

        <p className={`mt-1 text-xs ${soldOut ? "text-red-700" : "text-green-700"}`}>
          {soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="px-2 py-2 text-xs"
            onClick={handleAdd}
            disabled={soldOut}
          >
            {added ? <Check size={14} /> : <ShoppingBag size={14} />}
            {added ? "Added" : "Add to Cart"}
          </Button>
          <Button className="px-2 py-2 text-xs" onClick={handleBuyNow} disabled={soldOut}>
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}