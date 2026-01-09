import createLogger from "../../../shared/logger.js";
import { AppError } from "../../../shared/middleware/errorHandler.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";
import { Notification } from "../model/notification.model.js";

const logger = createLogger("NotificationService");

// Email template helper
const getEmailTemplate = (type, data) => {
  const templates = {
    booking_confirmation: {
      subject: "Booking Confirmation",
      message: `Dear ${data.guestName}, your booking for ${data.roomType} room (${data.checkIn} to ${data.checkOut}) has been confirmed. Booking ID: ${data.bookingId}`,
    },
    booking_cancelled: {
      subject: "Booking Cancelled",
      message: `Dear ${data.guestName}, your booking (ID: ${data.bookingId}) has been cancelled.`,
    },
    payment_success: {
      subject: "Payment Successful",
      message: `Dear ${data.guestName}, your payment of ₹${data.amount} has been processed successfully. Transaction ID: ${data.transactionId}`,
    },
    payment_failed: {
      subject: "Payment Failed",
      message: `Dear ${data.guestName}, your payment of ₹${data.amount} failed. Please try again.`,
    },
    check_in_reminder: {
      subject: "Check-in Reminder",
      message: `Dear ${data.guestName}, reminder: your check-in is today at 2 PM. Booking ID: ${data.bookingId}`,
    },
  };
  return templates[type] || templates.booking_confirmation;
};

export const notificationService = {
  sendNotification: async (notificationData) => {
    try {
      logger.info("Sending notification", {
        type: notificationData.type,
        email: notificationData.recipientEmail,
      });

      const template = getEmailTemplate(
        notificationData.type,
        notificationData.data
      );

      const notification = new Notification({
        userId: notificationData.userId,
        guestId: notificationData.guestId,
        bookingId: notificationData.bookingId,
        type: notificationData.type,
        subject: template.subject,
        message: template.message,
        recipientEmail: notificationData.recipientEmail,
        recipientPhone: notificationData.recipientPhone,
        notificationMethod: notificationData.notificationMethod || "email",
      });

      // Simulate email sending (in production, use nodemailer/twilio)
      try {
        // Here you would integrate: nodemailer for email, twilio for SMS
        logger.info(`Email sent to ${notificationData.recipientEmail}`, {
          subject: template.subject,
        });

        notification.status = "sent";
        notification.sentAt = new Date();
      } catch (error) {
        logger.error("Failed to send email", { error: error.message });
        notification.status = "failed";
        notification.failureReason = error.message;
      }

      await notification.save();
      return notification;
    } catch (error) {
      logger.error("Error sending notification", { error: error.message });
      throw error;
    }
  },

  getNotification: async (notificationId) => {
    try {
      const notification = await Notification.findById(notificationId)
        .populate("userId", "firstName lastName email")
        .populate("guestId", "firstName lastName email")
        .populate("bookingId");

      if (!notification) {
        throw new AppError("Notification not found", HTTP_STATUS.NOT_FOUND);
      }
      return notification;
    } catch (error) {
      logger.error("Error fetching notification", { error: error.message });
      throw error;
    }
  },

  getUserNotifications: async (userId) => {
    try {
      logger.info("Fetching user notifications", { userId });
      const notifications = await Notification.find({ userId }).sort({
        createdAt: -1,
      });
      return notifications;
    } catch (error) {
      logger.error("Error fetching user notifications", {
        error: error.message,
      });
      throw error;
    }
  },

  getGuestNotifications: async (guestId) => {
    try {
      logger.info("Fetching guest notifications", { guestId });
      const notifications = await Notification.find({ guestId }).sort({
        createdAt: -1,
      });
      return notifications;
    } catch (error) {
      logger.error("Error fetching guest notifications", {
        error: error.message,
      });
      throw error;
    }
  },

  getAllNotifications: async (filters = {}) => {
    try {
      logger.info("Fetching all notifications");
      const notifications = await Notification.find(filters)
        .populate("userId", "firstName lastName email")
        .populate("guestId", "firstName lastName email")
        .sort({ createdAt: -1 });
      return notifications;
    } catch (error) {
      logger.error("Error fetching notifications", { error: error.message });
      throw error;
    }
  },

  markAsRead: async (notificationId) => {
    try {
      const notification = await Notification.findByIdAndUpdate(
        notificationId,
        { readAt: new Date() },
        { new: true }
      );
      return notification;
    } catch (error) {
      logger.error("Error marking notification as read", {
        error: error.message,
      });
      throw error;
    }
  },

  getNotificationStats: async () => {
    try {
      const stats = {
        total: await Notification.countDocuments(),
        sent: await Notification.countDocuments({ status: "sent" }),
        failed: await Notification.countDocuments({ status: "failed" }),
        pending: await Notification.countDocuments({ status: "pending" }),
      };
      return stats;
    } catch (error) {
      logger.error("Error fetching notification stats", {
        error: error.message,
      });
      throw error;
    }
  },
};
