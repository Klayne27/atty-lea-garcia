import mongoose from "mongoose";

const syllabusNodeSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    subjectSlug: {
      type: String,
      required: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SyllabusNode",
      default: null,
    },
    path: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    depth: { type: Number, required: true },
    order: { type: Number, required: true },
    label: { type: String, default: "" },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

// Fast descendant queries: { path: someAncestorId }
syllabusNodeSchema.index({ path: 1 });

// Fast subject tree fetch (ordered)
syllabusNodeSchema.index({ subjectId: 1, order: 1 });

// Fast completion stats aggregation per subject
syllabusNodeSchema.index({ subjectId: 1, completed: 1 });

// Fast per-subject section-level breakdown (for bar chart)
syllabusNodeSchema.index({ subjectId: 1, depth: 1, completed: 1 });

// Full-text search on title
syllabusNodeSchema.index({ title: "text" });

// Fast slug-based filtering (used by search route)
syllabusNodeSchema.index({ subjectSlug: 1 });

const SyllabusNode = mongoose.model("SyllabusNode", syllabusNodeSchema);
export default SyllabusNode;
