import mongoose from "mongoose";

const InteractionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "PAGE_VISIT",
        "OBJECTION_CLICKED",
        "FORGIVENESS_GRANTED",
        "FORGIVENESS_DENIED_ATTEMPT",
        "DOCKET_ITEM_COMPLETED",
        "DOCKET_ITEM_ADDED",
        "FLASHCARD_FLIPPED",
        "COFFEE_TIMER_STARTED",
        "COFFEE_TIMER_STOPPED",
        "COFFEE_CLAIMED", // ← new: tracks every coffee redemption
        "CUSTOM",
      ],
    },
    timestamp: { type: Date, default: Date.now },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    sessionId: { type: String, default: null },
  },
  { timestamps: true },
);

InteractionSchema.index({ type: 1, timestamp: -1 });
InteractionSchema.index({ sessionId: 1 });

const Interaction = mongoose.model("Interaction", InteractionSchema);
export default Interaction;
