import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import QuantityStepper from "../../components/QuantityStepper";
import SectionHeading from "../../components/SectionHeading";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatPrice } from "../../utils/format";
import { cardImage } from "../../utils/media";

function CartSkeleton() {
  return (
    <Container className="py-8" aria-hidden="true">
      <div className="mx-auto h-9 w-48 animate-pulse rounded bg-cream" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg bg-cream/70" />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-lg bg-cream/70" />
      </div>
    </Container>
  );
}

function CartLine({ line, busy, onQuantity, onRemove }) {
  const link = `/product/${line.slug}`;
  return (
    <li className={`flex gap-3 rounded-lg border border-gold/30 bg-white p-3 transition-opacity sm:gap-4 sm:p-4 ${busy ? "opacity-60" : ""}`}>
      <Link to={link} className="block w-24 shrink-0 sm:w-28">
        <div className="aspect-[3/4] overflow-hidden rounded bg-cream/40">
          {line.image && (
            <img
              src={cardImage(line.image, 240)}
              alt={line.name}
              width="240"
              height="320"
              loading="lazy"
              className={`h-full w-full object-cover ${line.available ? "" : "grayscale"}`}
            />
          )}
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <Link to={link} className="line-clamp-2 text-lg font-semibold leading-snug text-maroon">
          {line.name}
        </Link>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{formatPrice(line.price)}</span>
          {line.mrp > line.price && (
            <span className="text-xs text-charcoal/50 line-through">{formatPrice(line.mrp)}</span>
          )}
        </div>

        {line.issue && (
          <p className={`mt-1 text-xs ${line.available ? "text-amber-700" : "font-medium text-red-700"}`}>
            {line.issue}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
          {line.available ? (
            <QuantityStepper
              value={line.quantity}
              max={line.maxQuantity}
              disabled={busy}
              label={` of ${line.name}`}
              onChange={onQuantity}
            />
          ) : (
            <span />
          )}
          <div className="ml-auto text-right">
            {line.available && <p className="font-semibold">{formatPrice(line.lineTotal)}</p>}
            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              className="inline-flex min-h-11 items-center gap-1 text-xs text-red-700 disabled:opacity-40"
            >
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Cart() {
  useDocumentTitle("Shopping Cart");
  const { user } = useAuth();
  const { items, itemsKey, ready, cart, cartLoading, cartError, refreshCart, setQuantity, removeItem } = useCart();
  const toast = useToast();
  const [pending, setPending] = useState(null);

  // Loads fresh prices and stock when the page opens, and when a guest's cart changes
  useEffect(() => {
    if (ready) refreshCart(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, refreshCart, itemsKey]);

  const act = async (productId, action) => {
    setPending(productId);
    try {
      await action();
    } catch (err) {
      toast.error(err.userMessage || err.message);
    } finally {
      setPending(null);
    }
  };

  if (!ready || (!cart && cartLoading)) return <CartSkeleton />;

  if (cartError && !cart) {
    return (
      <Container className="py-10">
        <ErrorState message={cartError} onRetry={() => refreshCart(items)} />
      </Container>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Container className="py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-gold" />
        <h1 className="mt-4 text-3xl font-semibold text-maroon">Your cart is empty</h1>
        <p className="mt-2 text-sm text-charcoal/70">Discover temple, pearl and antique jewellery made for you.</p>
        <Button to="/shop" className="mt-6">Start Shopping</Button>
      </Container>
    );
  }

  const canCheckout = cart.itemCount > 0 && !cart.hasUnavailable;

  const checkoutButton = canCheckout ? (
    user ? (
      <Button to="/checkout" className="min-h-12 w-full">Proceed to Checkout</Button>
    ) : (
      <Button to="/login" state={{ from: { pathname: "/checkout" } }} className="min-h-12 w-full">
        Log in to Checkout
      </Button>
    )
  ) : (
    <Button disabled className="min-h-12 w-full">Proceed to Checkout</Button>
  );

  return (
    <Container className="py-8 pb-32 md:py-12 lg:pb-12">
      <SectionHeading eyebrow="AMBARANI" title="Shopping Cart" />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          {cart.hasUnavailable && (
            <p className="mb-4 rounded bg-amber-50 p-3 text-sm text-amber-800">
              Some pieces are no longer available. Remove them to continue to checkout.
            </p>
          )}
          <ul className="space-y-3">
            {cart.items.map((line) => (
              <CartLine
                key={line.productId}
                line={line}
                busy={pending === line.productId}
                onQuantity={(q) => act(line.productId, () => setQuantity(line.productId, q))}
                onRemove={() => act(line.productId, () => removeItem(line.productId))}
              />
            ))}
          </ul>
          <Link to="/shop" className="mt-5 inline-block text-sm text-maroon underline">Continue shopping</Link>
        </div>

        <aside className="h-fit rounded-lg border border-gold/40 bg-white p-5 lg:sticky lg:top-32">
          <h2 className="text-xl font-semibold text-maroon">Order summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})</dt>
              <dd className="font-medium">{formatPrice(cart.subtotal)}</dd>
            </div>
            {cart.savings > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>You save</dt>
                <dd>{formatPrice(cart.savings)}</dd>
              </div>
            )}
            <div className="flex justify-between text-charcoal/70">
              <dt>Delivery</dt>
              <dd>Calculated at checkout</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-gold/30 pt-4 text-lg font-semibold text-maroon">
            <span>Total</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <div className="mt-5 hidden lg:block">{checkoutButton}</div>
          {!user && canCheckout && (
            <p className="mt-3 hidden text-center text-xs text-charcoal/60 lg:block">
              Your cart is saved and will be waiting after you log in.
            </p>
          )}
        </aside>
      </div>

      {/* On phones the total and the button stay on screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-ivory/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="shrink-0">
            <p className="text-xs text-charcoal/60">Total</p>
            <p className="text-xl font-semibold text-maroon">{formatPrice(cart.subtotal)}</p>
          </div>
          <div className="flex-1">{checkoutButton}</div>
        </div>
      </div>
    </Container>
  );
}