import { authService } from "../services/auth.service.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("AuthController");

export const authController = {
  register: async (req, res, next) => {
    try {
      const result = await authService.register(req.body);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "User registered successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: "Email and password are required",
        });
      }

      const result = await authService.login(email, password);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  getProfile: async (req, res, next) => {
    try {
      const user = await authService.getUserProfile(req.user.userId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },

  updateProfile: async (req, res, next) => {
    try {
      const user = await authService.updateProfile(req.user.userId, req.body);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Profile updated successfully",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },

  changePassword: async (req, res, next) => {
    try {
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: "Old password and new password are required",
        });
      }

      const result = await authService.changePassword(
        req.user.userId,
        oldPassword,
        newPassword
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllUsers: async (req, res, next) => {
    try {
      const users = await authService.getAllUsers();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: users.length,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  },

  deactivateUser: async (req, res, next) => {
    try {
      const user = await authService.deactivateUser(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "User deactivated",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },
};
