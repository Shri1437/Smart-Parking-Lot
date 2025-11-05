import { Vehicle } from "../models/vehicle.model.js";
import { ApiError } from "../utils/apiError.js";
import { HTTP_STATUS } from "../constants/index.js";
import logger from "../utils/logger.js";

export class VehicleService {
  static async registerVehicle(vehicleData) {
    try {
      // Check if vehicle already registered
      const existingVehicle = await Vehicle.findOne({
        registration: vehicleData.registration.toUpperCase(),
      });

      if (existingVehicle) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          "Vehicle with this registration already exists"
        );
      }

      const vehicle = new Vehicle(vehicleData);
      await vehicle.save();

      logger.info(`Vehicle registered: ${vehicle.registration}`);
      return vehicle.toObject();
    } catch (error) {
      logger.error(`Error registering vehicle: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get vehicle by ID
   *
   * @param {string} vehicleId - Vehicle ID
   * @returns {Promise<Object>} - Vehicle object
   */
  static async getVehicleById(vehicleId) {
    try {
      const vehicle = await Vehicle.findById(vehicleId).populate(
        "owner",
        "-password"
      );

      if (!vehicle) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
      }

      return vehicle.toObject();
    } catch (error) {
      logger.error(`Error fetching vehicle: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get vehicles by owner
   *
   * @param {string} userId - Owner user ID
   * @returns {Promise<Array>} - List of vehicles
   */
  static async getVehiclesByOwner(userId) {
    try {
      const vehicles = await Vehicle.find({ owner: userId, isActive: true });

      return vehicles.map((v) => v.toObject());
    } catch (error) {
      logger.error(`Error fetching vehicles: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get vehicle by registration
   *
   * @param {string} registration - Vehicle registration number
   * @returns {Promise<Object|null>} - Vehicle or null
   */
  static async getVehicleByRegistration(registration) {
    try {
      const vehicle = await Vehicle.findOne({
        registration: registration.toUpperCase(),
      });

      return vehicle ? vehicle.toObject() : null;
    } catch (error) {
      logger.error(`Error fetching vehicle by registration: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update vehicle
   *
   * @param {string} vehicleId - Vehicle ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} - Updated vehicle
   */
  static async updateVehicle(vehicleId, updateData) {
    try {
      const vehicle = await Vehicle.findByIdAndUpdate(vehicleId, updateData, {
        new: true,
        runValidators: true,
      });

      if (!vehicle) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
      }

      logger.info(`Vehicle updated: ${vehicle.registration}`);
      return vehicle.toObject();
    } catch (error) {
      logger.error(`Error updating vehicle: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete vehicle (soft delete)
   *
   * @param {string} vehicleId - Vehicle ID
   * @returns {Promise<Object>} - Deleted vehicle
   */
  static async deleteVehicle(vehicleId) {
    try {
      const vehicle = await Vehicle.findByIdAndUpdate(
        vehicleId,
        { isActive: false },
        { new: true }
      );

      if (!vehicle) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
      }

      logger.info(`Vehicle deactivated: ${vehicle.registration}`);
      return vehicle.toObject();
    } catch (error) {
      logger.error(`Error deleting vehicle: ${error.message}`);
      throw error;
    }
  }
}

export default VehicleService;
