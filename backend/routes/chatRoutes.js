import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  saveBusinessIdea,
  getBusinessIdeas,
  deleteBusinessIdea,
  chatConsultation,
  getConsultations,
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/consultation", verifyToken, chatConsultation);
router.get("/consultations", verifyToken, getConsultations);
router.post("/ideas", verifyToken, saveBusinessIdea);
router.get("/ideas", verifyToken, getBusinessIdeas);
router.delete("/ideas/:id", verifyToken, deleteBusinessIdea);

export default router;