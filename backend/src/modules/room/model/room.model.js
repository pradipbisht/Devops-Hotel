import mongoose from "mongoose";
import { ROOM_STATUS, ROOM_TYPES } from "../../../shared/config/constants.js";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [ROOM_TYPES.SINGLE, ROOM_TYPES.DOUBLE, ROOM_TYPES.SUITE],
      required: [true, "Room type is required"],
    },
    floor: {
      type: Number,
      required: [true, "Floor is required"],
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: 1,
      max: 6,
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: 0,
    },
    amenities: [String],
    status: {
      type: String,
      enum: [
        ROOM_STATUS.AVAILABLE,
        ROOM_STATUS.OCCUPIED,
        ROOM_STATUS.MAINTENANCE,
      ],
      default: ROOM_STATUS.AVAILABLE,
    },
    description: String,
    images: [String],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Room = mongoose.model("Room", roomSchema);
