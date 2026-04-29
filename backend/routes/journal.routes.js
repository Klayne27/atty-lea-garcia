import { Router } from "express";
import { requireJournalKey } from "../middleware/requireJournalKey.js";
import {
  createJournalEntry,
  deleteJournalEntry,
  getAllJournalEntries,
  getJournalEntryDetail,
  togglePinJournalEntry,
  updateJournalEntry,
} from "../controllers/journal.controller.js";

const router = Router();

router.get("/", requireJournalKey, getAllJournalEntries);
router.get("/:id", requireJournalKey, getJournalEntryDetail);
router.post("/", requireJournalKey, createJournalEntry);
router.patch("/:id", requireJournalKey, updateJournalEntry);
router.patch("/:id/pin", requireJournalKey, togglePinJournalEntry);
router.delete("/:id", requireJournalKey, deleteJournalEntry);

export default router;
