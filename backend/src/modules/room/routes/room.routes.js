import express from "express";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";
import { roomController } from "../controllers/room.controller.js";

const router = express.Router();

router.post("/", verifyAuth, roomController.createRoom);
router.get("/", roomController.getAllRooms);
router.get("/available", roomController.getAvailableRooms);
router.get("/stats/occupancy", roomController.getOccupancyStats);
router.get("/:id", roomController.getRoom);
router.put("/:id", verifyAuth, roomController.updateRoom);
router.delete("/:id", verifyAuth, roomController.deleteRoom);

export default router;
