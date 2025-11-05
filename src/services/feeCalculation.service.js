import { ParkingTransaction } from "../models/parkingTransaction.model.js";
import { ParkingSpot } from "../models/parkingSpot.model.js";
import { Vehicle } from "../models/vehicle.model.js";
import { PricingTier } from "../models/pricingTier.model.js";
import {
  PARKING_TRANSACTION_STATUS,
  PARKING_SPOT_STATUS,
} from "../constants/index.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";
import logger from "../utils/logger.js";
import { v4 as uuidv4 } from "uuid";

export class FeeCalculationService {
  static async calculateFee(transaction, pricingTier = null) {
    try {
      // Get pricing tier if not provided
      if (!pricingTier) {
        pricingTier = await PricingTier.findOne({
          name: "hourly",
          isActive: true,
        });
      }

      if (!pricingTier) {
        throw new ApiError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          "Pricing tier not found"
        );
      }

      // Get vehicle details
      const vehicle = await Vehicle.findById(transaction.vehicle).lean();
      if (!vehicle) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
      }

      // Calculate duration
      const durationMinutes = transaction.getDurationInHours
        ? transaction.getDurationInHours() * 60
        : (transaction.exitTime - transaction.entryTime) / (1000 * 60);

      const durationHours = Math.ceil(durationMinutes / 60); // Round up to nearest hour

      // Base fee calculation
      let baseFee = pricingTier.basePricePerUnit * durationHours;

      // Apply vehicle type multiplier
      const vehicleMultiplier =
        pricingTier.vehicleTypeMultipliers[vehicle.vehicleType] || 1;
      baseFee *= vehicleMultiplier;

      // Check for peak hours and apply surge
      let surgeCharges = 0;
      const isOccurringDuringPeakHours = this.isOccurringDuringPeakHours(
        transaction.entryTime,
        transaction.exitTime,
        pricingTier.peakHours
      );

      if (isOccurringDuringPeakHours && pricingTier.surgeMultiplier > 1) {
        surgeCharges = baseFee * (pricingTier.surgeMultiplier - 1);
      }

      // Calculate total before discount
      const totalBeforeDiscount = baseFee + surgeCharges;

      // Apply discounts
      let discountFee = 0;
      if (transaction.paymentMethod === "subscription") {
        discountFee =
          totalBeforeDiscount *
          (pricingTier.discounts.subscriptionDiscount / 100);
      }

      const totalFee = totalBeforeDiscount - discountFee;

      const feeBreakdown = {
        baseFee: Math.round(baseFee * 100) / 100,
        vehicleMultiplier,
        surgeCharges: Math.round(surgeCharges * 100) / 100,
        discountFee: Math.round(discountFee * 100) / 100,
        totalFee: Math.round(totalFee * 100) / 100,
        durationHours,
        currency: pricingTier.currency,
      };

      logger.info(`Fee calculated for transaction: ${feeBreakdown}`);
      return feeBreakdown;
    } catch (error) {
      logger.error(`Error calculating fee: ${error.message}`);
      throw error;
    }
  }

  /**
   * Determine if parking occurred during peak hours
   *
   * @param {Date} entryTime - Entry time
   * @param {Date} exitTime - Exit time
   * @param {Object} peakHours - Peak hours configuration
   * @returns {boolean}
   */
  static isOccurringDuringPeakHours(entryTime, exitTime, peakHours) {
    if (!peakHours || !peakHours.startHour || peakHours.endHour === undefined) {
      return false;
    }

    const entryHour = entryTime.getHours();
    const exitHour = exitTime.getHours();

    if (peakHours.startHour <= peakHours.endHour) {
      // e.g., 8-18
      return (
        (entryHour >= peakHours.startHour && entryHour <= peakHours.endHour) ||
        (exitHour >= peakHours.startHour && exitHour <= peakHours.endHour)
      );
    } else {
      // e.g., 22-6 (overnight)
      return (
        (entryHour >= peakHours.startHour || entryHour <= peakHours.endHour) &&
        (exitHour >= peakHours.startHour || exitHour <= peakHours.endHour)
      );
    }
  }

  /**
   * Apply fee to transaction and save
   *
   * @param {Object} transaction - Parking transaction
   * @param {Object} feeBreakdown - Fee breakdown from calculateFee
   * @returns {Promise<Object>} - Updated transaction
   */
  static async applyFeeToTransaction(transaction, feeBreakdown) {
    try {
      transaction.baseFee = feeBreakdown.baseFee;
      transaction.discountFee = feeBreakdown.discountFee;
      transaction.surgeCharges = feeBreakdown.surgeCharges;
      transaction.totalFee = feeBreakdown.totalFee;
      transaction.currency = feeBreakdown.currency;

      await transaction.save();
      logger.info(`Fee applied to transaction: ${transaction._id}`);
      return transaction;
    } catch (error) {
      logger.error(`Error applying fee: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate fee receipt
   *
   * @param {Object} transaction - Parking transaction
   * @returns {Object} - Receipt data
   */
  static generateReceipt(transaction) {
    return {
      receiptId: uuidv4(),
      transactionId: transaction.transactionId,
      vehicle: transaction.vehicle,
      parkingSpot: transaction.parkingSpot,
      entryTime: transaction.entryTime,
      exitTime: transaction.exitTime,
      durationMinutes: transaction.durationMinutes,
      feeBreakdown: {
        baseFee: transaction.baseFee,
        surgeCharges: transaction.surgeCharges,
        discountFee: transaction.discountFee,
        totalFee: transaction.totalFee,
      },
      currency: transaction.currency,
      paymentMethod: transaction.paymentMethod,
      isPaid: transaction.isPaid,
      paidAt: transaction.paidAt,
      generatedAt: new Date(),
    };
  }
}

export default FeeCalculationService;
