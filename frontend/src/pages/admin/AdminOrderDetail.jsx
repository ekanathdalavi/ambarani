import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Copy, MessageCircle } from "lucide-react";
import AddressText from "../../components/AddressText";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import { SelectField, TextAreaField } from "../../components/admin/Fields";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";
import { whatsappLinkFor } from "../../utils/constants";
import { formatPrice } from "../../utils/format";
import { optimizedImage } from "../../utils/media";
import { PAYMENT_TONES, STATUS_LABELS, formatDateTime, paymentSummary } from "../../utils/orders";

const COURIERS = ["India Post", "DTDC", "Delhivery", "Blue Dart", "XpressBees", "Ecom Express", "Professional Couriers", "Shree Maruti"];

function Card({ title, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ReasonDialog({ title, message, confirmLabel, danger, onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm(reason.trim());
    } catch (err) {
      setError(err.userMessage || "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm leading-relaxed text-charcoal/80">{message}</p>
      <div className="mt-4">
        <TextAreaField label="Reason (optional, saved with the order)" id="reason" rows={3} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      {error && <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>Go back</Button>
        <Button variant={danger ? "danger" : "primary"} onClick={submit} disabled={busy}>{busy ? "Please wait..." : confirmLabel}</Button>
      </div>
    </Modal>
  );
}

function StatusForm({ order, onDone }) {
  const toast = useToast();
  const options = order.allowedNext;
  const [form, setForm] = useState({ status: options[0] || "", courier: "", trackingNumber: "", trackingUrl: "", note: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  if (options.length === 0) return null;
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const shipping = form.status === "shipped";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});
    if (shipping && !form.courier.trim()) {
      setErrors({ courier: "Enter the courier name" });
      return;
    }
    setSaving(true);
    try {
      const payload = { status: form.status, note: form.note.trim() };
      if (shipping) {
        payload.courier = form.courier.trim();
        payload.trackingNumber = form.trackingNumber.trim();
        payload.trackingUrl = form.trackingUrl.trim();
      }
      await admin.updateOrderStatus(order.id, payload);
      toast.success(`Order marked as ${STATUS_LABELS[form.status].toLowerCase()}`);
      onDone();
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Update status">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <SelectField label="Move this order to" id="status" name="status" value={form.status} onChange={onChange}>
          {options.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </SelectField>

        {shipping && (
          <div className="space-y-4 rounded-lg bg-cream/40 p-4">
            <div>
              <FormField label="Courier" id="courier" name="courier" list="couriers" placeholder="Choose or type a courier" value={form.courier} onChange={onChange} error={errors.courier} />
              <datalist id="couriers">{COURIERS.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <FormField label="Tracking number (optional)" id="trackingNumber" name="trackingNumber" value={form.trackingNumber} onChange={onChange} error={errors.trackingNumber} />
            <FormField label="Tracking link (optional)" id="trackingUrl" name="trackingUrl" type="url" placeholder="https://..." value={form.trackingUrl} onChange={onChange} error={errors.trackingUrl} />
            <p className="text-xs text-charcoal/60">The customer receives an email with these details.</p>
          </div>
        )}

        <FormField label="Note for the customer (optional)" id="note" name="note" maxLength={200} value={form.note} onChange={onChange} error={errors.note} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Update status"}</Button>
      </form>
    </Card>
  );
}

function TrackingForm({ order, onDone }) {
  const toast = useToast();
  const s = order.shipment || {};
  const [form, setForm] = useState({ courier: s.courier || "", trackingNumber: s.trackingNumber || "", trackingUrl: s.trackingUrl || "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});
    setSaving(true);
    try {
      await admin.updateOrderShipment(order.id, form);
      toast.success("Tracking details saved");
      onDone();
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Tracking details">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Courier" id="t-courier" name="courier" value={form.courier} onChange={onChange} error={errors.courier} />
        <FormField label="Tracking number" id="t-number" name="trackingNumber" value={form.trackingNumber} onChange={onChange} error={errors.trackingNumber} />
        <FormField label="Tracking link" id="t-url" name="trackingUrl" type="url" placeholder="https://..." value={form.trackingUrl} onChange={onChange} error={errors.trackingUrl} />
        <Button type="submit" variant="outline" disabled={saving}>{saving ? "Saving..." : "Save tracking"}</Button>
      </form>
    </Card>
  );
}

export default function AdminOrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null); // "cancel" | "refund"

  const load = useCallback(async () => {
    try {
      setOrder(await admin.getOrder(id));
      setError("");
    } catch (err) {
      setError(err.userMessage);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error && !order) return <p className="rounded bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!order) return <Loader />;

  const pay = paymentSummary(order);
  const c = order.customer;
  const canEditTracking = ["shipped", "out_for_delivery"].includes(order.orderStatus);
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const doCancel = async (reason) => {
    const result = await admin.cancelOrderAdmin(order.id, reason);
    toast.success(result.message);
    setDialog(null);
    await load();
  };
  const doRefund = async (reason) => {
    const result = await admin.refundOrderAdmin(order.id, reason);
    toast.success(result.message);
    setDialog(null);
    await load();
  };

  return (
    <div className="pb-10">
      <Link to="/admin/orders" className="inline-flex min-h-10 items-center gap-1 text-sm text-maroon">
        <ArrowLeft size={16} /> All orders
      </Link>

      <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-maroon">{order.orderNumber}</h1>
          <p className="text-sm text-charcoal/60">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.orderStatus} />
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${PAYMENT_TONES[pay.tone]}`}>{pay.label}</span>
        </div>
      </div>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {(order.needsReview || order.refundDetail?.status === "failed") && (
        <div className="mt-5 rounded-lg border border-red-300 bg-red-50 p-4">
          <p className="flex items-center gap-2 font-semibold text-red-800">
            <AlertTriangle size={18} /> This order needs your attention
          </p>
          <p className="mt-1 text-sm text-red-800/90">{order.reviewNote || "A refund for this order failed."}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {order.canRefund && order.orderStatus === "cancelled" && (
              <Button variant="danger" onClick={() => setDialog("refund")}>Retry refund</Button>
            )}
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await admin.resolveOrder(order.id);
                  toast.success("Marked as handled");
                  load();
                } catch (err) {
                  toast.error(err.userMessage);
                }
              }}
            >
              Mark as handled
            </Button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card title="Items">
            <ul className="divide-y divide-gold/20">
              {order.items.map((i) => (
                <li key={i.productId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-cream/40">
                    {i.image && <img src={optimizedImage(i.image, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-semibold leading-snug text-maroon">{i.name}</p>
                    <p className="mt-1 text-xs text-charcoal/60">Qty {i.quantity} × {formatPrice(i.price)}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-gold/30 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-green-700"><dt>Coupon ({order.couponCode})</dt><dd>− {formatPrice(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingCharge === 0 ? "Free" : formatPrice(order.shippingCharge)}</dd></div>
              <div className="flex justify-between pt-2 text-lg font-semibold text-maroon"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </Card>

          <Card title="History">
            <ol className="space-y-3 text-sm">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-36 shrink-0 text-xs text-charcoal/60">{formatDateTime(h.changedAt)}</span>
                  <span><strong className="text-maroon">{STATUS_LABELS[h.status] ?? h.status}</strong>{h.note ? `: ${h.note}` : ""}</span>
                </li>
              ))}
            </ol>
            {order.cancellationReason && (
              <p className="mt-4 text-sm text-charcoal/70">
                Cancelled by {order.cancelledBy || "unknown"}: {order.cancellationReason}
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <StatusForm key={order.orderStatus} order={order} onDone={load} />
          {canEditTracking && <TrackingForm key={`${order.orderStatus}-t`} order={order} onDone={load} />}

          <Card title="Customer">
            {c ? (
              <div className="space-y-1 text-sm">
                <p className="font-medium text-maroon">{c.name}</p>
                <p><a href={`mailto:${c.email}`} className="break-all text-maroon underline">{c.email}</a></p>
                {order.shippingAddress.phone && (
                  <p>
                    {order.shippingAddress.phone}{" "}
                    <a
                      href={whatsappLinkFor(order.shippingAddress.phone, `Hello, this is AMBARANI about your order ${order.orderNumber}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-2 inline-flex items-center gap-1 text-maroon underline"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-charcoal/60">This customer account no longer exists.</p>
            )}
          </Card>

          <Card title="Delivery address">
            <AddressText address={order.shippingAddress} />
          </Card>

          <Card title="Payment">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-charcoal/60">Method</dt><dd>Online (Razorpay)</dd></div>
              <div className="flex justify-between gap-3">
                <dt className="text-charcoal/60">Payment ID</dt>
                <dd className="flex min-w-0 items-center gap-1 break-all text-right">
                  {order.paymentReference || "-"}
                  {order.paymentReference && (
                    <button type="button" aria-label="Copy payment ID" onClick={() => copy(order.paymentReference)} className="shrink-0 text-maroon"><Copy size={14} /></button>
                  )}
                </dd>
              </div>
              {order.paidAt && <div className="flex justify-between gap-3"><dt className="text-charcoal/60">Paid</dt><dd>{formatDateTime(order.paidAt)}</dd></div>}
              {order.refundDetail && (
                <div className="flex justify-between gap-3"><dt className="text-charcoal/60">Refund</dt><dd className="text-right">{formatPrice(order.refundDetail.amount ?? order.total)}, {order.refundDetail.status}</dd></div>
              )}
            </dl>
          </Card>

          {(order.canAdminCancel || (order.canRefund && order.orderStatus !== "cancelled")) && (
            <Card title="Cancel or refund">
              <div className="flex flex-wrap gap-3">
                {order.canAdminCancel && <Button variant="danger" onClick={() => setDialog("cancel")}>Cancel and refund</Button>}
                {order.canRefund && order.orderStatus !== "cancelled" && (
                  <Button variant="outline" onClick={() => setDialog("refund")}>Issue refund only</Button>
                )}
              </div>
              <p className="mt-3 text-xs text-charcoal/60">
                Cancelling puts the pieces back on sale and refunds the full amount. "Issue refund only" (for returns) refunds without changing stock, so restock the piece yourself in Products if it came back.
              </p>
            </Card>
          )}
        </div>
      </div>

      {dialog === "cancel" && (
        <ReasonDialog
          title="Cancel this order?"
          message={`Order ${order.orderNumber} will be cancelled, the pieces go back on sale, and ${formatPrice(order.total)} is refunded to the customer. The customer is emailed.`}
          confirmLabel="Cancel and refund"
          danger
          onConfirm={doCancel}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "refund" && (
        <ReasonDialog
          title="Refund this order?"
          message={`${formatPrice(order.total)} will be refunded in full to the customer's original payment method. You cannot refund the same order twice.`}
          confirmLabel="Issue refund"
          danger
          onConfirm={doRefund}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}