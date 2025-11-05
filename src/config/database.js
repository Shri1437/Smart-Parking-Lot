import mongoose from "mongoose";
import { config } from "./config.js";
import logger from "../utils/logger.js";

let db = null;

export const connectDB = async () => {
  try {
    if (db) {
      logger.info("Database already connected");
      return db;
    }

    const connection = await mongoose.connect(config.database.mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });

    db = connection;
    logger.info("MongoDB connected successfully");
    return connection;
  } catch (error) {
    logger.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    if (db) {
      await mongoose.disconnect();
      db = null;
      logger.info("MongoDB disconnected");
    }
  } catch (error) {
    logger.error("MongoDB disconnection failed:", error);
    throw error;
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database not connected");
  }
  return db;
};
