import express from "express";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";
import { notificationController } from "../controller/notification.controller.js";

const router = express.Router();

router.post("/", verifyAuth, notificationController.sendNotification);
router.get("/", verifyAuth, notificationController.getAllNotifications);
router.get("/stats", verifyAuth, notificationController.getStats);
router.get("/user", verifyAuth, notificationController.getUserNotifications);
router.get(
  "/guest/:guestId",
  verifyAuth,
  notificationController.getGuestNotifications
);
router.get("/:id", verifyAuth, notificationController.getNotification);
router.put("/:id/read", verifyAuth, notificationController.markAsRead);

export default router;
