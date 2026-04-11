import express from "express";
import { v4 as uuidv4 } from "uuid";
import Interaction from "../models/Interaction.js";
import Stats from "../models/Stats.js";

const router = express.Router();

// Helper: Get or create stats doc
const getStats = async () => {
  let stats = await Stats.findOne({ userId: "future-attorney-1" });
  if (!stats) {
    stats = await Stats.create({ userId: "future-attorney-1" });
  }
  return stats;
};

// ─── INTERACTIONS ──────────────────────────────────────────────────────────────

// POST /api/interactions - Log an interaction
router.post("/interactions", async (req, res) => {
  try {
    const { type, metadata, sessionId } = req.body;

    const interaction = await Interaction.create({
      type,
      metadata: metadata || {},
      sessionId: sessionId || null,
      timestamp: new Date(),
    });

    // Side effects based on type
    const stats = await getStats();

    if (type === "PAGE_VISIT") {
      stats.totalPageVisits += 1;
      stats.lastVisit = new Date();
    }
    if (type === "OBJECTION_CLICKED") {
      stats.totalObjectionClicks += 1;
    }
    if (type === "FORGIVENESS_GRANTED") {
      stats.forgivenessStatus = "GRANTED";
      stats.forgivenessGrantedAt = new Date();
    }

    await stats.save();

    res.status(201).json({ success: true, interaction });
  } catch (error) {
    console.error("Interaction error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/interactions - Get all interactions (admin)
router.get("/interactions", async (req, res) => {
  try {
    const { type, limit = 50, skip = 0 } = req.query;
    const filter = type ? { type } : {};

    const interactions = await Interaction.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Interaction.countDocuments(filter);

    res.json({ success: true, interactions, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── DOCKET ──────────────────────────────────────────────────────────────────

// GET /api/docket - Get the docket
router.get("/docket", async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/docket - Add a docket item
router.post("/docket", async (req, res) => {
  try {
    const { title, priority } = req.body;
    const stats = await getStats();

    const newItem = {
      id: uuidv4(),
      title,
      caseNumber: `CUSTOM-${Date.now()}`,
      completed: false,
      priority: priority || "MEDIUM",
    };

    stats.docket.push(newItem);
    await stats.save();

    await Interaction.create({
      type: "DOCKET_ITEM_ADDED",
      metadata: { title, itemId: newItem.id },
    });

    res.status(201).json({ success: true, item: newItem, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/docket/:id - Toggle docket item
router.patch("/docket/:id", async (req, res) => {
  try {
    const stats = await getStats();
    const item = stats.docket.find((d) => d.id === req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date() : null;

    await stats.save();

    if (item.completed) {
      await Interaction.create({
        type: "DOCKET_ITEM_COMPLETED",
        metadata: { title: item.title, itemId: item.id },
      });
    }

    res.json({ success: true, item, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/docket/:id - Remove docket item
router.delete("/docket/:id", async (req, res) => {
  try {
    const stats = await getStats();
    stats.docket = stats.docket.filter((d) => d.id !== req.params.id);
    await stats.save();
    res.json({ success: true, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── STATS ────────────────────────────────────────────────────────────────────

// GET /api/stats - Get stats
router.get("/stats", async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/stats/coffee - Update coffee credits
router.patch("/stats/coffee", async (req, res) => {
  try {
    const { credits } = req.body;
    const stats = await getStats();
    stats.coffeeCredits = credits;
    await stats.save();
    res.json({ success: true, coffeeCredits: stats.coffeeCredits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/stats/forgiveness - Grant forgiveness
router.post("/stats/forgiveness", async (req, res) => {
  try {
    const stats = await getStats();
    stats.forgivenessStatus = "GRANTED";
    stats.forgivenessGrantedAt = new Date();
    await stats.save();

    await Interaction.create({
      type: "FORGIVENESS_GRANTED",
      metadata: { grantedAt: stats.forgivenessGrantedAt },
    });

    res.json({
      success: true,
      forgivenessStatus: stats.forgivenessStatus,
      message: "Motion GRANTED. The court accepts this peace offering.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── ADMIN VIEW ───────────────────────────────────────────────────────────────

// GET /api/admin/summary - Full summary for dev view
router.get("/admin/summary", async (req, res) => {
  try {
    const stats = await getStats();

    // Aggregate interaction counts by type
    const interactionCounts = await Interaction.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent interactions
    const recentInteractions = await Interaction.find().sort({ timestamp: -1 }).limit(20);

    // Objection timeline
    const objectionTimeline = await Interaction.find({ type: "OBJECTION_CLICKED" })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("timestamp metadata");

    // Visit timestamps
    const visitTimestamps = await Interaction.find({ type: "PAGE_VISIT" })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("timestamp sessionId");

    const completedDocket = stats.docket.filter((d) => d.completed).length;
    const totalDocket = stats.docket.length;

    res.json({
      success: true,
      summary: {
        overview: {
          totalPageVisits: stats.totalPageVisits,
          totalObjectionClicks: stats.totalObjectionClicks,
          coffeeCredits: stats.coffeeCredits,
          forgivenessStatus: stats.forgivenessStatus,
          forgivenessGrantedAt: stats.forgivenessGrantedAt,
          lastVisit: stats.lastVisit,
          docketProgress: `${completedDocket}/${totalDocket} cases resolved`,
        },
        interactionBreakdown: interactionCounts,
        recentInteractions,
        objectionTimeline,
        visitTimestamps,
        docket: stats.docket,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;