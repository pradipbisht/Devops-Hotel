import { bookingService } from "../services/booking.services.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("BookingController");

export const bookingController = {
  createBooking: async (req, res, next) => {
    try {
      const userId = req.user?.userId;
      const booking = await bookingService.createBooking(req.body, userId);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "Booking created successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  },

  getBooking: async (req, res, next) => {
    try {
      const booking = await bookingService.getBookingById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  },

  getGuestBookings: async (req, res, next) => {
    try {
      const bookings = await bookingService.getGuestBookings(
        req.params.guestId
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: bookings.length,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllBookings: async (req, res, next) => {
    try {
      const filters = {};
      if (req.query.status) filters.status = req.query.status;
      if (req.query.guestId) filters.guestId = req.query.guestId;

      const bookings = await bookingService.getAllBookings(filters);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: bookings.length,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  confirmBooking: async (req, res, next) => {
    try {
      const booking = await bookingService.confirmBooking(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Booking confirmed successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  },

  cancelBooking: async (req, res, next) => {
    try {
      const booking = await bookingService.cancelBooking(
        req.params.id,
        req.body.reason
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  },

  completeBooking: async (req, res, next) => {
    try {
      const booking = await bookingService.completeBooking(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Booking completed successfully",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  },

  getStats: async (req, res, next) => {
    try {
      const stats = await bookingService.getBookingStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};
