import { useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from;
  const backTo = from ? `${from.pathname}${from.search || ""}` : "/";
  // ...
  if (user) return <Navigate to={backTo} state={from?.state} replace />;
  
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    if (form.password !== form.confirm) {
      setFieldErrors({ confirm: "Passwords do not match" });
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
    } catch (err) {
      setError(Object.keys(err.fieldErrors).length ? "" : err.userMessage);
      setFieldErrors(err.fieldErrors);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Join AMBARANI for a faster checkout"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-medium text-maroon underline">Log in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Full name" id="name" name="name" autoComplete="name" required value={form.name} onChange={handleChange} error={fieldErrors.name} />
        <FormField label="Email" id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} error={fieldErrors.email} />
        <FormField label="Mobile number (optional)" id="phone" name="phone" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={form.phone} onChange={handleChange} error={fieldErrors.phone} />
        <FormField label="Password" id="password" name="password" type="password" autoComplete="new-password" required value={form.password} onChange={handleChange} error={fieldErrors.password} />
        <p className="-mt-2 text-xs text-charcoal/60">At least 8 characters, with a letter and a number.</p>
        <FormField label="Confirm password" id="confirm" name="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={handleChange} error={fieldErrors.confirm} />
        <Button type="submit" disabled={submitting} className="w-full py-3">
          {submitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthShell>
  );
}