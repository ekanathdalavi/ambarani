export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const discountPercent = (mrp, price) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;