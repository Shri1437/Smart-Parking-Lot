import express from "express";
import UserController from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { adminOnly } from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/register", UserController.register);
router.post("/login", UserController.login);

router.use(authMiddleware);

router.get("/profile", UserController.getProfile);
router.put("/profile", UserController.updateProfile);
router.post("/change-password", UserController.changePassword);

/**
 * Admin Routes
 */
router.use(adminOnly);

router.get("/", UserController.getAllUsers);
router.get("/:userId", UserController.getUserById);
router.delete("/:userId", UserController.deleteUser);

export default router;
