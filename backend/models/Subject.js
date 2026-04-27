import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    color: { type: String, required: true },
    order: { type: Number, required: true, index: true },
    icon: { type: String, default: "scale" },
  },
  { timestamps: true },
);

const Subject = mongoose.model("Subject", subjectSchema);
export default Subject;
