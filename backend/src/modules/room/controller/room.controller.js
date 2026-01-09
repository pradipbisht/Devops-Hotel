import { roomService } from "../services/room.services.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("RoomController");

export const roomController = {
  createRoom: async (req, res, next) => {
    try {
      const room = await roomService.createRoom(req.body);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "Room created successfully",
        data: room,
      });
    } catch (error) {
      next(error);
    }
  },

  getRoom: async (req, res, next) => {
    try {
      const room = await roomService.getRoomById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: room,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllRooms: async (req, res, next) => {
    try {
      const rooms = await roomService.getAllRooms();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: rooms.length,
        data: rooms,
      });
    } catch (error) {
      next(error);
    }
  },

  getAvailableRooms: async (req, res, next) => {
    try {
      const filters = req.query.type ? { type: req.query.type } : {};
      const rooms = await roomService.getAvailableRooms(filters);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: rooms.length,
        data: rooms,
      });
    } catch (error) {
      next(error);
    }
  },

  updateRoom: async (req, res, next) => {
    try {
      const room = await roomService.updateRoom(req.params.id, req.body);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Room updated successfully",
        data: room,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteRoom: async (req, res, next) => {
    try {
      await roomService.deleteRoom(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Room deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  getOccupancyStats: async (req, res, next) => {
    try {
      const stats = await roomService.getRoomOccupancyStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};
