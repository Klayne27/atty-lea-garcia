import Stats from "../models/Stats.js";

export const getStats = async () => {
  let stats = await Stats.findOne({ userId: "future-attorney-cha" });
  if (!stats) stats = await Stats.create({ userId: "future-attorney-cha" });
  return stats;
};
