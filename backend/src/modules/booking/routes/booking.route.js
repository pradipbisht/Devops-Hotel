import express from "express";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";
import { bookingController } from "../controllers/booking.controller.js";

const router = express.Router();

router.post("/", verifyAuth, bookingController.createBooking);
router.get("/", verifyAuth, bookingController.getAllBookings);
router.get("/stats", verifyAuth, bookingController.getStats);
router.get("/:id", verifyAuth, bookingController.getBooking);
router.get("/guest/:guestId", verifyAuth, bookingController.getGuestBookings);
router.put("/:id/confirm", verifyAuth, bookingController.confirmBooking);
router.put("/:id/cancel", verifyAuth, bookingController.cancelBooking);
router.put("/:id/complete", verifyAuth, bookingController.completeBooking);

export default router;
