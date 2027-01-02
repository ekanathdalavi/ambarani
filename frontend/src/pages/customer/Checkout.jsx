
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MapPin, ShieldCheck, Tag, X } from "lucide-react";
import AddressFormModal from "../../components/AddressFormModal";
import AddressText from "../../components/AddressText";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import Modal from "../../components/Modal";
import SectionHeading from "../../components/SectionHeading";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useAddresses from "../../hooks/useAddresses";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { fetchSummary } from "../../services/checkoutService";
import { createOrder, verifyPayment } from "../../services/orderService";
import { formatPrice } from "../../utils/format";
import { cardImage } from "../../utils/media";
import { loadRazorpay } from "../../utils/razorpay";

const OBJECT_ID = /^[a-f\d]{24}$/i;

// "Buy Now" arrives as navigation state from the product card or product page
function readBuyNow(state) {
  const b = state?.buyNow;
  if (!b || !OBJECT_ID.test(b.productId) || !Number.isInteger(b.quantity) || b.quantity < 1 || b.quantity > 10) {
    return null;
  }
  return { productId: b.productId, quantity: b.quantity };
}

function Card({ number, title, children, action }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-semibold text-maroon">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-maroon text-sm text-cream">{number}</span>
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function CheckoutSkeleton() {
  return (
    <Container className="py-8" aria-hidden="true">
      <div className="mx-auto h-9 w-40 animate-pulse rounded bg-cream" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-lg bg-cream/70" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-lg bg-cream/70" />
      </div>
    </Container>
  );
}

export default function Checkout() {
  useDocumentTitle("Checkout");
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const buyNow = useMemo(() => readBuyNow(location.state), [location.state]);

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [coupon, setCoupon] = useState("");
  const [method, setMethod] = useState("online");
  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const requestRef = useRef(0);

  const { addresses, error: addressError, reload: reloadAddresses, save: saveAddress } = useAddresses();
  const [selectedId, setSelectedId] = useState(null);
  const [picking, setPicking] = useState(false);
  const [form, setForm] = useState(null);

  const selected =
    addresses?.find((a) => a._id === selectedId) ?? addresses?.find((a) => a.isDefault) ?? addresses?.[0] ?? null;

  // Warm up Razorpay's payment window so it opens instantly
  useEffect(() => {
    loadRazorpay().catch(() => {});
  }, []);

  // Every amount comes from the server. This asks it to work the order out again.
  const run = useCallback(
    async (couponCode, paymentMethod) => {
      const id = ++requestRef.current;
      setLoading(true);
      try {
        const data = await fetchSummary({ buyNow, couponCode, paymentMethod });
        if (id !== requestRef.current) return { ok: false, stale: true };
        setSummary(data);
        setCoupon(couponCode || "");
        setMethod(paymentMethod);
        setLoadError("");
        return { ok: true };
      } catch (err) {
        if (id !== requestRef.current) return { ok: false, stale: true };
        return { ok: false, message: err.userMessage || "Something went wrong" };
      } finally {
        if (id === requestRef.current) setLoading(false);
      }
    },
    [buyNow]
  );

  useEffect(() => {
    let ignore = false;
    run("", "online").then((r) => {
      if (!ignore && !r.ok && !r.stale) setLoadError(r.message);
    });
    return () => {
      ignore = true;
    };
  }, [run]);

  const applyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponBusy(true);
    setCouponMsg(null);
    const result = await run(code, method);
    setCouponBusy(false);
    if (result.ok) {
      setCouponInput("");
      setCouponMsg({ type: "success", text: "Coupon applied" });
    } else if (!result.stale) {
      setCouponMsg({ type: "error", text: result.message });
    }
  };

  const removeCoupon = async () => {
    setCouponMsg(null);
    await run("", method);
  };

  const changeMethod = async (next) => {
    if (next === method) return;
    const result = await run(coupon, next);
    if (!result.ok && !result.stale) {
      const retry = await run("", next);
      if (retry.ok) setCouponMsg({ type: "error", text: `Coupon removed: ${result.message}` });
      else toast.error(result.message);
    }
  };

  if (!summary && loading) return <CheckoutSkeleton />;

  if (!summary) {
    return (
      <Container className="py-14 text-center">
        <ErrorState message={loadError || "We could not load your checkout"} onRetry={() => run("", "online")} />
        <Button variant="outline" to={buyNow ? "/shop" : "/cart"}>
          {buyNow ? "Back to shop" : "Back to cart"}
        </Button>
      </Container>
    );
  }

  const codSelected = summary.paymentMethod === "cod";
  const canPay = summary.canCheckout && Boolean(selected) && !codSelected;
  const payLabel = `Pay ${formatPrice(summary.total)}`;
  const firstTime = addresses?.length === 0;

  const startPayment = async () => {
    if (paying || !canPay || loading) return;
    setPaying(true);
    try {
      const Razorpay = await loadRazorpay();
      const { order, checkout } = await createOrder({
        addressId: selected._id,
        buyNow: buyNow || undefined,
        couponCode: coupon || undefined,
        paymentMethod: "online",
      });

      const confirmationPage = `/order-confirmation/${order.id}`;
      let finished = false;

      const rzp = new Razorpay({
        key: checkout.keyId,
        amount: checkout.amount,
        currency: checkout.currency,
        order_id: checkout.razorpayOrderId,
        name: "AMBARANI",
        description: `Order ${order.orderNumber}`,
        prefill: { name: user?.name, email: user?.email, contact: selected.phone },
        notes: { order: order.orderNumber },
        theme: { color: "#5c1004" },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            if (finished) return;
            setPaying(false);
            toast.show("Payment not completed. We are holding your pieces for 20 minutes, so you can try again.");
          },
        },
        handler: async (response) => {
          finished = true;
          try {
            await verifyPayment(order.id, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch {
            // The money may still have gone through. The confirmation page keeps checking, and
            // Razorpay also tells our server directly, so this is never lost.
          }
          navigate(confirmationPage, { replace: true });
        },
      });
      rzp.open();
    } catch (err) {
      setPaying(false);
      toast.error(err.userMessage || err.message);
      if (err.response?.status === 409) run(coupon, method);
    }
  };

  const payButton = (
    <div>
      <Button onClick={startPayment} disabled={!canPay || paying || loading} className="min-h-12 w-full">
        {paying ? "Opening secure payment..." : payLabel}
      </Button>
      {codSelected && (
        <p className="mt-2 text-center text-xs text-red-700">Cash on delivery ordering is coming soon. Please choose online payment.</p>
      )}
      {!selected && addresses && <p className="mt-2 text-center text-xs text-red-700">Add a delivery address to continue</p>}
      {summary.hasUnavailable && (
        <p className="mt-2 text-center text-xs text-red-700">Some pieces are unavailable. Please review your items.</p>
      )}
    </div>
  );

  return (
    <Container className="py-8 pb-40 md:py-12 lg:pb-12">
      <SectionHeading eyebrow="AMBARANI" title="Checkout" />

      {import.meta.env.DEV && (
        <p className="mb-6 rounded border border-dashed border-gold bg-cream/50 p-3 text-center text-xs text-maroon">
          Development: with Razorpay <strong>test keys</strong> no real money moves. In the payment window choose UPI and enter{" "}
          <strong>success@razorpay</strong> (or <strong>failure@razorpay</strong> to test a failure).
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card
            number="1"
            title="Delivery address"
            action={
              selected && (
                <div className="flex gap-4 text-sm">
                  <button type="button" onClick={() => setForm(selected)} className="min-h-10 text-maroon underline">Edit</button>
                  {addresses.length > 1 && (
                    <button type="button" onClick={() => setPicking(true)} className="min-h-10 text-maroon underline">Change</button>
                  )}
                </div>
              )
            }
          >
            {addressError ? (
              <ErrorState message={addressError} onRetry={reloadAddresses} />
            ) : !addresses ? (
              <div className="h-20 animate-pulse rounded bg-cream/70" />
            ) : selected ? (
              <div className="flex gap-3">
                <MapPin className="mt-0.5 shrink-0 text-gold-dark" size={20} />
                <AddressText address={selected} />
              </div>
            ) : (
              <div className="text-center">
                <p className="text-sm text-charcoal/70">Where should we deliver your order?</p>
                <Button className="mt-4" onClick={() => setForm("new")}>Add delivery address</Button>
              </div>
            )}
            {selected && addresses.length < 10 && (
              <button type="button" onClick={() => setForm("new")} className="mt-3 min-h-10 text-sm text-maroon underline">
                + Add a new address
              </button>
            )}
          </Card>

          <Card number="2" title={summary.source === "buyNow" ? "Item" : `Items (${summary.itemCount})`}>
            {summary.source === "buyNow" && (
              <p className="mb-3 text-xs text-charcoal/60">Buying this piece directly. Your cart is untouched.</p>
            )}
            {summary.hasUnavailable && (
              <p className="mb-3 rounded bg-amber-50 p-3 text-sm text-amber-800">
                Some pieces are no longer available.{" "}
                <Link to={summary.source === "buyNow" ? "/shop" : "/cart"} className="underline">
                  {summary.source === "buyNow" ? "Browse other pieces" : "Review your cart"}
                </Link>
              </p>
            )}
            <ul className="divide-y divide-gold/20">
              {summary.items.map((l) => (
                <li key={l.productId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-cream/40">
                    {l.image && (
                      <img src={cardImage(l.image, 160)} alt="" width="160" height="213" loading="lazy" className={`h-full w-full object-cover ${l.available ? "" : "grayscale"}`} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${l.slug}`} className="line-clamp-2 text-base font-semibold leading-snug text-maroon">{l.name}</Link>
                    <p className="mt-1 text-xs text-charcoal/60">Qty {l.quantity} × {formatPrice(l.price)}</p>
                    {l.issue && <p className={`mt-1 text-xs ${l.available ? "text-amber-700" : "text-red-700"}`}>{l.issue}</p>}
                  </div>
                  {l.available && <p className="text-sm font-semibold">{formatPrice(l.lineTotal)}</p>}
                </li>
              ))}
            </ul>
          </Card>

          <Card number="3" title="Coupon">
            {summary.coupon ? (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                <span className="flex items-center gap-2">
                  <Tag size={16} /> <strong>{summary.coupon.code}</strong> applied, you save {formatPrice(summary.coupon.discount)}
                </span>
                <button type="button" onClick={removeCoupon} aria-label="Remove coupon" className="flex h-10 w-10 items-center justify-center">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <form onSubmit={applyCoupon} className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  maxLength={30}
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-label="Coupon code"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-maroon/30 px-4 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <Button type="submit" variant="outline" disabled={couponBusy || !couponInput.trim()} className="min-h-11">
                  {couponBusy ? "Checking..." : "Apply"}
                </Button>
              </form>
            )}
            {couponMsg && (
              <p className={`mt-2 text-sm ${couponMsg.type === "error" ? "text-red-700" : "text-green-700"}`}>{couponMsg.text}</p>
            )}
          </Card>

          <Card number="4" title="Payment">
            <div role="radiogroup" aria-label="Payment method" className="space-y-3">
              {summary.paymentMethods.map((m) => (
                <label
                  key={m.id}
                  className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                    summary.paymentMethod === m.id ? "border-maroon bg-cream/40" : "border-gold/40"
                  }`}
                >
                  <input type="radio" name="payment" checked={summary.paymentMethod === m.id} onChange={() => changeMethod(m.id)} className="mt-1 h-4 w-4 accent-maroon" />
                  <span>
                    <span className="block text-sm font-medium text-maroon">{m.label}</span>
                    <span className="block text-xs text-charcoal/60">{m.description}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-charcoal/60">
              <ShieldCheck size={16} className="text-green-700" /> Payments are processed securely by Razorpay. We never see or store your card details.
            </p>

            {/* Added Terms and Policy links */}
            <p className="mt-2 text-xs text-charcoal/60">
              By paying you agree to our{" "}
              <Link to="/terms" className="underline">Terms and Conditions</Link> and{" "}
              <Link to="/return-policy" className="underline">Return and Refund Policy</Link>.
            </p>
          </Card>
        </div>

        <aside className={`h-fit rounded-lg border border-gold/40 bg-white p-5 transition-opacity lg:sticky lg:top-32 ${loading ? "opacity-60" : ""}`}>
          <h2 className="text-xl font-semibold text-maroon">Order summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(summary.subtotal)}</dd>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>Coupon ({summary.coupon.code})</dt>
                <dd>− {formatPrice(summary.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd className={summary.shippingCharge === 0 ? "font-medium text-green-700" : ""}>
                {summary.shippingCharge === 0 ? "Free" : formatPrice(summary.shippingCharge)}
              </dd>
            </div>
            {summary.codFee > 0 && (
              <div className="flex justify-between">
                <dt>Cash on delivery fee</dt>
                <dd>{formatPrice(summary.codFee)}</dd>
              </div>
            )}
            {summary.savings > 0 && (
              <div className="flex justify-between text-xs text-charcoal/60">
                <dt>Savings on MRP</dt>
                <dd>{formatPrice(summary.savings)}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex justify-between border-t border-gold/30 pt-4 text-lg font-semibold text-maroon">
            <span>Total</span>
            <span>{formatPrice(summary.total)}</span>
          </div>
          <p className="mt-1 text-xs text-charcoal/60">Inclusive of all taxes.</p>
          <div className="mt-5 hidden lg:block">{payButton}</div>
        </aside>
      </div>

      {/* On phones the total and the pay button stay on screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-ivory/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="shrink-0">
            <p className="text-xs text-charcoal/60">Total</p>
            <p className="text-xl font-semibold text-maroon">{formatPrice(summary.total)}</p>
          </div>
          <div className="flex-1">{payButton}</div>
        </div>
      </div>

      {picking && addresses && (
        <Modal title="Choose delivery address" onClose={() => setPicking(false)}>
          <ul className="space-y-3">
            {addresses.map((a) => (
              <li key={a._id}>
                <label className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${a._id === selected?._id ? "border-maroon bg-cream/40" : "border-gold/40"}`}>
                  <input
                    type="radio"
                    name="address"
                    checked={a._id === selected?._id}
                    onChange={() => {
                      setSelectedId(a._id);
                      setPicking(false);
                    }}
                    className="mt-1 h-4 w-4 accent-maroon"
                  />
                  <AddressText address={a} />
                </label>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {form && (
        <AddressFormModal
          address={form === "new" ? null : form}
          isFirst={form === "new" && firstTime}
          defaultName={user?.name}
          defaultPhone={user?.phone}
          onSave={async (payload) => {
            const saved = await saveAddress(form === "new" ? null : form._id, payload);
            setSelectedId(saved._id);
            setForm(null);
          }}
          onClose={() => setForm(null)}
        />
      )}
    </Container>
  );
}
