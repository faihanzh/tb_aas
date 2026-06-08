import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
import {
  getPlatformStats,
  getAllUsers,
  getUserDetail,
  updateUserRole,
  deleteUser,
  getAllTransactions,
  getAllProducts
} from "../controllers/adminController.js";

const router = express.Router();

// Semua route admin wajib login + minimal role admin
const isAdmin = [verifyToken, roleMiddleware("admin", "super_admin")];
const isSuperAdmin = [verifyToken, roleMiddleware("super_admin")];


// ── Admin & SuperAdmin ──────────────────────────
router.get("/stats", isAdmin, getPlatformStats);
router.get("/users", isAdmin, getAllUsers);
router.get("/users/:id", isAdmin, getUserDetail);
router.get("/transactions", verifyToken, isAdmin, roleMiddleware("admin","super_admin"), getAllTransactions);
// router.get("/transactions", verifyToken, isAdmin, roleMiddleware(["admin","super_admin"]), getAllTransactions);
router.get("/products",     isAdmin,      getAllProducts);

// ── SuperAdmin only ─────────────────────────────
router.patch("/users/:id/role", isSuperAdmin, updateUserRole);
router.delete("/users/:id", isSuperAdmin, deleteUser);

export default router;