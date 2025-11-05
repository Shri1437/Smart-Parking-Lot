import express from "express";
import ParkingCheckInOutController from "../controllers/parkingCheckInOut.controller.js";
import ParkingAllocationController from "../controllers/parkingAllocation.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { adminOnly, attendantOrAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

//  Public Routes (no authentication required)
//  Real-time availability information

router.get(
  "/availability/statistics",
  ParkingAllocationController.getParkingStatistics
);

//  Protected Routes (authentication required)

router.use(authMiddleware);

// Check-In / Check-Out Operations
router.post("/check-in", ParkingCheckInOutController.checkIn);
router.post("/check-out/:transactionId", ParkingCheckInOutController.checkOut);

// Transaction Management

router.get(
  "/active/:vehicleId",
  ParkingCheckInOutController.getActiveTransaction
);

router.get("/history", ParkingCheckInOutController.getTransactionHistory);

router.get(
  "/transaction/:transactionId",
  ParkingCheckInOutController.getTransactionDetails
);

//  Real-time Status

router.get("/status", ParkingCheckInOutController.getParkingStatus);

// Availability Routes

router.get(
  "/availability/spots",
  ParkingAllocationController.getAvailableSpots
);

// Admin/Attendant Routes

router.use(attendantOrAdmin);

router.post(
  "/cancel/:transactionId",
  ParkingCheckInOutController.cancelTransaction
);

router.post("/reserve/:spotId", ParkingAllocationController.reserveSpot);

// Admin Routes Only

router.use(adminOnly);

router.get("/admin/all-spots", ParkingAllocationController.getAllParkingSpots);

export default router;
