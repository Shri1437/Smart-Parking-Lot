import mongoose from "mongoose";
import {
  PARKING_SPOT_STATUS,
  PARKING_SPOT_LEVELS,
} from "../constants/index.js";

const parkingSpotSchema = new mongoose.Schema(
  {
    spotNumber: {
      type: String,
      required: true,
      unique: true,
    },
    level: {
      type: Number,
      required: true,
      enum: Object.values(PARKING_SPOT_LEVELS),
    },
    zone: {
      type: String,
      required: true,
      enum: ["A", "B", "C", "D"],
    },
    spotSize: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
      // 1: motorcycle, 2: car, 3: SUV, 4: bus
    },
    status: {
      type: String,
      enum: Object.values(PARKING_SPOT_STATUS),
      default: PARKING_SPOT_STATUS.AVAILABLE,
    },
    currentVehicleRegistration: {
      type: String,
      default: null,
    },
    lastOccupiedAt: {
      type: Date,
      default: null,
    },
    occupiedCount: {
      type: Number,
      default: 0,
    },
    isAccessible: {
      // For disabled/special parking
      type: Boolean,
      default: false,
    },
    isCharging: {
      // For EV charging
      type: Boolean,
      default: false,
    },
    metadata: {
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
      notes: String,
    },
  },
  {
    timestamps: true,
  }
);

// Note: spotNumber has a unique index via unique: true
parkingSpotSchema.index({ level: 1, zone: 1, status: 1 });
parkingSpotSchema.index({ status: 1, spotSize: 1, isAccessible: 1 });

parkingSpotSchema.methods.occupy = function (vehicleRegistration) {
  this.status = PARKING_SPOT_STATUS.OCCUPIED;
  this.currentVehicleRegistration = vehicleRegistration;
  this.lastOccupiedAt = new Date();
  this.occupiedCount += 1;
};

parkingSpotSchema.methods.vacate = function () {
  this.status = PARKING_SPOT_STATUS.AVAILABLE;
  this.currentVehicleRegistration = null;
};

parkingSpotSchema.methods.reserve = function () {
  this.status = PARKING_SPOT_STATUS.RESERVED;
};

parkingSpotSchema.methods.isAvailable = function () {
  return this.status === PARKING_SPOT_STATUS.AVAILABLE;
};

export const ParkingSpot = mongoose.model("ParkingSpot", parkingSpotSchema);
