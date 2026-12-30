import { env } from "./config/env.js";
import app from "./app.js";
import { connectDB, explainDbError } from "./config/db.js";
import { razorpayMode, razorpayReady } from "./config/razorpay.js";
import { startOrderJobs } from "./services/orderJobs.js";

try {
  await connectDB();
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
  console.error("Hint:", explainDbError(err));
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  console.log(`AMBARANI server running on port ${env.PORT} (${env.NODE_ENV})`);
  console.log(`Razorpay: ${razorpayReady ? `${razorpayMode} mode` : "NOT configured"}`);
  if (razorpayReady && !env.RAZORPAY_WEBHOOK_SECRET) {
    console.warn("RAZORPAY_WEBHOOK_SECRET is missing: webhooks will be rejected.");
  }
  startOrderJobs();
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  server.close(() => process.exit(1));
});