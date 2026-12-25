import { useState } from "react";
import Button from "../Button";
import Container from "../Container";
import { subscribeNewsletter } from "../../services/shopService";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await subscribeNewsletter(email);
      setDone(true);
      setEmail("");
    } catch (err) {
      setError(err.fieldErrors?.email || err.userMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-maroon py-12 text-cream md:py-16">
      <Container className="text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Newsletter</p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Be the First to Know</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-cream/80">
          New collections and special offers, straight to your inbox. You can unsubscribe at any time.
        </p>

        {done ? (
          <p className="mt-6 text-gold">Thank you for subscribing!</p>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              autoComplete="email"
              className="min-h-11 flex-1 rounded-full bg-cream px-5 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-gold"
            />
            <Button type="submit" variant="gold" disabled={submitting} className="min-h-11">
              {submitting ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
        )}
        {error && <p className="mt-3 text-sm text-red-200">{error}</p>}
      </Container>
    </section>
  );
}