import mongoose from "mongoose";

const BriefSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true },
    role: { type: String, default: "Friend of the Court", trim: true },
    text: { type: String, required: true, trim: true },
    accent: { type: String, default: "rgba(201,168,76,0.75)" },
  },
  { timestamps: true }, // gives us createdAt / updatedAt automatically
);

const Brief = mongoose.model("Brief", BriefSchema);
export default Brief;
