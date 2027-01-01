export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const discountPercent = (mrp, price) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

const oneDecimal = (x) => String(Math.round(x * 10) / 10);

// Short rupee amounts for chart axes: ₹1.2k, ₹3.4L, ₹1.1Cr
export function formatCompactINR(n) {
  const abs = Math.abs(n);
  if (abs >= 1e7) return `₹${oneDecimal(n / 1e7)}Cr`;
  if (abs >= 1e5) return `₹${oneDecimal(n / 1e5)}L`;
  if (abs >= 1e3) return `₹${oneDecimal(n / 1e3)}k`;
  return `₹${Math.round(n)}`;
}