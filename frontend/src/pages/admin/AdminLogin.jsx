import { useState } from "react";
import { Navigate } from "react-router-dom";
import logo from "../../assets/ambarani-logo.png";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const { user, adminLogin } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user?.role === "admin") return <Navigate to="/admin" replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await adminLogin(form);
    } catch (err) {
      setError(err.userMessage);
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-maroon px-4">
      <img src={logo} alt="AMBARANI" className="mb-8 h-24 w-auto" />
      <div className="w-full max-w-sm rounded-lg bg-ivory p-8">
        <h1 className="text-center text-2xl font-semibold text-maroon">Admin Login</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <FormField label="Email" id="email" name="email" type="email" autoComplete="username" required value={form.email} onChange={handleChange} />
          <FormField label="Password" id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
          <Button type="submit" disabled={submitting} className="w-full py-3">
            {submitting ? "Checking..." : "Log In"}
          </Button>
        </form>
      </div>
    </div>
  );
}