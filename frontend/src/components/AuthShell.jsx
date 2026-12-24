import Container from "./Container";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-md rounded-lg border border-gold/40 bg-white p-8 shadow-sm">
        <h1 className="text-center text-3xl font-semibold text-maroon">{title}</h1>
        {subtitle && <p className="mt-2 text-center text-sm text-charcoal/70">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-charcoal/70">{footer}</div>}
      </div>
    </Container>
  );
}