import useStoreInfo from "../hooks/useStoreInfo";

const STYLES = {
  footer: { wrap: "text-sm text-cream/80", title: "", muted: "text-cream/60", link: "hover:text-gold" },
  card: { wrap: "rounded-lg border border-gold/40 bg-white p-6 text-sm text-charcoal/80", title: "text-xl font-semibold text-maroon", muted: "text-charcoal/60", link: "text-maroon underline" },
  page: { wrap: "mt-10 rounded-lg border border-gold/40 bg-cream/40 p-5 text-sm text-charcoal/80", title: "text-lg font-semibold text-maroon", muted: "text-charcoal/60", link: "text-maroon underline" },
};

export default function StoreAddress({ variant = "page" }) {
  const business = useStoreInfo()?.business;
  if (!business || !(business.legalName || business.addressLine1)) return null;

  const s = STYLES[variant];
  const lines = [
    business.addressLine1,
    business.addressLine2,
    [business.city, [business.state, business.pincode].filter(Boolean).join(" ")].filter(Boolean).join(", "),
  ].filter(Boolean);
  const officer = business.grievanceName || business.grievanceEmail || business.grievancePhone;

  return (
    <div className={s.wrap}>
      {variant !== "footer" && <h2 className={s.title}>Business details</h2>}
      <address className={`not-italic ${variant !== "footer" ? "mt-2" : ""}`}>
        {business.legalName && <p className="font-medium">{business.legalName}</p>}
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {business.gstin && <p className={s.muted}>GSTIN: {business.gstin}</p>}
      </address>

      {officer && variant !== "footer" && (
        <div className="mt-4">
          <p className="font-medium">Grievance officer</p>
          {business.grievanceName && <p>{business.grievanceName}</p>}
          {business.grievanceEmail && (
            <p><a href={`mailto:${business.grievanceEmail}`} className={`break-all ${s.link}`}>{business.grievanceEmail}</a></p>
          )}
          {business.grievancePhone && (
            <p><a href={`tel:${business.grievancePhone.replace(/[^\d+]/g, "")}`} className={s.link}>{business.grievancePhone}</a></p>
          )}
        </div>
      )}
    </div>
  );
}