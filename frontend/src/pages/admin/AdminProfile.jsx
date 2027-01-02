import { useState } from "react";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { changeAdminEmail, changeAdminPassword } from "../../services/adminService";
import { updateProfile } from "../../services/accountService";

function Section({ title, hint, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">{title}</h2>
      {hint && <p className="mt-1 text-sm text-charcoal/70">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function useForm(initial, run) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});
    setBusy(true);
    try {
      await run(values, () => setValues(initial));
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage || err.message);
    } finally {
      setBusy(false);
    }
  };
  return { values, errors, error, busy, set, submit };
}

const Message = ({ text }) => (text ? <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{text}</p> : null);

export default function AdminProfile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const nameForm = useForm({ name: user.name }, async (v) => {
    setUser(await updateProfile({ name: v.name.trim() }));
    toast.success("Name updated");
  });

  const emailForm = useForm({ email: "", currentPassword: "" }, async (v, reset) => {
    setUser(await changeAdminEmail(v));
    toast.success("Email updated. Use it next time you log in.");
    reset();
  });

  const passwordForm = useForm({ currentPassword: "", newPassword: "", confirm: "" }, async (v, reset) => {
    if (v.newPassword !== v.confirm) {
      const err = new Error("The new passwords do not match");
      err.userMessage = err.message;
      throw err;
    }
    toast.success(await changeAdminPassword({ currentPassword: v.currentPassword, newPassword: v.newPassword }));
    reset();
  });

  return (
    <div className="max-w-2xl space-y-6 pb-8">
      <h1 className="text-3xl font-semibold text-maroon">Admin profile</h1>

      <Section title="Your name">
        <form onSubmit={nameForm.submit} className="space-y-4">
          <Message text={nameForm.error} />
          <FormField label="Name" id="name" value={nameForm.values.name} onChange={nameForm.set("name")} error={nameForm.errors.name} />
          <Button type="submit" disabled={nameForm.busy}>{nameForm.busy ? "Saving..." : "Save name"}</Button>
        </form>
      </Section>

      <Section
        title="Login email"
        hint={`You log in with ${user.email}. Use a private address that you never publish on the website or social media, so strangers cannot use it to lock you out.`}
      >
        <form onSubmit={emailForm.submit} className="space-y-4">
          <Message text={emailForm.error} />
          <FormField label="New email address" id="email" type="email" autoComplete="username" value={emailForm.values.email} onChange={emailForm.set("email")} error={emailForm.errors.email} />
          <FormField label="Current password" id="emailPassword" type="password" autoComplete="current-password" value={emailForm.values.currentPassword} onChange={emailForm.set("currentPassword")} error={emailForm.errors.currentPassword} />
          <Button type="submit" disabled={emailForm.busy}>{emailForm.busy ? "Saving..." : "Change email"}</Button>
        </form>
      </Section>

      <Section title="Password" hint="Use at least 12 characters with upper and lower case letters, a number and a symbol. Changing it logs you out on other devices.">
        <form onSubmit={passwordForm.submit} className="space-y-4">
          <Message text={passwordForm.error} />
          <FormField label="Current password" id="currentPassword" type="password" autoComplete="current-password" value={passwordForm.values.currentPassword} onChange={passwordForm.set("currentPassword")} error={passwordForm.errors.currentPassword} />
          <FormField label="New password" id="newPassword" type="password" autoComplete="new-password" value={passwordForm.values.newPassword} onChange={passwordForm.set("newPassword")} error={passwordForm.errors.newPassword} />
          <FormField label="Confirm new password" id="confirm" type="password" autoComplete="new-password" value={passwordForm.values.confirm} onChange={passwordForm.set("confirm")} />
          <Button type="submit" disabled={passwordForm.busy}>{passwordForm.busy ? "Saving..." : "Change password"}</Button>
        </form>
      </Section>
    </div>
  );
}