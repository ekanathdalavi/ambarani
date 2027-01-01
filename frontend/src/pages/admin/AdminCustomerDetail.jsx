import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";
import AddressText from "../../components/AddressText";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import Loader from "../../components/Loader";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";
import { whatsappLinkFor } from "../../utils/constants";
import { formatPrice } from "../../utils/format";
import { formatDate, formatDateTime } from "../../utils/orders";

function Card({ title, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function AdminCustomerDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await admin.getCustomer(id));
      setError("");
    } catch (err) {
      setError(err.userMessage);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error && !data) return <p className="rounded bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!data) return <Loader />;

  const { customer: c, addresses, orders } = data;

  const toggle = async () => {
    setBusy(true);
    try {
      await admin.setCustomerActive(c.id, !c.isActive);
      toast.success(c.isActive ? "Account disabled" : "Account enabled");
      await load();
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <Link to="/admin/customers" className="inline-flex min-h-10 items-center gap-1 text-sm text-maroon">
          <ArrowLeft size={16} /> All customers
        </Link>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex flex-wrap items-center gap-3 text-3xl font-semibold text-maroon">
              {c.name}
              {!c.isActive && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">Disabled</span>}
            </h1>
            <p className="text-sm text-charcoal/60">Joined {formatDate(c.joinedAt)}</p>
          </div>
          <Button variant={c.isActive ? "danger" : "primary"} onClick={() => (c.isActive ? setConfirming(true) : toggle())} disabled={busy}>
            {c.isActive ? "Disable account" : "Enable account"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card title="Orders">
          {orders.length === 0 ? (
            <p className="text-sm text-charcoal/60">No paid orders yet.</p>
          ) : (
            <ul className="divide-y divide-gold/20">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link to={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-medium text-maroon">{o.orderNumber}</p>
                      <p className="text-xs text-charcoal/60">{formatDateTime(o.paidAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={o.orderStatus} />
                      <span className="text-sm font-semibold">{formatPrice(o.total)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Contact">
            <div className="space-y-1 text-sm">
              <p><a href={`mailto:${c.email}`} className="break-all text-maroon underline">{c.email}</a></p>
              {c.phone ? (
                <p>
                  {c.phone}{" "}
                  <a href={whatsappLinkFor(c.phone, "Hello, this is AMBARANI.")} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 text-maroon underline">
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                </p>
              ) : (
                <p className="text-charcoal/60">No phone number saved</p>
              )}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-gold/30 pt-4 text-center">
              <div><dt className="text-xs text-charcoal/60">Orders</dt><dd className="text-2xl font-semibold text-maroon">{c.orders}</dd></div>
              <div><dt className="text-xs text-charcoal/60">Total spent</dt><dd className="text-2xl font-semibold text-maroon">{formatPrice(c.spent)}</dd></div>
            </dl>
          </Card>

          <Card title="Saved addresses">
            {addresses.length === 0 ? (
              <p className="text-sm text-charcoal/60">No saved addresses.</p>
            ) : (
              <ul className="space-y-4">
                {addresses.map((a) => (
                  <li key={a.id}><AddressText address={a} /></li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Disable this account?"
          message={`${c.name} will be logged out and cannot log in again until you enable the account. Their orders and history are kept, and orders already paid are still delivered.`}
          confirmLabel="Disable"
          danger
          busy={busy}
          onConfirm={toggle}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}