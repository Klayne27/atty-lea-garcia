import mongoose from "mongoose";

export const CoffeeClaimSchema = new mongoose.Schema({
  id: { type: String, required: true },
  claimedAt: { type: Date, default: Date.now },
  creditsSpent: { type: Number, default: 10 },
  label: { type: String, required: true }, // drink name
  emoji: { type: String, default: "☕" }, // optional emoji stored for display
  cupNumber: { type: Number, required: true }, // running cup count for this user
});
