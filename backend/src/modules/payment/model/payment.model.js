import mongoose from "mongoose";
import { PAYMENT_STATUS } from "../../../shared/config/constants.js";

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking ID is required"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["credit_card", "debit_card", "upi", "bank_transfer"],
      required: [true, "Payment method is required"],
    },
    status: {
      type: String,
      enum: [
        PAYMENT_STATUS.PENDING,
        PAYMENT_STATUS.SUCCESS,
        PAYMENT_STATUS.FAILED,
      ],
      default: PAYMENT_STATUS.PENDING,
    },
    transactionId: {
      type: String,
      unique: true,
    },
    reference: String,
    failureReason: String,
  },
  { timestamps: true }
);

export const Payment = mongoose.model("Payment", paymentSchema);
