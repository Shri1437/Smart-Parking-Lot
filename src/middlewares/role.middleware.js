import { USER_ROLES } from "../constants/index.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";

export const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Authentication required");
      }
      if (!allowedRoles.includes(req.user.role)) {
        throw new ApiError(
          HTTP_STATUS.FORBIDDEN,
          `Access denied. Required roles: ${allowedRoles.join(", ")}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Admin-only middleware
 */
export const adminOnly = roleMiddleware(USER_ROLES.ADMIN);

/**
 * Attendant or Admin middleware
 */
export const attendantOrAdmin = roleMiddleware(
  USER_ROLES.ADMIN,
  USER_ROLES.ATTENDANT
);

export default roleMiddleware;
