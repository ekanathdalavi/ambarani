import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import AddressText from "../../components/AddressText";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { fetchOrder } from "../../services/orderService";
import { formatPrice } from "../../utils/format";
import { cardImage } from "../../utils/media";

const POLL_MS = 3000;
const MAX_POLLS = 30; // about 90 seconds

function Banner({ icon: Icon, tone, title, children }) {
  const tones = { success: "text-green-700", wait: "text-gold-dark", fail: "text-red-700" };
  return (
    <div className="text-center">
      <Icon size={56} className={`mx-auto ${tones[tone]}`} />
      <h1 className="mt-4 text-3xl font-semibold text-maroon md:text-4xl">{title}</h1>
      <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/80">{children}</div>
    </div>
  );
}

export default function OrderConfirmation() {
  useDocumentTitle("Order");
  const { id } = useParams();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [gaveUp, setGaveUp] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const polls = useRef(0);

  useEffect(() => {
    let stop = false;
    let timer;
    polls.current = 0;

    const tick = async () => {
      try {
        const next = await fetchOrder(id);
        if (stop) return;
        setOrder(next);
        setError("");
        if (next.paymentStatus !== "pending") {
          if (next.paymentStatus === "paid") refreshCart(); // the server has emptied the cart
          return;
        }
        if (next.orderStatus === "cancelled") return;
        polls.current += 1;
        if (polls.current >= MAX_POLLS) {
          setGaveUp(true);
          return;
        }
        timer = setTimeout(tick, POLL_MS);
      } catch (err) {
        if (!stop) setError(err.userMessage || "Could not load your order");
      }
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [id, refreshCart, attempt]);

  if (error && !order) {
    return (
      <Container className="py-10">
        <ErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-16" aria-hidden="true">
        <div className="mx-auto h-40 max-w-lg animate-pulse rounded-lg bg-cream/70" />
      </Container>
    );
  }

  const confirmed = order.paymentStatus === "paid" && order.orderStatus !== "cancelled";
  const refunded = order.paymentStatus === "refunded";
  const paidButCancelled = order.paymentStatus === "paid" && order.orderStatus === "cancelled";
  const failed = order.paymentStatus === "failed" || (order.orderStatus === "cancelled" && !refunded && !paidButCancelled);
  const waiting = !confirmed && !refunded && !paidButCancelled && !failed;
  const firstName = user?.name?.split(" ")[0];

  return (
    <Container className="py-10 md:py-14">
      <div className="mx-auto max-w-2xl">
        {confirmed && (
          <Banner icon={CheckCircle2} tone="success" title={`Thank you${firstName ? `, ${firstName}` : ""}!`}>
            <p>Your order is confirmed and your payment has been received.</p>
            <p className="mt-1">We have sent the details to {user?.email}. We will email you again when it ships.</p>
          </Banner>
        )}

        {waiting && (
          <Banner icon={Clock} tone="wait" title={gaveUp ? "Still confirming your payment" : "Confirming your payment..."}>
            {gaveUp ? (
              <>
                <p>Your bank is taking longer than usual. <strong>Please do not pay again.</strong></p>
                <p className="mt-1">As soon as the payment is confirmed we will email you. Quote order <strong>{order.orderNumber}</strong> if you contact us.</p>
                <Button variant="outline" className="mt-4" onClick={() => { setGaveUp(false); setAttempt((n) => n + 1); }}>
                  Check again
                </Button>
              </>
            ) : (
              <p>Please keep this page open for a moment.</p>
            )}
          </Banner>
        )}

        {refunded && (
          <Banner icon={XCircle} tone="fail" title="We could not fulfil this order">
            <p>Your payment arrived after the piece had sold out, so we have refunded it in full. The refund usually reaches your account within a few working days.</p>
          </Banner>
        )}

        {paidButCancelled && (
          <Banner icon={XCircle} tone="fail" title="We need to look into this order">
            <p>We received your payment but could not complete the order. We will refund you and email you shortly. Quote order <strong>{order.orderNumber}</strong> if you contact us.</p>
          </Banner>
        )}

        {failed && (
          <Banner icon={XCircle} tone="fail" title="Payment not completed">
            <p>No order was placed. If money was deducted from your account, it is returned automatically by your bank, usually within a few working days.</p>
            <Button to="/cart" className="mt-4">Back to cart</Button>
          </Banner>
        )}

        <section className="mt-8 rounded-lg border border-gold/40 bg-white p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold text-maroon">Order {order.orderNumber}</h2>
            <p className="text-xs text-charcoal/60">
              {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>

          <ul className="mt-4 divide-y divide-gold/20">
            {order.items.map((i) => (
              <li key={i.productId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-cream/40">
                  {i.image && <img src={cardImage(i.image, 160)} alt="" width="160" height="213" loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${i.slug}`} className="line-clamp-2 text-base font-semibold leading-snug text-maroon">{i.name}</Link>
                  <p className="mt-1 text-xs text-charcoal/60">Qty {i.quantity} × {formatPrice(i.price)}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-gold/30 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-700"><dt>Coupon ({order.couponCode})</dt><dd>− {formatPrice(order.discount)}</dd></div>
            )}
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>{order.shippingCharge === 0 ? "Free" : formatPrice(order.shippingCharge)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-lg font-semibold text-maroon">
              <dt>Total</dt><dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>

          {order.paymentReference && (
            <p className="mt-3 text-xs text-charcoal/60">Payment reference: {order.paymentReference}</p>
          )}
        </section>

        <section className="mt-4 rounded-lg border border-gold/40 bg-white p-5">
          <h2 className="mb-3 text-xl font-semibold text-maroon">Delivering to</h2>
          <AddressText address={order.shippingAddress} />
        </section>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Button to={`/orders/${order.id}`}>View Order</Button>
          <Button variant="outline" to="/shop">Continue Shopping</Button>
        </div>
      </div>
    </Container>
  );
}