/**
 * API Response Wrapper
 * Standardizes all API responses with consistent structure
 */
export class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
    this.timestamp = new Date().toISOString();
  }
}

export const sendSuccess = (
  res,
  statusCode = 200,
  data = null,
  message = "Success"
) => {
  return res
    .status(statusCode)
    .json(new ApiResponse(statusCode, data, message));
};

export const sendError = (
  res,
  statusCode = 500,
  message = "Internal Server Error",
  data = null
) => {
  return res.status(statusCode).json({
    statusCode,
    data,
    message,
    success: false,
    timestamp: new Date().toISOString(),
  });
};
