import { getStats } from "../lib/helpers";
import Stats from "../models/Stats";

export const getChaStats = async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
