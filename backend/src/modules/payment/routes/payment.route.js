import express from "express";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";
import { paymentController } from "../controller/payment.controller.js";

const router = express.Router();

router.post("/", verifyAuth, paymentController.processPayment);
router.get("/", verifyAuth, paymentController.getAllPayments);
router.get("/stats", verifyAuth, paymentController.getStats);
router.get("/:id", verifyAuth, paymentController.getPayment);
router.get(
  "/booking/:bookingId",
  verifyAuth,
  paymentController.getBookingPayment
);
router.post("/:id/refund", verifyAuth, paymentController.refundPayment);

export default router;
