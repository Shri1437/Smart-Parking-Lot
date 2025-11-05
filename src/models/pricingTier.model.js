import mongoose from "mongoose";

const pricingTierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ["hourly", "daily", "monthly"],
      unique: true,
    },
    description: String,
    basePricePerUnit: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "USD",
    },
    vehicleTypeMultipliers: {
      // Multipliers for different vehicle types
      motorcycle: { type: Number, default: 0.5 },
      car: { type: Number, default: 1 },
      suv: { type: Number, default: 1.5 },
      bus: { type: Number, default: 2 },
    },
    surgeMultiplier: {
      // Applied during peak hours
      type: Number,
      default: 1,
      min: 1,
    },
    peakHours: {
      // Define peak hours for surge pricing
      startHour: { type: Number, min: 0, max: 23 },
      endHour: { type: Number, min: 0, max: 23 },
    },
    discounts: {
      // Loyalty or bulk discounts
      subscriptionDiscount: { type: Number, default: 0 },
      bulkDiscount: { type: Number, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PricingTier = mongoose.model("PricingTier", pricingTierSchema);
