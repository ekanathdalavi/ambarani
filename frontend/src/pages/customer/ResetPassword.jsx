import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { resetPassword } from "../../services/authService";

export default function ResetPassword() {
  const { token } = useParams();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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
      setMessage(await resetPassword(token, form.password));
    } catch (err) {
      setError(Object.keys(err.fieldErrors).length ? "" : err.userMessage);
      setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Set New Password">
      {message ? (
        <div className="space-y-4 text-center">
          <p className="rounded bg-green-50 p-3 text-sm text-green-800">{message}</p>
          <Button to="/login">Go to Log In</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <FormField label="New password" id="password" name="password" type="password" autoComplete="new-password" required value={form.password} onChange={handleChange} error={fieldErrors.password} />
          <FormField label="Confirm new password" id="confirm" name="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={handleChange} error={fieldErrors.confirm} />
          <Button type="submit" disabled={submitting} className="w-full py-3">
            {submitting ? "Saving..." : "Save New Password"}
          </Button>
          <p className="text-center text-sm">
            <Link to="/forgot-password" className="text-maroon underline">Need a new link?</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}