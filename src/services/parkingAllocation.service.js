import { ParkingSpot } from "../models/parkingSpot.model.js";
import { PARKING_SPOT_STATUS, VEHICLE_SIZE } from "../constants/index.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";
import logger from "../utils/logger.js";

export class ParkingAllocationService {
  static async allocateSpot(vehicleType, options = {}) {
    const vehicleSize = VEHICLE_SIZE[vehicleType];

    if (!vehicleSize) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Invalid vehicle type: ${vehicleType}`
      );
    }

    try {
      // Priority 1: Find exact fit spots (prefer lower levels)
      let availableSpot = await ParkingSpot.findOne({
        status: PARKING_SPOT_STATUS.AVAILABLE,
        spotSize: vehicleSize,
        isAccessible: options.isAccessible || false,
        isCharging: options.isCharging || false,
      })
        .sort({ level: 1, zone: 1 }) // Prioritize lower levels
        .lean();

      // Priority 2: If no exact fit, find larger spots
      if (!availableSpot) {
        availableSpot = await ParkingSpot.findOne({
          status: PARKING_SPOT_STATUS.AVAILABLE,
          spotSize: { $gt: vehicleSize },
          isAccessible: options.isAccessible || false,
          isCharging: options.isCharging || false,
        })
          .sort({ level: 1, spotSize: 1, zone: 1 }) // Prioritize lower levels and smallest available larger spot
          .lean();
      }

      if (!availableSpot) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          "No available parking spots for this vehicle type"
        );
      }

      logger.info(
        `Parking spot allocated: ${availableSpot.spotNumber} for ${vehicleType}`
      );
      return availableSpot;
    } catch (error) {
      logger.error(`Error allocating parking spot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get available spots by criteria
   * Useful for showing real-time availability to users
   *
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>} - List of available spots
   */
  static async getAvailableSpots(filters = {}) {
    const query = {
      status: PARKING_SPOT_STATUS.AVAILABLE,
    };

    if (filters.level !== undefined) {
      query.level = filters.level;
    }

    if (filters.zone) {
      query.zone = filters.zone;
    }

    if (filters.minSpotSize) {
      query.spotSize = { $gte: filters.minSpotSize };
    }

    if (filters.maxSpotSize) {
      query.spotSize = query.spotSize || {};
      query.spotSize.$lte = filters.maxSpotSize;
    }

    if (filters.isAccessible) {
      query.isAccessible = true;
    }

    if (filters.isCharging) {
      query.isCharging = true;
    }

    try {
      const spots = await ParkingSpot.find(query)
        .sort({ level: 1, zone: 1 })
        .lean();

      return spots;
    } catch (error) {
      logger.error(`Error fetching available spots: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get parking lot statistics
   *
   * @returns {Promise<Object>} - Statistics about parking lot
   */
  static async getParkingStatistics() {
    try {
      const stats = await ParkingSpot.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: null,
            statuses: { $push: { status: "$_id", count: "$count" } },
            total: { $sum: "$count" },
          },
        },
      ]);

      const occupancyStats = await ParkingSpot.aggregate([
        {
          $group: {
            _id: "$level",
            occupied: {
              $sum: {
                $cond: [
                  { $eq: ["$status", PARKING_SPOT_STATUS.OCCUPIED] },
                  1,
                  0,
                ],
              },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      return {
        statusSummary: stats[0]?.statuses || [],
        totalSpots: stats[0]?.total || 0,
        occupancyByLevel: occupancyStats,
      };
    } catch (error) {
      logger.error(`Error fetching parking statistics: ${error.message}`);
      throw error;
    }
  }

  /**
   * Reserve a spot (for pre-booking)
   *
   * @param {string} spotId - ID of spot to reserve
   * @param {Object} reservationData - Reservation details
   * @returns {Promise<Object>} - Reserved spot
   */
  static async reserveSpot(spotId, reservationData) {
    try {
      const spot = await ParkingSpot.findByIdAndUpdate(
        spotId,
        {
          status: PARKING_SPOT_STATUS.RESERVED,
        },
        { new: true }
      );

      if (!spot) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Parking spot not found");
      }

      logger.info(`Parking spot reserved: ${spot.spotNumber}`);
      return spot;
    } catch (error) {
      logger.error(`Error reserving parking spot: ${error.message}`);
      throw error;
    }
  }
}

export default ParkingAllocationService;
