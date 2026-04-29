import mongoose from "mongoose"

export const DocketSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  caseNumber: { type: String },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  priority: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
    default: "MEDIUM",
  },
  createdAt: { type: Date, default: Date.now },
});