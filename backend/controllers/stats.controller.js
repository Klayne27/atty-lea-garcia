import { getStats } from "../lib/helpers.js";
import Stats from "../models/Stats.js";

export const getChaStats = async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const forgiveWayne = async (req, res) => {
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
};

