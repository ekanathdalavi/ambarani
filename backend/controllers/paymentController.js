import ApiError from "../utils/ApiError.js";
import { handleWebhook } from "../services/paymentService.js";

// The body arrives as raw bytes, which the signature check needs
export const webhook = async (req, res) => {
  if (!Buffer.isBuffer(req.body)) throw new ApiError(400, "Invalid payload");
  await handleWebhook(req.body, req.get("x-razorpay-signature"), req.get("x-razorpay-event-id"));
  res.json({ received: true });
};