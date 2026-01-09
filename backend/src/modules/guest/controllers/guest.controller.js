import { guestService } from "../services/guest.services.js";
import createLogger from "../../../shared/logger.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";

const logger = createLogger("GuestController");

export const guestController = {
  createGuest: async (req, res, next) => {
    try {
      const guest = await guestService.createGuest(req.body);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: "Guest created successfully",
        data: guest,
      });
    } catch (error) {
      next(error);
    }
  },

  getGuest: async (req, res, next) => {
    try {
      const guest = await guestService.getGuestById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: guest,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllGuests: async (req, res, next) => {
    try {
      const guests = await guestService.getAllGuests();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        count: guests.length,
        data: guests,
      });
    } catch (error) {
      next(error);
    }
  },

  updateGuest: async (req, res, next) => {
    try {
      const guest = await guestService.updateGuest(req.params.id, req.body);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Guest updated successfully",
        data: guest,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteGuest: async (req, res, next) => {
    try {
      await guestService.deleteGuest(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Guest deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
};
