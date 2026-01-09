import createLogger from "../../../shared/logger.js";
import { AppError } from "../../../shared/middleware/errorHandler.js";
import { HTTP_STATUS } from "../../../shared/config/constants.js";
import { Guest } from "../models/guest.model.js";

const logger = createLogger("GuestServices");

export const guestService = {
  createGuest: async (guestData) => {
    try {
      logger.info("Creating New Guest", { email: guestData.email });
      const guest = new Guest(guestData);
      await guest.save();
      logger.info("Guest Created Successfully", { guestId: guest._id });
      return guest;
    } catch (error) {
      logger.error("Error Creating Guest", { error: error.message });
      throw new AppError(error.message, HTTP_STATUS.BAD_REQUEST);
    }
  },

  getGuestById: async (guestId) => {
    try {
      const guest = await Guest.findById(guestId);
      if (!guest) {
        throw new AppError("Guest Not Found", HTTP_STATUS.NOT_FOUND);
      }
      return guest;
    } catch (error) {
      logger.error("Error Fetching Guest by ID", { error: error.message });
      throw error;
    }
  },

  getGuestByEmail: async (email) => {
    try {
      const guest = await Guest.findOne({ email });
      return guest;
    } catch (error) {
      logger.error("Error Fetching Guest by Email", { error: error.message });
      throw error;
    }
  },

  updateGuest: async (guestId, updateData) => {
    try {
      logger.info("Updating Guest", { guestId });
      const guest = await Guest.findByIdAndUpdate(guestId, updateData, {
        new: true,
        runValidators: true,
      });
      if (!guest) {
        throw new AppError("Guest Not Found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("Guest Updated Successfully", { guestId });
      return guest;
    } catch (error) {
      logger.error("Error Updating Guest", { guestId, error: error.message });
      throw error;
    }
  },

  getAllGuests: async () => {
    try {
      logger.info("Fetching All Guests");
      const guests = await Guest.find();
      return guests;
    } catch (error) {
      logger.error("Error Fetching Guests", { error: error.message });
      throw error;
    }
  },

  deleteGuest: async (guestId) => {
    try {
      logger.info("Deleting Guest", { guestId });
      const guest = await Guest.findByIdAndDelete(guestId);
      if (!guest) {
        throw new AppError("Guest Not Found", HTTP_STATUS.NOT_FOUND);
      }
      logger.info("Guest Deleted Successfully", { guestId });
      return guest;
    } catch (error) {
      logger.error("Error Deleting Guest", { guestId, error: error.message });
      throw error;
    }
  },
};
