import createLogger from "../../../shared/logger.js";
import { AppError } from "../../../shared/middleware/errorHandler.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";
import {
  generateToken,
  generateRefreshToken,
} from "../../../shared/utils/tokenUtils.js";
import { User } from "../model/auth.model.js";

const logger = createLogger("AuthService");

export const authService = {
  register: async (userData) => {
    try {
      logger.info("Registering new user", { email: userData.email });

      // Check if user exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new AppError("Email already registered", HTTP_STATUS.CONFLICT);
      }

      // Create new user
      const user = new User({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        phone: userData.phone,
        role: userData.role || "staff",
      });

      await user.save();
      logger.info("User registered successfully", { userId: user._id });

      // Generate tokens
      const accessToken = generateToken(
        { userId: user._id, email: user.email, role: user.role },
        "24h"
      );
      const refreshToken = generateRefreshToken({
        userId: user._id,
        email: user.email,
      });

      return {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error("Error registering user", { error: error.message });
      throw error;
    }
  },

  login: async (email, password) => {
    try {
      logger.info("User login attempt", { email });

      // Find user and get password
      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        throw new AppError(
          "Invalid email or password",
          HTTP_STATUS.UNAUTHORIZED
        );
      }

      // Check if user is active
      if (!user.isActive) {
        throw new AppError(
          "User account is inactive",
          HTTP_STATUS.UNAUTHORIZED
        );
      }

      // Compare password
      const isPasswordCorrect = await user.comparePassword(password);
      if (!isPasswordCorrect) {
        throw new AppError(
          "Invalid email or password",
          HTTP_STATUS.UNAUTHORIZED
        );
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      logger.info("User logged in successfully", { userId: user._id });

      // Generate tokens
      const accessToken = generateToken(
        { userId: user._id, email: user.email, role: user.role },
        "24h"
      );
      const refreshToken = generateRefreshToken({
        userId: user._id,
        email: user.email,
      });

      return {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error("Error during login", { error: error.message });
      throw error;
    }
  },

  getUserProfile: async (userId) => {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
      }
      return user;
    } catch (error) {
      logger.error("Error fetching user profile", { error: error.message });
      throw error;
    }
  },

  updateProfile: async (userId, updateData) => {
    try {
      logger.info("Updating user profile", { userId });

      // Don't allow password update via this route
      delete updateData.password;

      const user = await User.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
      });

      if (!user) {
        throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
      }

      logger.info("User profile updated", { userId });
      return user;
    } catch (error) {
      logger.error("Error updating profile", { error: error.message });
      throw error;
    }
  },

  changePassword: async (userId, oldPassword, newPassword) => {
    try {
      logger.info("Changing user password", { userId });

      const user = await User.findById(userId).select("+password");
      if (!user) {
        throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
      }

      // Verify old password
      const isOldPasswordCorrect = await user.comparePassword(oldPassword);
      if (!isOldPasswordCorrect) {
        throw new AppError(
          "Old password is incorrect",
          HTTP_STATUS.UNAUTHORIZED
        );
      }

      // Update password
      user.password = newPassword;
      await user.save();

      logger.info("Password changed successfully", { userId });
      return { message: "Password updated successfully" };
    } catch (error) {
      logger.error("Error changing password", { error: error.message });
      throw error;
    }
  },

  getAllUsers: async (filters = {}) => {
    try {
      logger.info("Fetching all users");
      const users = await User.find(filters).select("-password");
      return users;
    } catch (error) {
      logger.error("Error fetching users", { error: error.message });
      throw error;
    }
  },

  deactivateUser: async (userId) => {
    try {
      logger.info("Deactivating user", { userId });
      const user = await User.findByIdAndUpdate(
        userId,
        { isActive: false },
        { new: true }
      );
      if (!user) {
        throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("User deactivated", { userId });
      return user;
    } catch (error) {
      logger.error("Error deactivating user", { error: error.message });
      throw error;
    }
  },
};
