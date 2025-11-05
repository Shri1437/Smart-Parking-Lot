import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/index.js";
import ParkingCheckInOutService from "../services/parkingCheckInOut.service.js";
import logger from "../utils/logger.js";

export class ParkingCheckInOutController {
  static checkIn = asyncHandler(async (req, res) => {
    const { vehicleId, entryGate, isAccessible, isCharging } = req.body;

    const result = await ParkingCheckInOutService.checkIn(
      vehicleId,
      req.userId,
      {
        entryGate,
        isAccessible,
        isCharging,
      }
    );

    return sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      result,
      "Vehicle checked in successfully"
    );
  });

  /**
   * Check-out: Vehicle exit
   * POST /api/parking/check-out/:transactionId
   */
  static checkOut = asyncHandler(async (req, res) => {
    const { transactionId } = req.params;
    const { paymentMethod, exitGate } = req.body;

    const result = await ParkingCheckInOutService.checkOut(transactionId, {
      paymentMethod,
      exitGate,
    });

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      result,
      "Vehicle checked out successfully"
    );
  });

  /**
   * Get active transaction for a vehicle
   * GET /api/parking/active/:vehicleId
   */
  static getActiveTransaction = asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;

    const transaction = await ParkingCheckInOutService.getActiveTransaction(
      vehicleId
    );

    if (!transaction) {
      return sendSuccess(
        res,
        HTTP_STATUS.OK,
        null,
        "No active parking transaction"
      );
    }

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      transaction,
      "Active transaction retrieved"
    );
  });

  /**
   * Get user's transaction history
   * GET /api/parking/history
   */
  static getTransactionHistory = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    const result = await ParkingCheckInOutService.getTransactionHistory(
      req.userId,
      {
        page,
        limit,
        status,
        startDate,
        endDate,
      }
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      result,
      "Transaction history retrieved"
    );
  });

  /**
   * Get transaction details
   * GET /api/parking/transaction/:transactionId
   */
  static getTransactionDetails = asyncHandler(async (req, res) => {
    const { transactionId } = req.params;

    const result = await ParkingCheckInOutService.getTransactionDetails(
      transactionId
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      result,
      "Transaction details retrieved"
    );
  });

  /**
   * Cancel a parking transaction (admin/emergency)
   * POST /api/parking/cancel/:transactionId
   */
  static cancelTransaction = asyncHandler(async (req, res) => {
    const { transactionId } = req.params;

    const transaction = await ParkingCheckInOutService.cancelTransaction(
      transactionId
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      transaction,
      "Transaction cancelled"
    );
  });

  /**
   * Get current parking status
   * GET /api/parking/status
   */
  static getParkingStatus = asyncHandler(async (req, res) => {
    const { ParkingSpot } = await import("../models/parkingSpot.model.js");
    const { PARKING_SPOT_STATUS } = await import("../constants/index.js");

    const stats = await ParkingSpot.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const statusMap = {
      [PARKING_SPOT_STATUS.AVAILABLE]: 0,
      [PARKING_SPOT_STATUS.OCCUPIED]: 0,
      [PARKING_SPOT_STATUS.RESERVED]: 0,
      [PARKING_SPOT_STATUS.MAINTENANCE]: 0,
    };

    stats.forEach((stat) => {
      statusMap[stat._id] = stat.count;
    });

    const total = Object.values(statusMap).reduce((a, b) => a + b, 0);
    const occupancyRate =
      total > 0 ? ((statusMap.occupied / total) * 100).toFixed(2) : 0;

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      {
        statusBreakdown: statusMap,
        total,
        occupancyRate: parseFloat(occupancyRate),
      },
      "Parking status retrieved"
    );
  });
}

export default ParkingCheckInOutController;
