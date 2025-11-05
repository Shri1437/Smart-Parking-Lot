import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config/config.js";
import { connectDB } from "./config/database.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";
import logger from "./utils/logger.js";

/**
 * Initialize Express Application
 */
export const createApp = () => {
  const app = express();

  /**
   * Middleware: Security
   */
  app.use(helmet());

  /**
   * Middleware: Rate Limiting
   */
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  /**
   * Middleware: CORS
   */
  app.use(
    cors({
      origin: config.cors.origin,
      credentials: true,
    })
  );

  /**
   * Middleware: Body Parser
   */
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  /**
   * Middleware: Request Logging (development only)
   */
  if (config.server.nodeEnv === "development") {
    app.use((req, res, next) => {
      logger.info(`${req.method} ${req.path}`);
      next();
    });
  }

  /**
   * Routes
   */
  app.use("/api", routes);

  /**
   * 404 Handler
   */
  app.use((req, res) => {
    logger.warn(`Route not found: ${req.method} ${req.path}`);
    return res.status(404).json({
      statusCode: 404,
      message: "Route not found",
      success: false,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * Global Error Handler
   */
  app.use(errorMiddleware);

  return app;
};

/**
 * Start Server
 */
export const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start listening
    const server = app.listen(config.server.port, () => {
      logger.info(`Server running on port ${config.server.port}`);
      logger.info(`Environment: ${config.server.nodeEnv}`);
    });

    /**
     * Graceful shutdown
     */
    process.on("SIGTERM", () => {
      logger.info("SIGTERM received, shutting down gracefully");
      server.close(() => {
        logger.info("Server closed");
        process.exit(0);
      });
    });

    return server;
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

export default createApp;
