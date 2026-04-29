import express from "express";
import { v4 as uuidv4 } from "uuid";
import Stats from "../models/Stats.js";
import Brief from "../models/Brief.js";

const router = express.Router();

const CREDITS_PER_CUP = 10;

// ─── Helper ────────────────────────────────────────────────────────────────────
// const getStats = async () => {
//   let stats = await Stats.findOne({ userId: "future-attorney-cha" });
//   if (!stats) stats = await Stats.create({ userId: "future-attorney-cha" });
//   return stats;
// };

// // ─── STATS ─────────────────────────────────────────────────────────────────────
// router.get("/stats", async (req, res) => {
//   try {
//     const stats = await getStats();
//     res.json({ success: true, stats });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// ─── DOCKET ───────────────────────────────────────────────────────────────────
// router.get("/docket", async (req, res) => {
//   try {
//     const stats = await getStats();
//     res.json({ success: true, docket: stats.docket });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// router.post("/docket", async (req, res) => {
//   try {
//     const { title, priority } = req.body;
//     const stats = await getStats();
//     const newItem = {
//       id: uuidv4(),
//       title,
//       caseNumber: `CUSTOM-${Date.now()}`,
//       completed: false,
//       priority: priority || "MEDIUM",
//     };
//     stats.docket.push(newItem);
//     await stats.save();

//     res.status(201).json({ success: true, item: newItem, docket: stats.docket });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// router.patch("/docket/:id", async (req, res) => {
//   try {
//     const stats = await getStats();
//     const item = stats.docket.find((d) => d.id === req.params.id);
//     if (!item) return res.status(404).json({ success: false, message: "Item not found" });

//     item.completed = !item.completed;
//     item.completedAt = item.completed ? new Date() : null;
//     await stats.save();

//     res.json({ success: true, item, docket: stats.docket });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// router.delete("/docket/:id", async (req, res) => {
//   try {
//     const stats = await getStats();
//     stats.docket = stats.docket.filter((d) => d.id !== req.params.id);
//     await stats.save();
//     res.json({ success: true, docket: stats.docket });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });


// ─── COFFEE CLAIM ─────────────────────────────────────────────────────────────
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
router.post("/stats/forgiveness", async (req, res) => {
  try {
    const stats = await getStats();
    stats.forgivenessStatus = "GRANTED";
    stats.forgivenessGrantedAt = new Date();
    await stats.save();

    res.json({
      success: true,
      forgivenessStatus: stats.forgivenessStatus,
      message: "Motion GRANTED. The court accepts this peace offering.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── AMICUS BRIEFS ────────────────────────────────────────────────────────────
router.get("/briefs", async (req, res) => {
  try {
    const briefs = await Brief.find().sort({ createdAt: -1 });
    res.json({ success: true, briefs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/briefs", async (req, res) => {
  try {
    const { author, role, text, accent } = req.body;
    const brief = await Brief.create({ author, role, text, accent });


    res.status(201).json({ success: true, brief });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete("/briefs/:id", async (req, res) => {
  try {
    const brief = await Brief.findByIdAndDelete(req.params.id);
    if (!brief)
      return res.status(404).json({ success: false, message: "Brief not found" });


    res.json({ success: true, message: "Brief stricken from the record." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
