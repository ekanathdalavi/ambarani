import { useState } from "react";
import Button from "../Button";
import Container from "../Container";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // Phase 6+: this will call POST /api/newsletter
    setDone(true);
    setEmail("");
  };

  return (
    <section className="bg-maroon py-16 text-cream">
      <Container className="text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Newsletter</p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Be the First to Know</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-cream/80">
          New collections and special offers, straight to your inbox.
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
              className="flex-1 rounded-full bg-cream px-5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-gold"
            />
            <Button type="submit" variant="gold">Subscribe</Button>
          </form>
        )}
      </Container>
    </section>
  );
}