import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/index.js";
import ParkingAllocationService from "../services/parkingAllocation.service.js";
import logger from "../utils/logger.js";

export class ParkingAllocationController {
  static getAvailableSpots = asyncHandler(async (req, res) => {
    const filters = {
      level: req.query.level ? parseInt(req.query.level) : undefined,
      zone: req.query.zone,
      minSpotSize: req.query.minSpotSize
        ? parseInt(req.query.minSpotSize)
        : undefined,
      maxSpotSize: req.query.maxSpotSize
        ? parseInt(req.query.maxSpotSize)
        : undefined,
      isAccessible: req.query.isAccessible === "true",
      isCharging: req.query.isCharging === "true",
    };

    const spots = await ParkingAllocationService.getAvailableSpots(filters);

    return sendSuccess(res, HTTP_STATUS.OK, {
      availableSpots: spots,
      count: spots.length,
    });
  });

  /**
   * Get parking lot statistics and occupancy info
   */
  static getParkingStatistics = asyncHandler(async (req, res) => {
    const stats = await ParkingAllocationService.getParkingStatistics();

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      stats,
      "Parking statistics retrieved successfully"
    );
  });

  /**
   * Reserve a parking spot
   */
  static reserveSpot = asyncHandler(async (req, res) => {
    const { spotId } = req.params;
    const reservationData = req.body;

    const reservedSpot = await ParkingAllocationService.reserveSpot(
      spotId,
      reservationData
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      reservedSpot,
      "Parking spot reserved successfully"
    );
  });

  /**
   * Get all parking spots (admin only, with pagination)
   */
  static getAllParkingSpots = asyncHandler(async (req, res) => {
    const { ParkingSpot } = await import("../models/parkingSpot.model.js");

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const spots = await ParkingSpot.find()
      .sort({ level: 1, zone: 1 })
      .skip(skip)
      .limit(limit);

    const total = await ParkingSpot.countDocuments();

    return sendSuccess(res, HTTP_STATUS.OK, {
      spots,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  });
}

export default ParkingAllocationController;
