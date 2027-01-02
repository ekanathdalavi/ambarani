import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import { CheckboxField, SelectField } from "../../components/admin/Fields";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";
import { formatPrice } from "../../utils/format";

const TZ = "Asia/Kolkata";
const shortDate = (v) => new Date(v).toLocaleDateString("en-IN", { timeZone: TZ, dateStyle: "medium" });
const inputDate = (v) => (v ? new Date(v).toLocaleDateString("en-CA", { timeZone: TZ }) : "");

function describe(c) {
  const main =
    c.type === "percent"
      ? `${c.value}% off${c.maxDiscount ? `, up to ${formatPrice(c.maxDiscount)}` : ""}`
      : `${formatPrice(c.value)} off`;
  return c.minPurchase > 0 ? `${main} on orders of ${formatPrice(c.minPurchase)} or more` : main;
}

function stateOf(c) {
  if (!c.isActive) return "disabled";
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return "expired";
  if (c.usageLimit && c.usedCount >= c.usageLimit) return "used_up";
  return "live";
}

const STATES = {
  live: ["Live", "bg-green-100 text-green-800"],
  disabled: ["Disabled", "bg-gray-200 text-gray-700"],
  expired: ["Expired", "bg-red-100 text-red-800"],
  used_up: ["Fully used", "bg-amber-100 text-amber-800"],
};

function check(f) {
  const e = {};
  const value = Number(f.value);
  if (!/^[A-Z0-9_-]{3,30}$/.test(f.code.trim().toUpperCase())) e.code = "Use 3 to 30 letters, numbers, - or _";
  if (!(value >= 1)) e.value = "Enter a value of at least 1";
  else if (f.type === "percent" && value > 100) e.value = "A percentage cannot be more than 100";
  if (f.minPurchase !== "" && !(Number(f.minPurchase) >= 0)) e.minPurchase = "Enter 0 or more";
  if (f.type === "percent" && f.maxDiscount !== "" && !(Number(f.maxDiscount) >= 1)) e.maxDiscount = "Enter at least 1, or leave empty";
  if (f.usageLimit !== "" && !(Number.isInteger(Number(f.usageLimit)) && Number(f.usageLimit) >= 1)) e.usageLimit = "Enter a whole number of 1 or more, or leave empty";
  const per = Number(f.perUserLimit);
  if (!(Number.isInteger(per) && per >= 1 && per <= 100)) e.perUserLimit = "Enter a whole number from 1 to 100";
  return e;
}

function CouponForm({ coupon, onSave, onClose }) {
  const editing = Boolean(coupon);
  const [form, setForm] = useState({
    code: coupon?.code ?? "",
    type: coupon?.type ?? "percent",
    value: coupon?.value ?? "",
    minPurchase: coupon?.minPurchase ? String(coupon.minPurchase) : "",
    maxDiscount: coupon?.maxDiscount ? String(coupon.maxDiscount) : "",
    expiresAt: inputDate(coupon?.expiresAt),
    usageLimit: coupon?.usageLimit ? String(coupon.usageLimit) : "",
    perUserLimit: String(coupon?.perUserLimit ?? 1),
    isActive: coupon?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const local = check(form);
    setErrors(local);
    if (Object.keys(local).length) return;

    setSaving(true);
    try {
      await onSave({
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        minPurchase: form.minPurchase === "" ? 0 : Number(form.minPurchase),
        maxDiscount: form.type === "percent" && form.maxDiscount !== "" ? Number(form.maxDiscount) : null,
        // Valid until the end of that day, Indian time
        expiresAt: form.expiresAt ? `${form.expiresAt}T23:59:59+05:30` : null,
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        perUserLimit: Number(form.perUserLimit),
        isActive: form.isActive,
      });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
      setSaving(false);
    }
  };

  return (
    <Modal title={editing ? `Edit ${coupon.code}` : "New coupon"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField
          label="Coupon code"
          id="code"
          name="code"
          placeholder="e.g. WELCOME10"
          autoCapitalize="characters"
          disabled={editing}
          value={form.code}
          onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
          error={errors.code}
        />
        {editing && <p className="-mt-2 text-xs text-charcoal/60">The code cannot be changed. Create a new coupon instead.</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Discount type" id="type" name="type" value={form.type} onChange={onChange} error={errors.type}>
            <option value="percent">Percentage off</option>
            <option value="fixed">Fixed amount off</option>
          </SelectField>
          <FormField label={form.type === "percent" ? "Percentage (%)" : "Amount (₹)"} id="value" name="value" type="number" min="1" step="1" value={form.value} onChange={onChange} error={errors.value} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Minimum order (₹, optional)" id="minPurchase" name="minPurchase" type="number" min="0" step="1" value={form.minPurchase} onChange={onChange} error={errors.minPurchase} />
          {form.type === "percent" && (
            <FormField label="Maximum discount (₹, optional)" id="maxDiscount" name="maxDiscount" type="number" min="1" step="1" value={form.maxDiscount} onChange={onChange} error={errors.maxDiscount} />
          )}
        </div>

        <FormField label="Valid until (optional)" id="expiresAt" name="expiresAt" type="date" value={form.expiresAt} onChange={onChange} error={errors.expiresAt} />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Total uses allowed (optional)" id="usageLimit" name="usageLimit" type="number" min="1" step="1" placeholder="No limit" value={form.usageLimit} onChange={onChange} error={errors.usageLimit} />
          <FormField label="Uses per customer" id="perUserLimit" name="perUserLimit" type="number" min="1" max="100" step="1" value={form.perUserLimit} onChange={onChange} error={errors.perUserLimit} />
        </div>

        <CheckboxField label="Active" hint="Disabled coupons cannot be used at checkout" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save coupon"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null, "new" or a coupon
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setCoupons(await admin.listCoupons());
      setError("");
    } catch (err) {
      setError(err.userMessage);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (payload) => {
    if (editing && editing !== "new") await admin.updateCoupon(editing._id, payload);
    else await admin.createCoupon(payload);
    setEditing(null);
    toast.success("Coupon saved");
    await load();
  };

  const toggle = async (c) => {
    try {
      await admin.updateCoupon(c._id, { isActive: !c.isActive });
      await load();
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await admin.removeCoupon(toDelete._id);
      toast.success("Coupon deleted");
      await load();
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">Coupons</h1>
        <Button onClick={() => setEditing("new")}><Plus size={16} /> New Coupon</Button>
      </div>
      <p className="mt-2 text-sm text-charcoal/70">Customers enter these codes at checkout. The discount is always worked out by the server.</p>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!coupons && !error ? (
        <Loader />
      ) : coupons?.length === 0 ? (
        <p className="py-16 text-center text-charcoal/70">No coupons yet. Create one for your next offer.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {coupons?.map((c) => {
            const [label, cls] = STATES[stateOf(c)];
            return (
              <li key={c._id} className="rounded-lg border border-gold/40 bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-cream px-3 py-1 font-mono text-base font-semibold tracking-wide text-maroon">{c.code}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cls}`}>{label}</span>
                </div>
                <p className="mt-2 text-sm">{describe(c)}</p>
                <p className="mt-1 text-xs text-charcoal/60">
                  Used {c.usedCount}{c.usageLimit ? ` of ${c.usageLimit}` : ""} times · {c.perUserLimit} per customer
                  {c.expiresAt ? ` · valid until ${shortDate(c.expiresAt)}` : " · no expiry date"}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <button type="button" onClick={() => setEditing(c)} className="min-h-10 text-maroon underline">Edit</button>
                  <button type="button" onClick={() => toggle(c)} className="min-h-10 text-maroon underline">{c.isActive ? "Disable" : "Enable"}</button>
                  <button type="button" onClick={() => setToDelete(c)} className="min-h-10 text-red-700 underline">Delete</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <CouponForm coupon={editing === "new" ? null : editing} onSave={save} onClose={() => setEditing(null)} />}

      {toDelete && (
        <ConfirmDialog
          title="Delete this coupon?"
          message={
            toDelete.usedCount > 0
              ? `"${toDelete.code}" has been used ${toDelete.usedCount} time(s), so it cannot be deleted. Disable it instead.`
              : `"${toDelete.code}" will be deleted for good.`
          }
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}