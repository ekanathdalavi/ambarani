import { env } from "./config/env.js";
import app from "./app.js";

const server = app.listen(env.PORT, () => {
  console.log(`AMBARANI server running on port ${env.PORT} (${env.NODE_ENV})`);
});

// If something unexpected fails, log it and shut down cleanly
process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  server.close(() => process.exit(1));
});