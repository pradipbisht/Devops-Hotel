import createLogger from "../../../shared/logger.js";
import { AppError } from "../../../shared/middleware/errorHandler.js";
import {
  HTTP_STATUS,
  BOOKING_STATUS,
} from "../../../shared/config/constants.js";
import { Booking } from "../models/booking.model.js";
import { Room } from "../../room/models/room.model.js";
import { Guest } from "../../guest/models/guest.model.js";

const logger = createLogger("BookingService");

export const bookingService = {
  createBooking: async (bookingData, userId) => {
    try {
      logger.info("Creating new booking", {
        guestId: bookingData.guestId,
        roomId: bookingData.roomId,
      });

      // Validate guest exists
      const guest = await Guest.findById(bookingData.guestId);
      if (!guest) {
        throw new AppError("Guest not found", HTTP_STATUS.NOT_FOUND);
      }

      // Validate room exists
      const room = await Room.findById(bookingData.roomId);
      if (!room) {
        throw new AppError("Room not found", HTTP_STATUS.NOT_FOUND);
      }

      // Check room availability
      const existingBooking = await Booking.findOne({
        roomId: bookingData.roomId,
        status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED] },
        $or: [
          {
            checkInDate: { $lt: bookingData.checkOutDate },
            checkOutDate: { $gt: bookingData.checkInDate },
          },
        ],
      });

      if (existingBooking) {
        throw new AppError(
          "Room is not available for selected dates",
          HTTP_STATUS.CONFLICT
        );
      }

      // Calculate number of nights
      const checkIn = new Date(bookingData.checkInDate);
      const checkOut = new Date(bookingData.checkOutDate);
      const numberOfNights = Math.ceil(
        (checkOut - checkIn) / (1000 * 60 * 60 * 24)
      );

      if (numberOfNights <= 0) {
        throw new AppError(
          "Check-out date must be after check-in date",
          HTTP_STATUS.BAD_REQUEST
        );
      }

      // Calculate total price
      const totalPrice = room.pricePerNight * numberOfNights;

      const booking = new Booking({
        guestId: bookingData.guestId,
        roomId: bookingData.roomId,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        numberOfNights,
        pricePerNight: room.pricePerNight,
        totalPrice,
        createdBy: userId,
        notes: bookingData.notes,
        specialRequests: bookingData.specialRequests,
      });

      await booking.save();
      logger.info("Booking created successfully", { bookingId: booking._id });
      return booking;
    } catch (error) {
      logger.error("Error creating booking", { error: error.message });
      throw error;
    }
  },

  getBookingById: async (bookingId) => {
    try {
      const booking = await Booking.findById(bookingId)
        .populate("guestId")
        .populate("roomId")
        .populate("createdBy");

      if (!booking) {
        throw new AppError("Booking not found", HTTP_STATUS.NOT_FOUND);
      }
      return booking;
    } catch (error) {
      logger.error("Error fetching booking", { error: error.message });
      throw error;
    }
  },

  getGuestBookings: async (guestId) => {
    try {
      logger.info("Fetching guest bookings", { guestId });
      const bookings = await Booking.find({ guestId })
        .populate("roomId")
        .sort({ createdAt: -1 });
      return bookings;
    } catch (error) {
      logger.error("Error fetching guest bookings", { error: error.message });
      throw error;
    }
  },

  getAllBookings: async (filters = {}) => {
    try {
      logger.info("Fetching all bookings", { filters });
      const bookings = await Booking.find(filters)
        .populate("guestId")
        .populate("roomId")
        .sort({ createdAt: -1 });
      return bookings;
    } catch (error) {
      logger.error("Error fetching bookings", { error: error.message });
      throw error;
    }
  },

  confirmBooking: async (bookingId) => {
    try {
      logger.info("Confirming booking", { bookingId });
      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        { status: BOOKING_STATUS.CONFIRMED },
        { new: true }
      ).populate("roomId");

      if (!booking) {
        throw new AppError("Booking not found", HTTP_STATUS.NOT_FOUND);
      }

      logger.info("Booking confirmed", { bookingId });
      return booking;
    } catch (error) {
      logger.error("Error confirming booking", { error: error.message });
      throw error;
    }
  },

  cancelBooking: async (bookingId, reason) => {
    try {
      logger.info("Cancelling booking", { bookingId });
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        throw new AppError("Booking not found", HTTP_STATUS.NOT_FOUND);
      }

      if (booking.status === BOOKING_STATUS.CANCELLED) {
        throw new AppError(
          "Booking is already cancelled",
          HTTP_STATUS.CONFLICT
        );
      }

      booking.status = BOOKING_STATUS.CANCELLED;
      booking.notes = reason || booking.notes;
      await booking.save();

      logger.info("Booking cancelled", { bookingId });
      return booking;
    } catch (error) {
      logger.error("Error cancelling booking", { error: error.message });
      throw error;
    }
  },

  completeBooking: async (bookingId) => {
    try {
      logger.info("Completing booking", { bookingId });
      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        { status: BOOKING_STATUS.COMPLETED },
        { new: true }
      );

      if (!booking) {
        throw new AppError("Booking not found", HTTP_STATUS.NOT_FOUND);
      }

      logger.info("Booking completed", { bookingId });
      return booking;
    } catch (error) {
      logger.error("Error completing booking", { error: error.message });
      throw error;
    }
  },

  getBookingStats: async () => {
    try {
      const stats = {
        total: await Booking.countDocuments(),
        pending: await Booking.countDocuments({
          status: BOOKING_STATUS.PENDING,
        }),
        confirmed: await Booking.countDocuments({
          status: BOOKING_STATUS.CONFIRMED,
        }),
        completed: await Booking.countDocuments({
          status: BOOKING_STATUS.COMPLETED,
        }),
        cancelled: await Booking.countDocuments({
          status: BOOKING_STATUS.CANCELLED,
        }),
      };

      const totalRevenue = await Booking.aggregate([
        { $match: { status: BOOKING_STATUS.CONFIRMED } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]);

      stats.revenue = totalRevenue[0]?.total || 0;

      return stats;
    } catch (error) {
      logger.error("Error fetching booking stats", { error: error.message });
      throw error;
    }
  },
};
