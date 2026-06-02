import express from "express";
import multer from "multer";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

const router = express.Router();

// Pakai memory storage agar file bisa langsung diupload ke Supabase
import upload from "../middlewares/uploadMiddleware.js";

router.get("/", verifyToken, getProducts);
router.get("/:id", verifyToken, getProductById);
router.post("/", verifyToken, upload.single("image"), createProduct);
router.put("/:id", verifyToken, upload.single("image"), updateProduct);
router.delete("/:id", verifyToken, deleteProduct);

export default router;