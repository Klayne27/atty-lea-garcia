import express from "express";
import { v4 as uuidv4 } from "uuid";
import Interaction from "../models/Interaction.js";
import Stats from "../models/Stats.js";
import Brief from "../models/Brief.js"; // ← new

const router = express.Router();

const CREDITS_PER_CUP = 10;

// ─── Helper ────────────────────────────────────────────────────────────────────
const getStats = async () => {
  let stats = await Stats.findOne({ userId: "future-attorney-cha" });
  if (!stats) stats = await Stats.create({ userId: "future-attorney-cha" });
  return stats;
};

// ─── INTERACTIONS ──────────────────────────────────────────────────────────────

// POST /api/interactions
router.post("/interactions", async (req, res) => {
  try {
    const { type, metadata, sessionId } = req.body;

    const interaction = await Interaction.create({
      type,
      metadata: metadata || {},
      sessionId: sessionId || null,
      timestamp: new Date(),
    });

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

// GET /api/interactions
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

// ─── DOCKET ───────────────────────────────────────────────────────────────────

// GET /api/docket
router.get("/docket", async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/docket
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

// PATCH /api/docket/:id
router.patch("/docket/:id", async (req, res) => {
  try {
    const stats = await getStats();
    const item = stats.docket.find((d) => d.id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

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

// DELETE /api/docket/:id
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

// ─── STATS ─────────────────────────────────────────────────────────────────────

// GET /api/stats
router.get("/stats", async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/stats/coffee  —  raw credit sync (used by timer stop)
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

// ─── COFFEE CLAIM ─────────────────────────────────────────────────────────────

// POST /api/stats/coffee/claim
router.post("/stats/coffee/claim", async (req, res) => {
  try {
    const { label = "Classic Espresso", emoji = "☕" } = req.body;
    const stats = await getStats();

    if (stats.coffeeCredits < CREDITS_PER_CUP) {
      return res.status(400).json({
        success: false,
        message: `Not enough credits. Need ${CREDITS_PER_CUP}, have ${stats.coffeeCredits}.`,
        coffeeCredits: stats.coffeeCredits,
      });
    }

    stats.coffeeCredits -= CREDITS_PER_CUP;
    stats.claimedCups = (stats.claimedCups || 0) + 1;

    const claim = {
      id: `claim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      claimedAt: new Date(),
      creditsSpent: CREDITS_PER_CUP,
      label,
      emoji,
      cupNumber: stats.claimedCups,
    };

    stats.coffeeClaimHistory.unshift(claim);
    await stats.save();

    await Interaction.create({
      type: "COFFEE_CLAIMED",
      metadata: {
        drink: label,
        emoji,
        cupNumber: stats.claimedCups,
        creditsSpent: CREDITS_PER_CUP,
        remainingCredits: stats.coffeeCredits,
      },
    });

    res.status(201).json({
      success: true,
      claim,
      coffeeCredits: stats.coffeeCredits,
      claimedCups: stats.claimedCups,
      message: `Enjoy your ${label}. Well earned, Counselor.`,
    });
  } catch (error) {
    console.error("Claim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/stats/coffee/claims  —  paginated claim history
router.get("/stats/coffee/claims", async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const stats = await getStats();
    const history = stats.coffeeClaimHistory.slice(0, parseInt(limit));
    res.json({
      success: true,
      claimedCups: stats.claimedCups,
      history,
      total: stats.coffeeClaimHistory.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── FORGIVENESS ──────────────────────────────────────────────────────────────

// POST /api/stats/forgiveness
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

// ─── ADMIN ────────────────────────────────────────────────────────────────────

// GET /api/admin/summary
router.get("/admin/summary", async (req, res) => {
  try {
    const stats = await getStats();

    const interactionCounts = await Interaction.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const recentInteractions = await Interaction.find().sort({ timestamp: -1 }).limit(20);

    const objectionTimeline = await Interaction.find({ type: "OBJECTION_CLICKED" })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("timestamp metadata");

    const visitTimestamps = await Interaction.find({ type: "PAGE_VISIT" })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("timestamp sessionId");

    const coffeeClaimTimeline = await Interaction.find({ type: "COFFEE_CLAIMED" })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("timestamp metadata");

    const completedDocket = stats.docket.filter((d) => d.completed).length;
    const totalDocket = stats.docket.length;

    res.json({
      success: true,
      summary: {
        overview: {
          totalPageVisits: stats.totalPageVisits,
          totalObjectionClicks: stats.totalObjectionClicks,
          coffeeCredits: stats.coffeeCredits,
          claimedCups: stats.claimedCups,
          forgivenessStatus: stats.forgivenessStatus,
          forgivenessGrantedAt: stats.forgivenessGrantedAt,
          lastVisit: stats.lastVisit,
          docketProgress: `${completedDocket}/${totalDocket} cases resolved`,
        },
        interactionBreakdown: interactionCounts,
        recentInteractions,
        objectionTimeline,
        visitTimestamps,
        coffeeClaimTimeline,
        docket: stats.docket,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── AMICUS BRIEFS ────────────────────────────────────────────────────────────

// GET /api/briefs — newest first
router.get("/briefs", async (req, res) => {
  try {
    const briefs = await Brief.find().sort({ createdAt: -1 });
    res.json({ success: true, briefs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/briefs — file a new brief
router.post("/briefs", async (req, res) => {
  try {
    const { author, role, text, accent } = req.body;
    const brief = await Brief.create({ author, role, text, accent });

    await Interaction.create({
      type: "AMICUS_BRIEF_FILED",
      metadata: { author: brief.author, briefId: brief._id },
    });

    res.status(201).json({ success: true, brief });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/briefs/:id — strike a brief from the record
router.delete("/briefs/:id", async (req, res) => {
  try {
    const brief = await Brief.findByIdAndDelete(req.params.id);
    if (!brief)
      return res.status(404).json({ success: false, message: "Brief not found" });

    await Interaction.create({
      type: "AMICUS_BRIEF_DELETED",
      metadata: { author: brief.author, briefId: brief._id },
    });

    res.json({ success: true, message: "Brief stricken from the record." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
