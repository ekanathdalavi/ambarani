import { useState } from "react";
import Button from "./Button";
import FormField from "./FormField";
import Modal from "./Modal";
import { CheckboxField, SelectField } from "./admin/Fields";
import { INDIAN_STATES } from "../utils/indianStates";

const cleanPhone = (v) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");

function check(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Enter the full name";
  if (!/^[6-9]\d{9}$/.test(cleanPhone(f.phone))) e.phone = "Enter a valid 10-digit mobile number";
  if (f.line1.trim().length < 3) e.line1 = "Enter house number and street";
  if (f.city.trim().length < 2) e.city = "Enter the city";
  if (!INDIAN_STATES.includes(f.state)) e.state = "Choose a state";
  if (!/^[1-9]\d{5}$/.test(f.pincode.trim())) e.pincode = "Enter a valid 6-digit pincode";
  return e;
}

export default function AddressFormModal({ address, isFirst = false, defaultName = "", defaultPhone = "", onSave, onClose }) {
  const [form, setForm] = useState({
    fullName: address?.fullName ?? defaultName,
    phone: address?.phone ?? defaultPhone,
    line1: address?.line1 ?? "",
    line2: address?.line2 ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    pincode: address?.pincode ?? "",
    isDefault: address?.isDefault ?? false,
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
        fullName: form.fullName.trim(),
        phone: cleanPhone(form.phone),
        line1: form.line1.trim(),
        line2: form.line2.trim(),
        city: form.city.trim(),
        state: form.state,
        pincode: form.pincode.trim(),
        isDefault: form.isDefault,
      });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
      setSaving(false);
    }
  };

  return (
    <Modal title={address ? "Edit address" : "Add delivery address"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Full name" id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={onChange} error={errors.fullName} />
        <FormField label="Mobile number" id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={form.phone} onChange={onChange} error={errors.phone} />
        <FormField label="House no., building, street" id="line1" name="line1" autoComplete="address-line1" value={form.line1} onChange={onChange} error={errors.line1} />
        <FormField label="Area, landmark (optional)" id="line2" name="line2" autoComplete="address-line2" value={form.line2} onChange={onChange} error={errors.line2} />
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Pincode" id="pincode" name="pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={form.pincode} onChange={onChange} error={errors.pincode} />
          <FormField label="City" id="city" name="city" autoComplete="address-level2" value={form.city} onChange={onChange} error={errors.city} />
        </div>
        <SelectField label="State" id="state" name="state" autoComplete="address-level1" value={form.state} onChange={onChange} error={errors.state}>
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectField>
        {!isFirst && !address?.isDefault && (
          <CheckboxField label="Make this my default address" checked={form.isDefault} onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))} />
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save address"}</Button>
        </div>
      </form>
    </Modal>
  );
}