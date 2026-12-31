import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, MessageCircle } from "lucide-react";
import AddressText from "../../components/AddressText";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import Modal from "../../components/Modal";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import OrderTimeline from "../../components/OrderTimeline";
import { SelectField } from "../../components/admin/Fields";
import { useToast } from "../../context/ToastContext";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { cancelOrder, fetchOrder } from "../../services/orderService";
import { whatsappLink } from "../../utils/constants";
import { formatPrice } from "../../utils/format";
import { cardImage } from "../../utils/media";
import { PAYMENT_TONES, formatDateTime, paymentSummary } from "../../utils/orders";

const REASONS = [
  "Ordered by mistake",
  "I want to change the design",
  "Found a better price elsewhere",
  "Delivery will take too long",
  "Other",
];

function CancelDialog({ order, onClose, onDone }) {
  const toast = useToast();
  const [reason, setReason] = useState(REASONS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await cancelOrder(order.id, reason);
      toast.success(result.message);
      onDone();
    } catch (err) {
      setError(err.userMessage);
      setBusy(false);
    }
  };

  return (
    <Modal title="Cancel this order?" onClose={onClose}>
      <p className="text-sm leading-relaxed text-charcoal/80">
        Your order will be cancelled and the full amount of <strong>{formatPrice(order.total)}</strong> will be refunded to
        your original payment method. This cannot be undone.
      </p>
      <div className="mt-4">
        <SelectField label="Why are you cancelling? (optional)" id="reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </SelectField>
      </div>
      {error && <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>Keep my order</Button>
        <Button variant="danger" onClick={submit} disabled={busy}>{busy ? "Cancelling..." : "Cancel order"}</Button>
      </div>
    </Modal>
  );
}

export default function OrderDetails() {
  const { id } = useParams();
  const { data: order, error, retry } = useApi(() => fetchOrder(id), `order-${id}`);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : "Order");
  const [cancelling, setCancelling] = useState(false);

  if (error && !order) {
    return (
      <Container className="py-10">
        <ErrorState message={error} onRetry={retry} />
        <div className="text-center"><Button variant="outline" to="/orders">Back to my orders</Button></div>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-12" aria-hidden="true">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-10 w-1/2 animate-pulse rounded bg-cream" />
          <div className="h-56 animate-pulse rounded-lg bg-cream/70" />
          <div className="h-40 animate-pulse rounded-lg bg-cream/70" />
        </div>
      </Container>
    );
  }

  const cancelled = order.orderStatus === "cancelled";
  const pay = paymentSummary(order);
  const s = order.shipment;
  const help = whatsappLink(`Hello AMBARANI, I need help with my order ${order.orderNumber}.`);

  return (
    <Container className="py-8 md:py-12">
      <div className="mx-auto max-w-3xl">
        <Link to="/orders" className="inline-flex min-h-10 items-center gap-1 text-sm text-maroon">
          <ArrowLeft size={16} /> All orders
        </Link>

        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold text-maroon">Order {order.orderNumber}</h1>
            <p className="text-sm text-charcoal/60">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${PAYMENT_TONES[pay.tone]}`}>{pay.label}</span>
          </div>
        </div>

        {cancelled ? (
          <section className="mt-6 rounded-lg border border-red-200 bg-red-50 p-5">
            <h2 className="text-xl font-semibold text-red-800">This order was cancelled</h2>
            {order.cancelledAt && <p className="mt-1 text-sm text-red-800/80">On {formatDateTime(order.cancelledAt)}</p>}
            {order.cancellationReason && <p className="mt-1 text-sm text-red-800/80">Reason: {order.cancellationReason}</p>}
            {order.paymentStatus !== "pending" && order.paymentStatus !== "failed" && (
              <p className="mt-3 text-sm text-charcoal/80">
                {order.paymentStatus === "refunded"
                  ? `Your refund of ${formatPrice(order.refund?.amount ?? order.total)} has been ${order.refund?.status === "processed" ? "sent" : "started"}. It usually reaches your account within a few working days, depending on your bank.`
                  : "We are processing your refund and will email you as soon as it is sent."}
              </p>
            )}
          </section>
        ) : (
          <section className="mt-6 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="mb-4 text-xl font-semibold text-maroon">Order progress</h2>
            <OrderTimeline order={order} />
          </section>
        )}

        {s && (s.courier || s.trackingNumber) && !cancelled && (
          <section className="mt-4 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Tracking</h2>
            <dl className="mt-3 space-y-1 text-sm">
              {s.courier && <div className="flex gap-2"><dt className="text-charcoal/60">Courier:</dt><dd>{s.courier}</dd></div>}
              {s.trackingNumber && <div className="flex gap-2"><dt className="text-charcoal/60">Tracking number:</dt><dd className="font-medium">{s.trackingNumber}</dd></div>}
            </dl>
            {s.trackingUrl && /^https:\/\//i.test(s.trackingUrl) && (
              <a
                href={s.trackingUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-5 text-sm font-medium text-cream transition hover:bg-maroon-light"
              >
                Track your parcel <ExternalLink size={15} />
              </a>
            )}
          </section>
        )}

        <section className="mt-4 rounded-lg border border-gold/40 bg-white p-5">
          <h2 className="text-xl font-semibold text-maroon">Items</h2>
          <ul className="mt-3 divide-y divide-gold/20">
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
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingCharge === 0 ? "Free" : formatPrice(order.shippingCharge)}</dd></div>
            <div className="flex justify-between pt-2 text-lg font-semibold text-maroon"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
          {order.paymentReference && <p className="mt-3 text-xs text-charcoal/60">Payment reference: {order.paymentReference}</p>}
        </section>

        <section className="mt-4 rounded-lg border border-gold/40 bg-white p-5">
          <h2 className="mb-3 text-xl font-semibold text-maroon">Delivering to</h2>
          <AddressText address={order.shippingAddress} />
        </section>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={help}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-5 text-sm font-medium text-maroon transition hover:bg-maroon hover:text-cream"
          >
            <MessageCircle size={16} /> Need help? Message us
          </a>
          {order.canCancel && (
            <Button variant="danger" onClick={() => setCancelling(true)}>Cancel order</Button>
          )}
        </div>
        {!order.canCancel && !cancelled && order.paymentStatus === "paid" && (
          <p className="mt-3 text-xs text-charcoal/60">
            Orders can be cancelled here until we start preparing them. After that, please message us and we will help.
          </p>
        )}
      </div>

      {cancelling && (
        <CancelDialog
          order={order}
          onClose={() => setCancelling(false)}
          onDone={() => {
            setCancelling(false);
            retry();
          }}
        />
      )}
    </Container>
  );
}