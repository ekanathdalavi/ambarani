import { env } from "./config/env.js";
import app from "./app.js";
import { connectDB, explainDbError } from "./config/db.js";

try {
  await connectDB();
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
  console.error("Hint:", explainDbError(err));
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  console.log(`AMBARANI server running on port ${env.PORT} (${env.NODE_ENV})`);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  server.close(() => process.exit(1));
});