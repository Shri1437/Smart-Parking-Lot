import mongoose from "mongoose";
import { PARKING_TRANSACTION_STATUS } from "../constants/index.js";

const parkingTransactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      index: true,
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    parkingSpot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ParkingSpot",
      required: true,
      index: true,
    },
    entryTime: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true,
    },
    exitTime: {
      type: Date,
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(PARKING_TRANSACTION_STATUS),
      default: PARKING_TRANSACTION_STATUS.ACTIVE,
      index: true,
    },
    durationMinutes: {
      type: Number,
      default: null,
    },
    // Fee calculation fields
    baseFee: {
      type: Number,
      default: 0,
    },
    discountFee: {
      type: Number,
      default: 0,
    },
    surgeCharges: {
      type: Number,
      default: 0,
    },
    totalFee: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "USD",
    },
    // Payment information
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "digital_wallet", "subscription"],
      default: null,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    // Additional metadata
    entryGate: String,
    exitGate: String,
    notes: String,
  },
  {
    timestamps: true,
    indexes: [
      { vehicle: 1, entryTime: -1 },
      { user: 1, status: 1 },
      { parkingSpot: 1, entryTime: -1 },
      { status: 1, isPaid: 1 },
    ],
  }
);

/**
 * Virtual for calculating duration on the fly
 */
parkingTransactionSchema.virtual("duration").get(function () {
  const exit = this.exitTime || new Date();
  const entry = this.entryTime;
  return Math.floor((exit - entry) / (1000 * 60)); // in minutes
});

/**
 * Instance methods
 */
parkingTransactionSchema.methods.completeCheckout = function (
  exitTime = new Date()
) {
  this.exitTime = exitTime;
  this.status = PARKING_TRANSACTION_STATUS.COMPLETED;
  this.durationMinutes = this.duration;
  return this;
};

parkingTransactionSchema.methods.cancel = function () {
  this.status = PARKING_TRANSACTION_STATUS.CANCELLED;
  return this;
};

parkingTransactionSchema.methods.markAsPaid = function (
  paymentMethod = "cash"
) {
  this.isPaid = true;
  this.paidAt = new Date();
  this.paymentMethod = paymentMethod;
  return this;
};

parkingTransactionSchema.methods.getDurationInHours = function () {
  return (this.durationMinutes || this.duration) / 60;
};

export const ParkingTransaction = mongoose.model(
  "ParkingTransaction",
  parkingTransactionSchema
);
