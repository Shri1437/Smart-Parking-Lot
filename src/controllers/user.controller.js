import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/index.js";
import UserService from "../services/user.service.js";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import logger from "../utils/logger.js";

export class UserController {
  static register = asyncHandler(async (req, res) => {
    const { fullName, email, phone, password, role } = req.body;

    const user = await UserService.createUser({
      fullName,
      email,
      phone,
      password,
      role: role || "user",
    });

    return sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      user,
      "User registered successfully"
    );
  });

  /**
   * Login user
   * POST /api/users/login
   */
  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await UserService.getUserByEmail(email);

    if (!user || !user.isActive) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, "Invalid credentials");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, "Invalid credentials");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiry }
    );

    // Update last login
    await user.updateLastLogin();

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      {
        token,
        user: user.toJSON(),
      },
      "Login successful"
    );
  });

  /**
   * Get current user profile
   * GET /api/users/profile
   */
  static getProfile = asyncHandler(async (req, res) => {
    const user = await UserService.getUserById(req.userId);

    return sendSuccess(res, HTTP_STATUS.OK, user, "Profile retrieved");
  });

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  static updateProfile = asyncHandler(async (req, res) => {
    const { fullName, phone, dateOfBirth, gender, address } = req.body;

    const user = await UserService.updateUser(req.userId, {
      fullName,
      phone,
      dateOfBirth,
      gender,
      address,
    });

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      user,
      "Profile updated successfully"
    );
  });

  /**
   * Change password
   * POST /api/users/change-password
   */
  static changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await UserService.changePassword(
      req.userId,
      currentPassword,
      newPassword
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      user,
      "Password changed successfully"
    );
  });

  /**
   * Get user by ID (admin only)
   * GET /api/users/:userId
   */
  static getUserById = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const user = await UserService.getUserById(userId);

    return sendSuccess(res, HTTP_STATUS.OK, user);
  });

  /**
   * Get all users (admin only)
   * GET /api/users
   */
  static getAllUsers = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role;
    const isActive = req.query.isActive
      ? req.query.isActive === "true"
      : undefined;

    const result = await UserService.getAllUsers({
      page,
      limit,
      role,
      isActive,
    });

    return sendSuccess(res, HTTP_STATUS.OK, result);
  });

  /**
   * Deactivate user (admin only)
   * DELETE /api/users/:userId
   */
  static deleteUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const user = await UserService.deleteUser(userId);

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      user,
      "User deactivated successfully"
    );
  });
}

export default UserController;
