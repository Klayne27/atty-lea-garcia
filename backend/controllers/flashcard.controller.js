import mongoose from "mongoose";
import Flashcard from "../models/Flashcard.js";
import SyllabusNode from "../models/SyllabusNode.js";

// ─── POST /api/flashcards ─────────────────────────────────────────────────────
// Create a new flashcard linked to a syllabus node.
// The client sends { front, back, nodeId, subjectId }.
// We enrich it with path / nodeTitle / subjectSlug from the node document.
export async function createFlashcard(req, res) {
  try {
    const { front, back, nodeId, subjectId } = req.body;

    if (!front?.trim() || !back?.trim() || !nodeId || !subjectId) {
      return res.status(400).json({ message: "front, back, nodeId and subjectId are required." });
    }

    // Fetch the linked node so we can copy its path + title
    const node = await SyllabusNode.findById(nodeId).lean();
    if (!node) return res.status(404).json({ message: "SyllabusNode not found." });

    const card = await Flashcard.create({
      front: front.trim(),
      back:  back.trim(),
      nodeId,
      subjectId,
      path:        node.path ?? [],
      nodeTitle:   node.title,
      subjectSlug: node.subjectSlug,
    });

    res.status(201).json({ card });
  } catch (err) {
    console.error("createFlashcard error:", err);
    res.status(500).json({ message: "Failed to create flashcard." });
  }
}

// ─── GET /api/flashcards/for-node/:nodeId ─────────────────────────────────────
// Returns every card AT the node OR in any of its descendants.
// Implements the "recursive inheritance" requirement:
//   • cards where nodeId === target  (directly linked)
//   • cards where path contains target  (linked to a descendant)
export async function getCardsForNode(req, res) {
  try {
    const { nodeId } = req.params;
    const objectId = new mongoose.Types.ObjectId(nodeId);

    const cards = await Flashcard.find({
      $or: [
        { nodeId: objectId },
        { path:   objectId },
      ],
    })
      .sort({ createdAt: 1 })
      .lean();

    res.json({ cards, count: cards.length });
  } catch (err) {
    console.error("getCardsForNode error:", err);
    res.status(500).json({ message: "Failed to fetch cards." });
  }
}

// ─── GET /api/flashcards?subjectId= ──────────────────────────────────────────
// All cards for a subject (used by the hub overview grid).
export async function getCardsBySubject(req, res) {
  try {
    const { subjectId } = req.query;
    if (!subjectId) return res.status(400).json({ message: "subjectId required." });

    const cards = await Flashcard.find({ subjectId })
      .sort({ nodeId: 1, createdAt: 1 })
      .lean();

    res.json({ cards, count: cards.length });
  } catch (err) {
    console.error("getCardsBySubject error:", err);
    res.status(500).json({ message: "Failed to fetch cards." });
  }
}

// ─── PATCH /api/flashcards/:id ────────────────────────────────────────────────
// flashcardController.js — updateFlashcard
export async function updateFlashcard(req, res) {
  try {
    const { id } = req.params;
    const { front, back } = req.body;

    const updates = {};
    if (front !== undefined) updates.front = front.trim();
    if (back !== undefined) updates.back = back.trim();

    if (!Object.keys(updates).length)
      return res.status(400).json({ message: "Nothing to update." });

    const card = await Flashcard.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!card) return res.status(404).json({ message: "Card not found." });
    res.json({ card });
  } catch (err) {
    console.error("updateFlashcard error:", err);
    res.status(500).json({ message: "Failed to update flashcard." });
  }
}

// ─── DELETE /api/flashcards/:id ───────────────────────────────────────────────
export async function deleteFlashcard(req, res) {
  try {
    const { id } = req.params;
    const card = await Flashcard.findByIdAndDelete(id).lean();
    if (!card) return res.status(404).json({ message: "Card not found." });
    res.json({ success: true });
  } catch (err) {
    console.error("deleteFlashcard error:", err);
    res.status(500).json({ message: "Failed to delete flashcard." });
  }
}

// ─── GET /api/flashcards/count-for-node/:nodeId ───────────────────────────────
// Lightweight count-only endpoint for the hub topic picker badge.
export async function countCardsForNode(req, res) {
  try {
    const { nodeId } = req.params;
    const objectId = new mongoose.Types.ObjectId(nodeId);

    const count = await Flashcard.countDocuments({
      $or: [{ nodeId: objectId }, { path: objectId }],
    });

    res.json({ count });
  } catch (err) {
    console.error("countCardsForNode error:", err);
    res.status(500).json({ message: "Failed to count cards." });
  }
}