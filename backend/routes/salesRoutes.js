import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  createSale,
  getSales,
  getSalesSummary,
  getSaleById,
  deleteSale,
} from "../controllers/salesController.js";

const router = express.Router();

router.get("/summary", verifyToken, getSalesSummary);  // harus di atas /:id
router.get("/", verifyToken, getSales);
router.get("/:id", verifyToken, getSaleById);
router.post("/", verifyToken, createSale);
router.delete("/:id", verifyToken, deleteSale);

export default router;