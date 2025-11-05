import { sendError } from "../utils/response.js";
import { ApiError } from "../utils/apiError.js";
import logger from "../utils/logger.js";

export const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || [];

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // Handle Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern)[0];
    message = `${field} already exists`;
  }

  // Handle Mongoose cast error
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  }

  // Log error
  logger.error(`[${statusCode}] ${message}`, {
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Send error response
  return sendError(res, statusCode, message, errors);
};

export default errorMiddleware;
