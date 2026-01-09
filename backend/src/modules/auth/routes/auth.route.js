import express from "express";
import { authController } from "../controllers/auth.controller.js";
import { verifyAuth } from "../../../shared/middleware/Auth.middleware.js";

const router = express.Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes
router.get("/profile", verifyAuth, authController.getProfile);
router.put("/profile", verifyAuth, authController.updateProfile);
router.post("/change-password", verifyAuth, authController.changePassword);

// Admin only routes (optional - for later)
router.get("/users", verifyAuth, authController.getAllUsers);
router.put("/users/:id/deactivate", verifyAuth, authController.deactivateUser);

export default router;
