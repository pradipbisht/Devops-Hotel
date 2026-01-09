import express from "express";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";
import { guestController } from "../controllers/guest.controller.js";

const router = express.Router();

// Guest Routes
router.post("/", guestController.createGuest);
router.get("/", verifyAuth, guestController.getAllGuests);
router.get("/:id", verifyAuth, guestController.getGuest);
router.put("/:id", verifyAuth, guestController.updateGuest);
router.delete("/:id", verifyAuth, guestController.deleteGuest);

export default router;
