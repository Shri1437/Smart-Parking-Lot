import { ParkingTransaction } from "../models/parkingTransaction.model.js";
import { ParkingSpot } from "../models/parkingSpot.model.js";
import { Vehicle } from "../models/vehicle.model.js";
import {
  PARKING_TRANSACTION_STATUS,
  PARKING_SPOT_STATUS,
} from "../constants/index.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";
import ParkingAllocationService from "./parkingAllocation.service.js";
import FeeCalculationService from "./feeCalculation.service.js";
import logger from "../utils/logger.js";
import { v4 as uuidv4 } from "uuid";

export class ParkingCheckInOutService {
  static async checkIn(vehicleId, userId, checkInData = {}) {
    const session = await ParkingTransaction.startSession();
    session.startTransaction();

    try {
      // Validate vehicle exists and belongs to user
      const vehicle = await Vehicle.findById(vehicleId).session(session);
      if (!vehicle) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
      }

      if (vehicle.owner.toString() !== userId) {
        throw new ApiError(
          HTTP_STATUS.FORBIDDEN,
          "Vehicle does not belong to this user"
        );
      }

      // Check if vehicle already has an active parking transaction
      const existingTransaction = await ParkingTransaction.findOne({
        vehicle: vehicleId,
        status: PARKING_TRANSACTION_STATUS.ACTIVE,
      }).session(session);

      if (existingTransaction) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          "Vehicle already has an active parking transaction"
        );
      }

      // Allocate parking spot
      const parkingSpot = await ParkingAllocationService.allocateSpot(
        vehicle.vehicleType,
        {
          isAccessible: checkInData.isAccessible || false,
          isCharging: checkInData.isCharging || false,
        }
      );

      // Update parking spot status
      await ParkingSpot.findByIdAndUpdate(
        parkingSpot._id,
        {
          $set: {
            status: PARKING_SPOT_STATUS.OCCUPIED,
            currentVehicleRegistration: vehicle.registration,
            lastOccupiedAt: new Date(),
            $inc: { occupiedCount: 1 },
          },
        },
        { session }
      );

      // Create parking transaction
      const transactionId = `TRANS-${Date.now()}-${uuidv4().substring(0, 8)}`;

      const transaction = new ParkingTransaction({
        transactionId,
        vehicle: vehicleId,
        user: userId,
        parkingSpot: parkingSpot._id,
        entryTime: checkInData.entryTime || new Date(),
        status: PARKING_TRANSACTION_STATUS.ACTIVE,
        entryGate: checkInData.entryGate || "Gate-1",
      });

      await transaction.save({ session });

      await session.commitTransaction();

      logger.info(
        `Vehicle checked in: Registration=${vehicle.registration}, Spot=${parkingSpot.spotNumber}, TransactionId=${transactionId}`
      );

      return {
        transaction: transaction.toObject(),
        parkingSpot: parkingSpot,
      };
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error during check-in: ${error.message}`);
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Check-out: Record vehicle exit and calculate fees
   * Must be called with an active parking transaction
   *
   * @param {string} transactionId - ID of the parking transaction
   * @param {Object} checkOutData - Check-out data (payment method, etc.)
   * @returns {Promise<Object>} - Updated transaction with fee information
   */
  static async checkOut(transactionId, checkOutData = {}) {
    const session = await ParkingTransaction.startSession();
    session.startTransaction();

    try {
      // Fetch the active transaction
      const transaction = await ParkingTransaction.findById(
        transactionId
      ).session(session);

      if (!transaction) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Parking transaction not found"
        );
      }

      if (transaction.status !== PARKING_TRANSACTION_STATUS.ACTIVE) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          `Cannot check out. Transaction status is ${transaction.status}`
        );
      }

      // Complete checkout
      const exitTime = checkOutData.exitTime || new Date();
      transaction.completeCheckout(exitTime);
      transaction.exitGate = checkOutData.exitGate || "Gate-1";

      // Calculate fee
      const feeBreakdown = await FeeCalculationService.calculateFee(
        transaction
      );
      await FeeCalculationService.applyFeeToTransaction(
        transaction,
        feeBreakdown
      );

      // Mark as paid if payment info provided
      if (checkOutData.paymentMethod) {
        transaction.markAsPaid(checkOutData.paymentMethod);
      }

      // Save transaction
      await transaction.save({ session });

      // Release parking spot
      const parkingSpot = await ParkingSpot.findByIdAndUpdate(
        transaction.parkingSpot,
        {
          $set: {
            status: PARKING_SPOT_STATUS.AVAILABLE,
            currentVehicleRegistration: null,
          },
        },
        { new: true, session }
      );

      await session.commitTransaction();

      logger.info(
        `Vehicle checked out: TransactionId=${transaction.transactionId}, Fee=${transaction.totalFee}, Duration=${transaction.durationMinutes}min`
      );

      return {
        transaction: transaction.toObject(),
        parkingSpot: parkingSpot.toObject(),
        receipt: FeeCalculationService.generateReceipt(transaction),
      };
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error during check-out: ${error.message}`);
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Get active transaction for a vehicle
   *
   * @param {string} vehicleId - Vehicle ID
   * @returns {Promise<Object|null>} - Active transaction or null
   */
  static async getActiveTransaction(vehicleId) {
    try {
      const transaction = await ParkingTransaction.findOne({
        vehicle: vehicleId,
        status: PARKING_TRANSACTION_STATUS.ACTIVE,
      })
        .populate("vehicle")
        .populate("parkingSpot");

      return transaction;
    } catch (error) {
      logger.error(`Error fetching active transaction: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get transaction history for a user
   *
   * @param {string} userId - User ID
   * @param {Object} options - Pagination and filter options
   * @returns {Promise<Object>} - Transactions with pagination
   */
  static async getTransactionHistory(userId, options = {}) {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const skip = (page - 1) * limit;

      const query = { user: userId };

      if (options.status) {
        query.status = options.status;
      }

      if (options.startDate || options.endDate) {
        query.entryTime = {};
        if (options.startDate) {
          query.entryTime.$gte = new Date(options.startDate);
        }
        if (options.endDate) {
          query.entryTime.$lte = new Date(options.endDate);
        }
      }

      const transactions = await ParkingTransaction.find(query)
        .populate("vehicle")
        .populate("parkingSpot")
        .sort({ entryTime: -1 })
        .skip(skip)
        .limit(limit);

      const total = await ParkingTransaction.countDocuments(query);

      return {
        transactions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error(`Error fetching transaction history: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get transaction details
   *
   * @param {string} transactionId - Transaction ID (can be _id or transactionId)
   * @returns {Promise<Object>} - Transaction details with related data
   */
  static async getTransactionDetails(transactionId) {
    try {
      const transaction = await ParkingTransaction.findOne({
        $or: [{ _id: transactionId }, { transactionId: transactionId }],
      })
        .populate("vehicle")
        .populate("user", "-password")
        .populate("parkingSpot");

      if (!transaction) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Transaction not found");
      }

      return {
        transaction: transaction.toObject(),
        receipt: FeeCalculationService.generateReceipt(transaction),
      };
    } catch (error) {
      logger.error(`Error fetching transaction details: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cancel an active parking transaction (emergency/admin only)
   *
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} - Cancelled transaction
   */
  static async cancelTransaction(transactionId) {
    const session = await ParkingTransaction.startSession();
    session.startTransaction();

    try {
      const transaction = await ParkingTransaction.findById(
        transactionId
      ).session(session);

      if (!transaction) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Transaction not found");
      }

      transaction.cancel();
      await transaction.save({ session });

      // Release parking spot
      await ParkingSpot.findByIdAndUpdate(
        transaction.parkingSpot,
        {
          status: PARKING_SPOT_STATUS.AVAILABLE,
          currentVehicleRegistration: null,
        },
        { session }
      );

      await session.commitTransaction();

      logger.info(`Transaction cancelled: ${transaction.transactionId}`);
      return transaction;
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error cancelling transaction: ${error.message}`);
      throw error;
    } finally {
      session.endSession();
    }
  }
}

export default ParkingCheckInOutService;
