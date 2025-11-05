import express from "express";
import userRoutes from "./user.routes.js";
import vehicleRoutes from "./vehicle.routes.js";
import parkingRoutes from "./parking.routes.js";

const router = express.Router();

router.use("/users", userRoutes);
router.use("/vehicles", vehicleRoutes);
router.use("/parking", parkingRoutes);

router.get("/health", (req, res) => {
  return res.status(200).json({
    status: "OK",
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});

export default router;
