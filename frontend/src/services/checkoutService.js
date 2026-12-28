import api from "./api";

export const fetchSummary = async ({ buyNow, couponCode, paymentMethod }) =>
  (
    await api.post("/checkout/summary", {
      buyNow: buyNow || undefined,
      couponCode: couponCode || undefined,
      paymentMethod,
    })
  ).data.data.summary;