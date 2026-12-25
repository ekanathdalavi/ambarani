import cloudinary, { cloudinaryReady } from "../config/cloudinary.js";
import { env } from "../config/env.js";

if (!cloudinaryReady) {
  console.log("Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to backend/.env");
  process.exit(1);
}

try {
  const res = await cloudinary.api.ping();
  console.log(`Cloudinary connection: ${res.status} (cloud: ${env.CLOUDINARY_CLOUD_NAME})`);
} catch (err) {
  console.error("Failed:", err.error?.message || err.message);
  process.exitCode = 1;
}