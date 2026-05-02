import mongoose from "mongoose";

export const CoffeeClaimSchema = new mongoose.Schema({
  id: { type: String, required: true },
  claimedAt: { type: Date, default: Date.now },
  creditsSpent: { type: Number, default: 10 },
  label: { type: String, required: true },
  emoji: { type: String, default: "☕" },
  cupNumber: { type: Number, required: true },
  notes: { type: String, default: "" },
});
