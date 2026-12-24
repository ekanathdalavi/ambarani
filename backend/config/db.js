import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB() {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from backend/.env");
  }
  mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

// Friendly hints. We never print the connection string itself.
export function explainDbError(err) {
  const m = String(err.message);
  if (/bad auth|Authentication failed/i.test(m))
    return "Wrong database username or password in MONGODB_URI.";
  if (/querySrv|ENOTFOUND|ECONNREFUSED/i.test(m))
    return "Network/DNS problem. Check the cluster address, or try a mobile hotspot or DNS 8.8.8.8.";
  if (/timed out|Server selection/i.test(m))
    return "Atlas is blocking the connection. Add your current IP under Network Access.";
  return "Check MONGODB_URI in backend/.env.";
}