import { useEffect, useState } from "react";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import { SelectField } from "../../components/admin/Fields";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";
import { formatPrice } from "../../utils/format";
import { INDIAN_STATES } from "../../utils/indianStates";

function Section({ title, hint, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">{title}</h2>
      {hint && <p className="mt-1 text-sm text-charcoal/70">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function deliveryFor(amount, charge, freeAbove) {
  if (freeAbove !== "" && amount >= Number(freeAbove)) return 0;
  return Number(charge) || 0;
}

export default function AdminSettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    admin
      .getSettings()
      .then((s) =>
        setForm({
          shippingCharge: String(s.shippingCharge ?? 0),
          freeShippingThreshold: s.freeShippingThreshold === null ? "" : String(s.freeShippingThreshold),
          ...s.business,
        })
      )
      .catch((err) => setError(err.userMessage));
  }, []);

  if (!form) return error ? <p className="rounded bg-red-50 p-4 text-sm text-red-700">{error}</p> : <Loader />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const fieldError = (name) => errors[`business.${name}`] || errors[name];

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});
    setSaving(true);
    try {
      const business = Object.fromEntries(
        ["legalName", "addressLine1", "addressLine2", "city", "state", "pincode", "gstin", "grievanceName", "grievanceEmail", "grievancePhone"].map(
          (k) => [k, String(form[k] ?? "").trim()]
        )
      );
      await admin.saveSettings({
        shippingCharge: Number(form.shippingCharge) || 0,
        freeShippingThreshold: form.freeShippingThreshold === "" ? null : Number(form.freeShippingThreshold),
        business,
      });
      toast.success("Settings saved");
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "Please fix the highlighted fields." : err.userMessage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  const example = (amount) => {
    const fee = deliveryFor(amount, form.shippingCharge, form.freeShippingThreshold);
    return `${formatPrice(amount)}: ${fee === 0 ? "free delivery" : `${formatPrice(fee)} delivery`}`;
  };

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6 pb-8" noValidate>
      <div>
        <h1 className="text-3xl font-semibold text-maroon">Settings</h1>
        <p className="mt-1 text-sm text-charcoal/70">Changes apply to customers straight away.</p>
      </div>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Section title="Delivery">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Delivery charge (₹)" id="shippingCharge" name="shippingCharge" type="number" min="0" max="5000" step="1" value={form.shippingCharge} onChange={onChange} error={fieldError("shippingCharge")} />
          <FormField label="Free delivery above (₹, optional)" id="freeShippingThreshold" name="freeShippingThreshold" type="number" min="0" step="1" placeholder="Leave empty for none" value={form.freeShippingThreshold} onChange={onChange} error={fieldError("freeShippingThreshold")} />
        </div>
        <p className="rounded bg-cream/50 p-3 text-xs text-charcoal/70">
          Examples (after any coupon): {example(800)} · {example(1500)} · {example(3000)}
        </p>
        <label className="flex items-start gap-3 text-sm opacity-60">
          <input type="checkbox" disabled className="mt-0.5 h-4 w-4" />
          <span>
            <span className="font-medium text-maroon">Cash on delivery</span>
            <span className="block text-xs">Coming soon. It needs its own order flow, so it cannot be switched on yet.</span>
          </span>
        </label>
      </Section>

      <Section title="Business details" hint="Shown in the footer, on the Contact page and on policy pages. Indian rules expect an online shop to display these.">
        <FormField label="Business name" id="legalName" name="legalName" placeholder="As registered, for example AMBARANI" value={form.legalName} onChange={onChange} error={fieldError("legalName")} />
        <FormField label="Address line 1" id="addressLine1" name="addressLine1" autoComplete="address-line1" value={form.addressLine1} onChange={onChange} error={fieldError("addressLine1")} />
        <FormField label="Address line 2 (optional)" id="addressLine2" name="addressLine2" autoComplete="address-line2" value={form.addressLine2} onChange={onChange} error={fieldError("addressLine2")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City" id="city" name="city" value={form.city} onChange={onChange} error={fieldError("city")} />
          <FormField label="Pincode" id="pincode" name="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={onChange} error={fieldError("pincode")} />
        </div>
        <SelectField label="State" id="state" name="state" value={form.state} onChange={onChange} error={fieldError("state")}>
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectField>
        <FormField label="GSTIN (optional)" id="gstin" name="gstin" maxLength={15} placeholder="15 characters, if you are registered" value={form.gstin} onChange={(e) => setForm((f) => ({ ...f, gstin: e.target.value.toUpperCase() }))} error={fieldError("gstin")} />
      </Section>

      <Section title="Grievance officer" hint="The person customers can write to with complaints. Online sellers in India are expected to name one.">
        <FormField label="Name" id="grievanceName" name="grievanceName" value={form.grievanceName} onChange={onChange} error={fieldError("grievanceName")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Email" id="grievanceEmail" name="grievanceEmail" type="email" value={form.grievanceEmail} onChange={onChange} error={fieldError("grievanceEmail")} />
          <FormField label="Phone" id="grievancePhone" name="grievancePhone" type="tel" value={form.grievancePhone} onChange={onChange} error={fieldError("grievancePhone")} />
        </div>
      </Section>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="min-h-12 px-8">{saving ? "Saving..." : "Save settings"}</Button>
      </div>
    </form>
  );
}