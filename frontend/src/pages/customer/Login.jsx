import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from;
  const backTo = from ? `${from.pathname}${from.search || ""}` : "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={backTo} state={from?.state} replace />;
  
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
    } catch (err) {
      setError(err.userMessage);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Log in to your AMBARANI account"
      footer={
        <>
          New to AMBARANI?{" "}
          <Link to="/register" state={location.state} className="font-medium text-maroon underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Email" id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} />
        <FormField label="Password" id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
        <div className="text-right text-sm">
          <Link to="/forgot-password" className="text-maroon underline">Forgot password?</Link>
        </div>
        <Button type="submit" disabled={submitting} className="w-full py-3">
          {submitting ? "Logging in..." : "Log In"}
        </Button>
      </form>
    </AuthShell>
  );
}