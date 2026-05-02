import mongoose from "mongoose";

/**
 * Flashcard
 *
 * `path` mirrors the linked SyllabusNode's path array.
 * This lets us do fast "give me all cards for this topic AND its descendants"
 * with a single { path: targetNodeId } query — same pattern as SyllabusNode.
 *
 * `nodeTitle` / `subjectSlug` are denormalized so card lists can be rendered
 * without a join, and so the FlashcardHub can show breadcrumbs cheaply.
 */
const flashcardSchema = new mongoose.Schema(
  {
    front: { type: String, required: true, trim: true },
    back:  { type: String, required: true, trim: true },

    nodeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SyllabusNode",
      required: true,
      // index: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      // index: true,
    },

    // Mirrors SyllabusNode.path — enables O(1) descendant card lookup
    path: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },

    // Denormalized display fields
    nodeTitle:   { type: String, default: "" },
    subjectSlug: { type: String, default: "" },
  },
  { timestamps: true }
);

// Core query: all cards AT or UNDER a given node
// { $or: [{ nodeId: X }, { path: X }] }
flashcardSchema.index({ nodeId: 1 });
flashcardSchema.index({ path: 1 });
flashcardSchema.index({ subjectId: 1 });

const Flashcard = mongoose.model("Flashcard", flashcardSchema);
export default Flashcard;


