import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { forgotPassword } from "../../services/authService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      setMessage(await forgotPassword(email));
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="We'll email you a link to set a new password"
      footer={<Link to="/login" className="font-medium text-maroon underline">Back to log in</Link>}
    >
      {message ? (
        <p className="rounded bg-green-50 p-3 text-sm text-green-800">{message}</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <FormField label="Email" id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" disabled={submitting} className="w-full py-3">
            {submitting ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}