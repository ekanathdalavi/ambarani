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
if (env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet()); // secure HTTP headers
app.use(cors({ origin: env.CLIENT_URLS, credentials: true })); // only our frontend may call us
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev")); // request logs
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Basic protection against spam and brute force (stricter limits for login come in Phase 8)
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