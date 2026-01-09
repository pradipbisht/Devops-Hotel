import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

// Load environment variables
dotenv.config();

// Import database connection
import { connectDB } from "./shared/db.js";
import createLogger from "./shared/logger.js";

// Import middleware
import { errorHandler } from "./shared/middleware/errorHandler.js";
import { verifyAuth } from "./shared/middleware/Auth.middleware.js";
import { metricsMiddleware, getMetrics } from "./shared/metrics.js";

// Import routes
import guestRoutes from "./modules/guest/routes/guest.route.js";
import roomRoutes from "./modules/room/routes/room.routes.js";
import bookingRoutes from "./modules/booking/routes/booking.route.js";
import authRoutes from "./modules/auth/routes/auth.route.js";
import paymentRoutes from "./modules/payment/routes/payment.route.js";
import notificationRoutes from "./modules/notification/routes/notification.route.js";

const app = express();
const logger = createLogger("APP");

// ==================
// MIDDLEWARE SETUP
// ==================

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3001",
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Cookie parser
app.use(cookieParser());

// HTTP request logging
app.use(morgan("combined"));
// Prometheus metrics
app.use(metricsMiddleware);

// Metrics endpoint
app.get("/metrics", getMetrics);

// ==================
// HEALTH CHECK
// ==================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});

// ==================
// API ROUTES
// ==================

// Public routes (no auth required)
app.use("/api/v1/guests", guestRoutes);
app.use("/api/v1/rooms", roomRoutes);
// Auth routes (public)
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// Protected routes
app.use("/api/v1/bookings", verifyAuth, bookingRoutes);

// ==================
// 404 Handler
// ==================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    path: req.originalUrl,
  });
});

// ==================
// ERROR HANDLER (Must be last)
// ==================

app.use(errorHandler);

// ==================
// DATABASE CONNECTION & SERVER START
// ==================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info("Database connected successfully");

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`API Base URL: http://localhost:${PORT}/api/v1`);
    });
  } catch (error) {
    logger.error("Failed to start server", { error: error.message });
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.error("Unhandled Rejection", { error: err.message });
  process.exit(1);
});

// Start the server
startServer();

export default app;
