import { Router } from "express";
import {
  createFlashcard,
  getCardsForNode,
  getCardsBySubject,
  updateFlashcard,
  deleteFlashcard,
  countCardsForNode,
} from "../controllers/flashcard.controller.js";

const router = Router();

// Specific paths must come before the generic "/:id" ones
router.post("/", createFlashcard);
router.get("/for-node/:nodeId", getCardsForNode);
router.get("/count-for-node/:nodeId", countCardsForNode);
router.get("/", getCardsBySubject);
router.patch("/:id", updateFlashcard);
router.delete("/:id", deleteFlashcard);

export default router;
