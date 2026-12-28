import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AddressBook from "../../components/AddressBook";
import Button from "../../components/Button";
import Container from "../../components/Container";
import FormField from "../../components/FormField";
import SectionHeading from "../../components/SectionHeading";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { updateProfile } from "../../services/accountService";
import { changePassword } from "../../services/authService";

function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      setUser(await updateProfile({ name: form.name.trim(), phone: form.phone.trim() }));
      toast.success("Profile updated");
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">Your details</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Full name" id="pname" autoComplete="name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={fieldErrors.name} />
        <FormField label="Mobile number" id="pphone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} error={fieldErrors.phone} />
        <div>
          <span className="mb-1 block text-sm font-medium text-maroon">Email</span>
          <p className="rounded-lg bg-cream/50 px-4 py-2.5 text-sm text-charcoal/80">{user.email}</p>
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save details"}</Button>
      </form>
    </section>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      toast.success(await changePassword(form));
      setForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">Change password</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Current password" id="currentPassword" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))} error={fieldErrors.currentPassword} />
        <FormField label="New password" id="newPassword" type="password" autoComplete="new-password" required value={form.newPassword} onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))} error={fieldErrors.newPassword} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Update password"}</Button>
      </form>
    </section>
  );
}

export default function Account() {
  useDocumentTitle("My Account");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading eyebrow="My account" title={`Hello, ${user.name.split(" ")[0]}`} />

      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <ProfileForm />
          <PasswordForm />
        </div>
        <div className="space-y-6">
          <AddressBook />
          <p className="rounded-lg bg-cream/50 p-4 text-sm text-charcoal/70">
            Your order history will appear here once you place your first order.
          </p>
          <Button variant="outline" onClick={handleLogout}>Log Out</Button>
        </div>
      </div>
    </Container>
  );
}