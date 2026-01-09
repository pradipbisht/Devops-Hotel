import { paymentService } from "../service/payment.service.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("PaymentController");

export const paymentController = {
  processPayment: async (req, res, next) => {
    try {
      const payment = await paymentService.processPayment(
        req.body,
        req.user.userId
      );
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "Payment processed successfully",
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  },

  getPayment: async (req, res, next) => {
    try {
      const payment = await paymentService.getPayment(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  },

  getBookingPayment: async (req, res, next) => {
    try {
      const payment = await paymentService.getBookingPayment(
        req.params.bookingId
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllPayments: async (req, res, next) => {
    try {
      const filters = {};
      if (req.query.status) filters.status = req.query.status;

      const payments = await paymentService.getAllPayments(filters);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: payments.length,
        data: payments,
      });
    } catch (error) {
      next(error);
    }
  },

  refundPayment: async (req, res, next) => {
    try {
      const payment = await paymentService.refundPayment(
        req.params.id,
        req.body.reason
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Refund processed successfully",
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  },

  getStats: async (req, res, next) => {
    try {
      const stats = await paymentService.getPaymentStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};
