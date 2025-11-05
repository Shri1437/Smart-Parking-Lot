import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";
import logger from "../utils/logger.js";

export class UserService {
  static async createUser(userData) {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email: userData.email }, { phone: userData.phone }],
      });

      if (existingUser) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          "User with this email or phone already exists"
        );
      }

      const user = new User(userData);
      await user.save();

      logger.info(`User created: ${user.email}`);
      return user.toJSON();
    } catch (error) {
      logger.error(`Error creating user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get user by ID
   *
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - User object
   */
  static async getUserById(userId) {
    try {
      const user = await User.findById(userId).populate("vehicles");

      if (!user) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
      }

      return user.toJSON();
    } catch (error) {
      logger.error(`Error fetching user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get user by email
   *
   * @param {string} email - User email
   * @returns {Promise<Object|null>} - User object or null
   */
  static async getUserByEmail(email) {
    try {
      return await User.findByEmail(email);
    } catch (error) {
      logger.error(`Error fetching user by email: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update user
   *
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} - Updated user
   */
  static async updateUser(userId, updateData) {
    try {
      // Don't allow updating password or role directly
      delete updateData.password;
      delete updateData.role;

      const user = await User.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
      });

      if (!user) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
      }

      logger.info(`User updated: ${user.email}`);
      return user.toJSON();
    } catch (error) {
      logger.error(`Error updating user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete user (soft delete - set inactive)
   *
   * @param {string} userId - User ID
   * @returns {Promise<Object>} - Deleted user
   */
  static async deleteUser(userId) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { isActive: false },
        { new: true }
      );

      if (!user) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
      }

      logger.info(`User deactivated: ${user.email}`);
      return user.toJSON();
    } catch (error) {
      logger.error(`Error deleting user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Change user password
   *
   * @param {string} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} - Updated user
   */
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId).select("+password");

      if (!user) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
      }

      const isPasswordCorrect = await user.comparePassword(currentPassword);
      if (!isPasswordCorrect) {
        throw new ApiError(
          HTTP_STATUS.UNAUTHORIZED,
          "Current password is incorrect"
        );
      }

      user.password = newPassword;
      await user.save();

      logger.info(`Password changed for user: ${user.email}`);
      return user.toJSON();
    } catch (error) {
      logger.error(`Error changing password: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all users (admin only)
   *
   * @param {Object} options - Pagination and filter options
   * @returns {Promise<Object>} - Users with pagination
   */
  static async getAllUsers(options = {}) {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const skip = (page - 1) * limit;

      const query =
        options.isActive !== undefined ? { isActive: options.isActive } : {};

      if (options.role) {
        query.role = options.role;
      }

      const users = await User.find(query)
        .select("-password")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(query);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error(`Error fetching users: ${error.message}`);
      throw error;
    }
  }
}

export default UserService;
