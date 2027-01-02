import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

// Behind a hosting proxy, trust its forwarded address (needed for rate limits in production)
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
} else {
  app.set("trust proxy", "loopback");
}

app.use(helmet()); // secure HTTP headers
app.use(cors({ origin: env.CLIENT_URLS, credentials: true })); // only our frontend may call us
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev")); // request logs

// Razorpay signs the exact bytes it sends, so this one route keeps the body unparsed
app.use("/api/payments/webhook", express.raw({ type: "application/json", limit: "1mb" }));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Many phones on one mobile network share an address, so this is generous on purpose
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 1000,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests, please try again later." },
  })
);

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;