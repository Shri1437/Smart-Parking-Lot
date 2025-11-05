import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const token =
      req.headers.authorization?.replace("Bearer ", "") ||
      req.cookies?.accessToken;

    if (!token) {
      throw new ApiError(
        HTTP_STATUS.UNAUTHORIZED,
        "No authentication token provided"
      );
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);

    req.user = decoded;
    req.userId = decoded.id;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid token"));
    }
    if (error instanceof jwt.TokenExpiredError) {
      return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, "Token expired"));
    }
    next(error);
  }
};

export default authMiddleware;
