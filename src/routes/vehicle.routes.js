import express from "express";
import VehicleController from "../controllers/vehicle.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { adminOnly } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/register", VehicleController.registerVehicle);
router.get("/my-vehicles", VehicleController.getMyVehicles);
router.get("/:vehicleId", VehicleController.getVehicleById);
router.put("/:vehicleId", VehicleController.updateVehicle);
router.delete("/:vehicleId", VehicleController.deleteVehicle);

/**
 * Public lookup (no auth required for reading registration)
 * Can be made public or restricted based on privacy requirements
 */
router.get(
  "/registration/:registration",
  VehicleController.getVehicleByRegistration
);

/**
 * Admin Routes
 */
router.use(adminOnly);

router.get("/admin/all", VehicleController.getAllVehicles);

export default router;
