import Stats from "../models/Stats.js";

export const getStats = async () => {
  let stats = await Stats.findOne({ userId: "future-attorney-1" });
  if (!stats) stats = await Stats.create({ userId: "future-attorney-1" });
  return stats;
};
