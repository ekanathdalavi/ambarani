import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import Loader from "../../components/Loader";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import Pager from "../../components/admin/Pager";
import * as admin from "../../services/adminService";
import { formatPrice } from "../../utils/format";
import { optimizedImage } from "../../utils/media";
import { PAYMENT_TONES, formatDateTime, paymentSummary } from "../../utils/orders";

const STATUS_OPTIONS = [
  ["", "All orders"],
  ["confirmed", "New (confirmed)"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
  ["pending", "Awaiting payment"],
];

const field =
  "rounded-lg border border-maroon/30 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold";

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const attention = params.get("attention") === "true";
  const search = params.get("search") || "";
  const page = Math.max(1, parseInt(params.get("page"), 10) || 1);

  const [input, setInput] = useState(search);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, String(value)) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  // Search after typing pauses
  useEffect(() => {
    if (input.trim() === search) return undefined;
    const t = setTimeout(() => update({ search: input.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    admin
      .listOrders({ status, attention, search, page, limit: 20 })
      .then((d) => {
        if (!ignore) {
          setData(d);
          setError("");
        }
      })
      .catch((err) => !ignore && setError(err.userMessage))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [status, attention, search, page]);

  return (
    <div>
      <h1 className="text-3xl font-semibold text-maroon">Orders</h1>

      <div className="mt-5 flex flex-wrap gap-3">
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search order no., name, phone, email..."
          aria-label="Search orders"
          className={`${field} min-w-[240px] flex-1`}
        />
        <select value={status} onChange={(e) => update({ status: e.target.value })} className={field} aria-label="Filter by status">
          {STATUS_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => update({ attention: attention ? "" : "true" })}
          aria-pressed={attention}
          className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-sm ${
            attention ? "border-red-700 bg-red-700 text-white" : "border-maroon/30 text-maroon"
          }`}
        >
          <AlertTriangle size={16} /> Needs attention
        </button>
      </div>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading && !data ? (
        <Loader />
      ) : (
        <ul className={`mt-5 space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data?.orders.map((o) => {
            const pay = paymentSummary({ orderStatus: o.orderStatus, paymentStatus: o.paymentStatus, refund: o.refundStatus ? { status: o.refundStatus } : null });
            return (
              <li key={o.id}>
                <Link
                  to={`/admin/orders/${o.id}`}
                  className="flex gap-3 rounded-lg border border-gold/40 bg-white p-3 transition hover:shadow-md sm:p-4"
                >
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-cream/40">
                    {o.firstImage && <img src={optimizedImage(o.firstImage, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-maroon">{o.orderNumber}</span>
                      <OrderStatusBadge status={o.orderStatus} />
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${PAYMENT_TONES[pay.tone]}`}>{pay.label}</span>
                      {o.needsReview && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2.5 py-0.5 text-[11px] font-medium text-white">
                          <AlertTriangle size={12} /> Needs attention
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm text-charcoal/80">
                      {o.firstName}
                      {o.itemCount > 1 && ` +${o.itemCount - 1} more`}
                    </p>
                    <p className="text-xs text-charcoal/60">
                      {o.customer.name}, {o.customer.phone} · {formatDateTime(o.createdAt)}
                    </p>
                  </div>
                  <p className="shrink-0 text-right font-semibold">{formatPrice(o.total)}</p>
                </Link>
              </li>
            );
          })}
          {data?.orders.length === 0 && (
            <li className="rounded-lg border border-gold/30 bg-white p-10 text-center text-charcoal/60">
              {search || status || attention ? "No orders match these filters." : "No orders yet. They will appear here when customers pay."}
            </li>
          )}
        </ul>
      )}

      <Pager pagination={data?.pagination} onPage={(n) => update({ page: n > 1 ? n : "" })} />
    </div>
  );
}