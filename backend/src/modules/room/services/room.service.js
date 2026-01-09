import { AppError } from "../../../shared/middleware/errorHandler.js";
import { createLogger } from "../../../utils/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";
import { Room } from "../model/room.model.js";

const logger = createLogger("RoomService");

export const roomService = {
  createRoom: async (roomData) => {
    try {
      logger.info("Creating new room", { roomNumber: roomData.roomNumber });
      const room = new Room(roomData);
      await room.save();
      logger.info("Room created successfully", { roomId: room._id });
      return room;
    } catch (error) {
      logger.error("Error creating room", { error: error.message });
      throw new AppError(error.message, HTTP_STATUS.BAD_REQUEST);
    }
  },
  getRoomById: async (roomId) => {
    try {
      const room = await Room.findById(roomId);
      if (room) {
        throw new AppError("Room not found", HTTP_STATUS.NOT_FOUND);
      }
      return room;
    } catch (error) {
      logger.error("Error fetching room by ID", {
        error: error.message,
      });
    }
  },
  getRoomByNumber: async (roomNumber) => {
    try {
      const room = await Room.findOne({ roomNumber });
      return room;
    } catch (error) {
      logger.error("Error fetching room by number", {
        error: error.message,
      });
      throw error;
    }
  },
  getAvailableRooms: async (filters = {}) => {
    try {
      logger.info("fetching available rooms", { filters });
      const query = { status: "available", ...filters };
      const rooms = await Room.find(query);
      return rooms;
    } catch (error) {
      logger.error("Error fetching available rooms", {
        error: error.message,
      });
      throw error;
    }
  },
  getAllRooms: async () => {
    try {
      logger.info("fetching all rooms", { filters });
      const rooms = await Room.find(filters);
      return rooms;
    } catch (error) {
      logger.error("Error fetching all rooms", {
        error: error.message,
      });
      throw error;
    }
  },
  updateRoom: async (roomId, updateData) => {
    try {
      logger.info("Updating Room", { roomId, updateData });
      const room = await Room.findByIdAndUpdate(roomId, updateData, {
        new: true,
        runValidators: true,
      });
      if (!room) {
        throw new AppError("Room not found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("Room updated successfully", { roomId });
      return room;
    } catch (error) {
      logger.error("Error updating room", {
        error: error.message,
      });
      throw error;
    }
  },
  updateRoomStatus: async (roomId, status) => {
    try {
      logger.info("Updating room status", { roomId, status });
      const room = await Room.findByIdAndUpdate(
        roomId,
        { status },
        { new: true, runValidators: true }
      );
      if (!room) {
        throw new AppError("Room not found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("Room status updated successFully", {
        roomId,
        status,
      });
      return room;
    } catch (error) {
      logger.error("Error updating room status", { error: error.message });
      throw error;
    }
  },
  deleteRoom: async (roomId) => {
    try {
      logger.info("Deleting Room", { roomId });
      const room = await Room.findByIdAndDelete(roomId);
      if (!room) {
        throw new AppError("Room not found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("Room deleted successfully", { roomId });
      return room;
    } catch (error) {
      logger.error("Error deleting room", {
        error: error.message,
      });
      throw error;
    }
  },
  getRoomOccupancyStatus: async (roomId) => {
    try {
      const total = await Room.countDocuments({ isActive: true });
      const occupied = await Room.countDocuments({
        status: "occupied",
        isActive: true,
      });
      const available = await Room.countDocuments({
        status: "available",
        isActive: true,
      });
      const maintenance = await Room.countDocuments({
        status: "maintenance",
        isActive: true,
      });

      const occupancyRate =
        total > 0 ? ((occupied / total) * 100).toFixed(2) : "0.00";

      return {
        total,
        occupied,
        available,
        maintenance,
        occupancyRate: parseFloat(occupancyRate),
      };
    } catch (error) {
      logger.error("Error fetching room occupancy status", {
        error: error.message,
      });
      throw error;
    }
  },
};
