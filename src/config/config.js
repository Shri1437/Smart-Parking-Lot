import dotenv from "dotenv";

dotenv.config();

export const config = {
  server: {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || "development",
  },
  database: {
    mongoUri:
      process.env.MONGODB_URI ||
      "mongodb+srv://shrikant:Shrikant%401994@parking-lot.vjev4uu.mongodb.net/?appName=parking-lot",
    dbName: process.env.DB_NAME || "parking-lot-db",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "my_secrete_key",
    expiry: process.env.JWT_EXPIRY || "7d",
  },
  parking: {
    feePerHour: parseFloat(process.env.PARKING_FEE_PER_HOUR) || 5,
    currency: process.env.PARKING_FEE_CURRENCY || "USD",
    maxDurationHours: parseInt(process.env.MAX_PARKING_DURATION_HOURS) || 24,
  },
  logger: {
    level: process.env.LOG_LEVEL || "info",
    file: process.env.LOG_FILE || "logs/app.log",
  },
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",")
      : ["http://localhost:3000"],
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },
};
