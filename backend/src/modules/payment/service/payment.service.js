import createLogger from "../../../shared/logger.js";
import { AppError } from "../../../shared/middleware/errorHandler.js";
import {
  HTTP_STATUS,
  PAYMENT_STATUS,
} from "../../../shared/config/constants.js";
import { Payment } from "../model/payment.model.js";
import { Booking } from "../../booking/model/booking.model.js";

const logger = createLogger("PaymentService");

export const paymentService = {
  processPayment: async (paymentData, userId) => {
    try {
      logger.info("Processing payment", {
        bookingId: paymentData.bookingId,
        amount: paymentData.amount,
      });

      // Validate booking exists
      const booking = await Booking.findById(paymentData.bookingId);
      if (!booking) {
        throw new AppError("Booking not found", HTTP_STATUS.NOT_FOUND);
      }

      // Verify amount matches booking
      if (paymentData.amount !== booking.totalPrice) {
        throw new AppError(
          `Payment amount must be ${booking.totalPrice}`,
          HTTP_STATUS.BAD_REQUEST
        );
      }

      // Create payment record
      const payment = new Payment({
        bookingId: paymentData.bookingId,
        userId,
        amount: paymentData.amount,
        paymentMethod: paymentData.paymentMethod,
        transactionId: `TXN_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        reference: paymentData.reference,
      });

      // Simulate payment processing
      const isSuccess = Math.random() > 0.1; // 90% success rate for demo

      if (isSuccess) {
        payment.status = PAYMENT_STATUS.SUCCESS;
        await payment.save();
        logger.info("Payment processed successfully", {
          paymentId: payment._id,
        });
      } else {
        payment.status = PAYMENT_STATUS.FAILED;
        payment.failureReason = "Payment gateway error";
        await payment.save();
        throw new AppError("Payment failed", HTTP_STATUS.BAD_REQUEST);
      }

      return payment;
    } catch (error) {
      logger.error("Error processing payment", { error: error.message });
      throw error;
    }
  },

  getPayment: async (paymentId) => {
    try {
      const payment = await Payment.findById(paymentId)
        .populate("bookingId")
        .populate("userId", "firstName lastName email");

      if (!payment) {
        throw new AppError("Payment not found", HTTP_STATUS.NOT_FOUND);
      }
      return payment;
    } catch (error) {
      logger.error("Error fetching payment", { error: error.message });
      throw error;
    }
  },

  getBookingPayment: async (bookingId) => {
    try {
      const payment = await Payment.findOne({ bookingId });
      return payment;
    } catch (error) {
      logger.error("Error fetching booking payment", { error: error.message });
      throw error;
    }
  },

  getAllPayments: async (filters = {}) => {
    try {
      logger.info("Fetching all payments");
      const payments = await Payment.find(filters)
        .populate("bookingId")
        .populate("userId", "firstName lastName email")
        .sort({ createdAt: -1 });
      return payments;
    } catch (error) {
      logger.error("Error fetching payments", { error: error.message });
      throw error;
    }
  },

  refundPayment: async (paymentId, reason) => {
    try {
      logger.info("Processing refund", { paymentId });

      const payment = await Payment.findById(paymentId);
      if (!payment) {
        throw new AppError("Payment not found", HTTP_STATUS.NOT_FOUND);
      }

      if (payment.status !== PAYMENT_STATUS.SUCCESS) {
        throw new AppError(
          "Only successful payments can be refunded",
          HTTP_STATUS.CONFLICT
        );
      }

      payment.status = PAYMENT_STATUS.FAILED;
      payment.failureReason = `Refund: ${reason}`;
      await payment.save();

      logger.info("Refund processed", { paymentId });
      return payment;
    } catch (error) {
      logger.error("Error processing refund", { error: error.message });
      throw error;
    }
  },

  getPaymentStats: async () => {
    try {
      const stats = {
        total: await Payment.countDocuments(),
        successful: await Payment.countDocuments({
          status: PAYMENT_STATUS.SUCCESS,
        }),
        failed: await Payment.countDocuments({ status: PAYMENT_STATUS.FAILED }),
        pending: await Payment.countDocuments({
          status: PAYMENT_STATUS.PENDING,
        }),
      };

      const revenue = await Payment.aggregate([
        { $match: { status: PAYMENT_STATUS.SUCCESS } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      stats.totalRevenue = revenue[0]?.total || 0;

      return stats;
    } catch (error) {
      logger.error("Error fetching payment stats", { error: error.message });
      throw error;
    }
  },
};
