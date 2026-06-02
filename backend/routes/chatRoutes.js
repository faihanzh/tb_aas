import express from "express";

import { verifyToken } from "../middlewares/verifyToken.js";

import {
  chatConsultation,
  getConsultations,
} from "../controllers/chatController.js";

const router = express.Router();

router.post(
  "/consultation",
  verifyToken,
  chatConsultation
);

router.get(
  "/consultations",
  verifyToken,
  getConsultations
);

export default router;