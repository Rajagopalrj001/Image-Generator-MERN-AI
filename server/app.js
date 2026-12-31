import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import * as dotenv from "dotenv";
import PostRouter from "./routes/Posts.js";
import GenerateImageRouter from "./routes/GenerateImage.js";
import ChatRouter from "./routes/Chat.js";

dotenv.config();

const app = express();
app.disable("x-powered-by");

// Security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Origin-aware CORS (allows localhost in dev, same-origin / ALLOWED_ORIGINS in prod)
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        allowedOrigins.includes(origin) ||
        (process.env.VERCEL_URL && origin === `https://${process.env.VERCEL_URL}`)
      ) {
        return callback(null, true);
      }
      return callback(null, process.env.NODE_ENV !== "production");
    },
  })
);

// Keep under Vercel's 4.5 MB serverless body limit
app.use(express.json({ limit: "4mb" }));
app.use(express.urlencoded({ extended: true, limit: "4mb" }));

// Lightweight per-IP sliding-window rate limiter
const createRateLimiter = ({ windowMs, max }) => {
  const hits = new Map();
  return (req, res, next) => {
    const ip =
      (req.headers["x-forwarded-for"] || "").toString().split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "unknown";
    const now = Date.now();
    const record = hits.get(ip) || [];
    const recent = record.filter((ts) => now - ts < windowMs);
    if (recent.length >= max) {
      return res.status(429).json({
        success: false,
        status: 429,
        message: "Too many requests. Please wait a moment and try again.",
      });
    }
    recent.push(now);
    hits.set(ip, recent);
    return next();
  };
};

// Connect MongoDB lazily (safe for both local dev & Vercel serverless cold starts)
let dbPromise = null;
export const connectDB = () => {
  if (!process.env.MONGODB_URI) return null;
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbPromise) {
    mongoose.set("strictQuery", true);
    dbPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 })
      .then(() => console.log("MongoDB connected!"))
      .catch((err) => {
        console.warn("MongoDB unavailable (using Cloudinary/fallback):", err.message);
        dbPromise = null;
      });
  }
  return dbPromise;
};

app.use(
  "/api/generateImage",
  createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30 }),
  GenerateImageRouter
);
app.use(
  "/api/post",
  createRateLimiter({ windowMs: 10 * 60 * 1000, max: 120 }),
  PostRouter
);
app.use(
  "/api/chat",
  createRateLimiter({ windowMs: 10 * 60 * 1000, max: 60 }),
  ChatRouter
);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to ZeroKey Studio API",
    status: "ok",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "zerokey-studio" });
});

// Error Handler (must stay after routes)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Something went wrong!";
  return res.status(status).json({
    success: false,
    status,
    message,
  });
});

export default app;
