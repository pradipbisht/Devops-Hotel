import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    guestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
    type: {
      type: String,
      enum: [
        "booking_confirmation",
        "booking_cancelled",
        "payment_success",
        "payment_failed",
        "booking_reminder",
        "check_in_reminder",
      ],
      required: true,
    },
    subject: String,
    message: {
      type: String,
      required: true,
    },
    recipientEmail: {
      type: String,
      required: true,
    },
    recipientPhone: String,
    notificationMethod: {
      type: String,
      enum: ["email", "sms", "both"],
      default: "email",
    },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
    },
    sentAt: Date,
    failureReason: String,
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);
