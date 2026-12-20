export default function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-10 text-center">
      {eyebrow && (
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-gold-dark">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-semibold text-maroon sm:text-4xl">{title}</h2>
      <div className="mx-auto mt-4 flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-gold" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        <span className="h-px w-12 bg-gold" />
      </div>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-sm text-charcoal/70">{subtitle}</p>
      )}
    </div>
  );
}