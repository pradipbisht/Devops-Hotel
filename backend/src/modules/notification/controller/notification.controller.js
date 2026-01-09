import { notificationService } from "../services/notification.service.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("NotificationController");

export const notificationController = {
  sendNotification: async (req, res, next) => {
    try {
      const notification = await notificationService.sendNotification(req.body);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "Notification sent successfully",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  },

  getNotification: async (req, res, next) => {
    try {
      const notification = await notificationService.getNotification(
        req.params.id
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  },

  getUserNotifications: async (req, res, next) => {
    try {
      const notifications = await notificationService.getUserNotifications(
        req.user.userId
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: notifications.length,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  },

  getGuestNotifications: async (req, res, next) => {
    try {
      const notifications = await notificationService.getGuestNotifications(
        req.params.guestId
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: notifications.length,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllNotifications: async (req, res, next) => {
    try {
      const filters = {};
      if (req.query.status) filters.status = req.query.status;
      if (req.query.type) filters.type = req.query.type;

      const notifications = await notificationService.getAllNotifications(
        filters
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: notifications.length,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  },

  markAsRead: async (req, res, next) => {
    try {
      const notification = await notificationService.markAsRead(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Marked as read",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  },

  getStats: async (req, res, next) => {
    try {
      const stats = await notificationService.getNotificationStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};
