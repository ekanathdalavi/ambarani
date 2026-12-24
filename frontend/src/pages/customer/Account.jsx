import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import Container from "../../components/Container";
import FormField from "../../components/FormField";
import SectionHeading from "../../components/SectionHeading";
import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../services/authService";

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      setMessage(await changePassword(form));
      setForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(Object.keys(err.fieldErrors).length ? "" : err.userMessage);
      setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-12">
      <SectionHeading eyebrow="My account" title={`Hello, ${user.name.split(" ")[0]}`} />

      <div className="mx-auto grid max-w-3xl gap-8 md:grid-cols-2">
        <section className="rounded-lg border border-gold/40 bg-white p-6">
          <h2 className="text-xl font-semibold text-maroon">Your details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-charcoal/60">Name</dt><dd>{user.name}</dd></div>
            <div><dt className="text-charcoal/60">Email</dt><dd>{user.email}</dd></div>
            <div><dt className="text-charcoal/60">Mobile</dt><dd>{user.phone || "Not added"}</dd></div>
          </dl>
          <p className="mt-4 text-xs text-charcoal/60">
            Editing your details, addresses and order history are added in the next phases.
          </p>
          <Button variant="outline" onClick={handleLogout} className="mt-6">Log Out</Button>
        </section>

        <section className="rounded-lg border border-gold/40 bg-white p-6">
          <h2 className="text-xl font-semibold text-maroon">Change password</h2>
          <form onSubmit={submit} className="mt-4 space-y-4">
            {message && <p className="rounded bg-green-50 p-3 text-sm text-green-800">{message}</p>}
            {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <FormField label="Current password" id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={handleChange} error={fieldErrors.currentPassword} />
            <FormField label="New password" id="newPassword" name="newPassword" type="password" autoComplete="new-password" required value={form.newPassword} onChange={handleChange} error={fieldErrors.newPassword} />
            <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Update Password"}</Button>
          </form>
        </section>
      </div>
    </Container>
  );
}