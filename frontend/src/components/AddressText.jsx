export default function AddressText({ address }) {
  return (
    <div className="min-w-0 text-sm leading-relaxed">
      <p className="font-medium text-maroon">
        {address.fullName}
        {address.isDefault && (
          <span className="ml-2 rounded-full bg-gold/30 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-maroon-dark">
            Default
          </span>
        )}
      </p>
      <p className="text-charcoal/80">
        {address.line1}
        {address.line2 ? `, ${address.line2}` : ""}
      </p>
      <p className="text-charcoal/80">
        {address.city}, {address.state} {address.pincode}
      </p>
      <p className="text-charcoal/60">Phone: +91 {address.phone}</p>
    </div>
  );
}