import Razorpay from "razorpay";
import { env } from "./env.js";

export const razorpayReady = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
export const razorpayMode = env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") ? "live" : "test";

if (razorpayReady && env.NODE_ENV === "production" && razorpayMode === "test") {
  console.warn("WARNING: production is running with Razorpay TEST keys. Real customers cannot pay.");
}

export const razorpay = razorpayReady
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
  : null;