import mongoose from "mongoose";

const ImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const JournalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      default: "",
    },
    images: {
      type: [ImageSchema],
      validate: {
        validator: (arr) => arr.length <= 9,
        message: "A journal entry may contain at most 9 images.",
      },
      default: [],
    },
    mood: {
      type: String,
      enum: [
        "reflective",
        "grateful",
        "determined",
        "ambitious",
        "overwhelmed",
        "tired",
        "excited",
        "anxious",
        "proud",
        "social",
        "serene",
        "",
      ],
      default: "",
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Text index so we can search title + body later if desired
JournalSchema.index({ title: "text", body: "text" });

const Journal = mongoose.model("Journal", JournalSchema);
export default Journal;
