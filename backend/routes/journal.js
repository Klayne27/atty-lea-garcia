import express from "express";
import Journal from "../models/Journal.js";
import { requireJournalKey } from "../middleware/requireJournalKey.js";

const router = express.Router();

// Every journal route requires the secret key
router.use(requireJournalKey);

// ─── GET /api/journal  ── All entries, newest first ───────────────────────────
router.get("/", async (req, res) => {
  try {
    const entries = await Journal.find()
      .sort({ pinned: -1, updatedAt: -1 })
      .select("title body mood pinned images createdAt updatedAt");

    // Return a trimmed snippet so the sidebar doesn't fetch full bodies
    const list = entries.map((e) => ({
      _id: e._id,
      title: e.title,
      snippet: e.body ? e.body.replace(/<[^>]+>/g, "").slice(0, 120) : "",
      mood: e.mood,
      pinned: e.pinned,
      imageCount: e.images.length,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    }));

    res.json({ success: true, entries: list });
  } catch (err) {
    console.error("[Journal] GET / error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/journal/:id  ── Full entry ──────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const entry = await Journal.findById(req.params.id);
    if (!entry)
      return res.status(404).json({ success: false, message: "Entry not found." });
    res.json({ success: true, entry });
  } catch (err) {
    console.error("[Journal] GET /:id error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/journal  ── Create ─────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { title, body, images, mood } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: "Title is required." });
    }
    if (images && images.length > 8) {
      return res
        .status(400)
        .json({ success: false, message: "Maximum 8 images per entry." });
    }

    const entry = await Journal.create({
      title: title.trim(),
      body,
      images: images ?? [],
      mood: mood ?? "",
    });
    res.status(201).json({ success: true, entry });
  } catch (err) {
    console.error("[Journal] POST / error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/journal/:id  ── Update ───────────────────────────────────────
router.patch("/:id", async (req, res) => {
  try {
    const { title, body, images, mood } = req.body;

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({ success: false, message: "Title cannot be empty." });
    }
    if (images && images.length > 8) {
      return res
        .status(400)
        .json({ success: false, message: "Maximum 8 images per entry." });
    }

    const update = {};
    if (title !== undefined) update.title = title.trim();
    if (body !== undefined) update.body = body;
    if (images !== undefined) update.images = images;
    if (mood !== undefined) update.mood = mood;

    const entry = await Journal.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true },
    );

    if (!entry)
      return res.status(404).json({ success: false, message: "Entry not found." });
    res.json({ success: true, entry });
  } catch (err) {
    console.error("[Journal] PATCH /:id error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/journal/:id/pin  ── Toggle pin ────────────────────────────────
router.patch("/:id/pin", async (req, res) => {
  try {
    const entry = await Journal.findById(req.params.id);
    if (!entry)
      return res.status(404).json({ success: false, message: "Entry not found." });
    entry.pinned = !entry.pinned;
    await entry.save();
    res.json({ success: true, pinned: entry.pinned });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/journal/:id  ── Delete ──────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const entry = await Journal.findByIdAndDelete(req.params.id);
    if (!entry)
      return res.status(404).json({ success: false, message: "Entry not found." });
    // Note: images on Cloudinary are NOT deleted here — add Cloudinary SDK
    // cleanup in a real production scenario.
    res.json({ success: true, message: "Entry deleted." });
  } catch (err) {
    console.error("[Journal] DELETE /:id error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
