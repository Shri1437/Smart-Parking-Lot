import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/index.js";
import VehicleService from "../services/vehicle.service.js";
import logger from "../utils/logger.js";

export class VehicleController {
  static registerVehicle = asyncHandler(async (req, res) => {
    const { registration, vehicleType, make, model, color, vin } = req.body;

    const vehicle = await VehicleService.registerVehicle({
      registration,
      vehicleType,
      make,
      model,
      color,
      owner: req.userId,
      metadata: {
        vin,
      },
    });

    return sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      vehicle,
      "Vehicle registered successfully"
    );
  });

  /**
   * Get user's vehicles
   * GET /api/vehicles/my-vehicles
   */
  static getMyVehicles = asyncHandler(async (req, res) => {
    const vehicles = await VehicleService.getVehiclesByOwner(req.userId);

    return sendSuccess(res, HTTP_STATUS.OK, {
      vehicles,
      count: vehicles.length,
    });
  });

  /**
   * Get vehicle by ID
   * GET /api/vehicles/:vehicleId
   */
  static getVehicleById = asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;

    const vehicle = await VehicleService.getVehicleById(vehicleId);

    return sendSuccess(res, HTTP_STATUS.OK, vehicle);
  });

  /**
   * Get vehicle by registration
   * GET /api/vehicles/registration/:registration
   */
  static getVehicleByRegistration = asyncHandler(async (req, res) => {
    const { registration } = req.params;

    const vehicle = await VehicleService.getVehicleByRegistration(registration);

    if (!vehicle) {
      return sendError(res, HTTP_STATUS.NOT_FOUND, "Vehicle not found");
    }

    return sendSuccess(res, HTTP_STATUS.OK, vehicle);
  });

  /**
   * Update vehicle
   * PUT /api/vehicles/:vehicleId
   */
  static updateVehicle = asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;
    const { make, model, color } = req.body;

    const vehicle = await VehicleService.updateVehicle(vehicleId, {
      make,
      model,
      color,
    });

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      vehicle,
      "Vehicle updated successfully"
    );
  });

  /**
   * Delete vehicle (soft delete)
   * DELETE /api/vehicles/:vehicleId
   */
  static deleteVehicle = asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;

    const vehicle = await VehicleService.deleteVehicle(vehicleId);

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      vehicle,
      "Vehicle deactivated successfully"
    );
  });

  /**
   * Get all vehicles (admin only, with pagination)
   * GET /api/vehicles/admin/all
   */
  static getAllVehicles = asyncHandler(async (req, res) => {
    const { Vehicle } = await import("../models/vehicle.model.js");

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const vehicles = await Vehicle.find({ isActive: true })
      .populate("owner", "-password")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Vehicle.countDocuments({ isActive: true });

    return sendSuccess(res, HTTP_STATUS.OK, {
      vehicles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  });
}

export default VehicleController;
