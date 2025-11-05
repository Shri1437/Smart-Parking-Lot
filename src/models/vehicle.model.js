import mongoose from "mongoose";
import { VEHICLE_TYPES } from "../constants/index.js";

const vehicleSchema = new mongoose.Schema(
  {
    registration: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    vehicleType: {
      type: String,
      enum: Object.values(VEHICLE_TYPES),
      required: true,
      index: true,
    },
    make: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    color: String,
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      vin: String,
      licensePlateImage: String,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Indexes for performance
 */
vehicleSchema.index({ registration: 1, owner: 1 });

/**
 * Instance methods
 */
vehicleSchema.methods.getDisplayName = function () {
  return `${this.make} ${this.model} (${this.registration})`;
};

export const Vehicle = mongoose.model("Vehicle", vehicleSchema);
