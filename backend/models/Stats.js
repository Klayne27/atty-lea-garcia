import mongoose from "mongoose";

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const DocketItemSchema = new mongoose.Schema({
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

// Each redeemed coffee cup — stored directly on the Stats document so the
// full claim history is one query away, no join needed.
const CoffeeClaimSchema = new mongoose.Schema({
  id: { type: String, required: true },
  claimedAt: { type: Date, default: Date.now },
  creditsSpent: { type: Number, default: 10 },
  label: { type: String, required: true }, // drink name
  emoji: { type: String, default: "☕" }, // optional emoji stored for display
  cupNumber: { type: Number, required: true }, // running cup count for this user
});

// ─── Stats schema ─────────────────────────────────────────────────────────────

const StatsSchema = new mongoose.Schema(
  {
    userId: { type: String, default: "future-attorney-cha", unique: true },

    // ── Coffee ──────────────────────────────────────────────────────────────
    coffeeCredits: { type: Number, default: 0 },
    claimedCups: { type: Number, default: 0 }, // total cups ever redeemed
    coffeeClaimHistory: { type: [CoffeeClaimSchema], default: [] },

    // ── Forgiveness ──────────────────────────────────────────────────────────
    forgivenessStatus: {
      type: String,
      enum: ["PENDING", "GRANTED", "APPEALED"],
      default: "PENDING",
    },
    forgivenessGrantedAt: { type: Date, default: null },

    // ── Counters ──────────────────────────────────────────────────────────────
    totalObjectionClicks: { type: Number, default: 0 },
    totalPageVisits: { type: Number, default: 0 },

    // ── Docket ────────────────────────────────────────────────────────────────
    docket: {
      type: [DocketItemSchema],
      default: [
        {
          id: "case-001",
          title: "Case #001: The Taco Dispute",
          caseNumber: "TC-2024-001",
          completed: false,
          priority: "URGENT",
        },
        {
          id: "case-002",
          title: "Motion for Forgiveness (Pending Review)",
          caseNumber: "MF-2024-002",
          completed: false,
          priority: "HIGH",
        },
        {
          id: "case-003",
          title: "Exhibit A: The Forgotten Birthday Cake",
          caseNumber: "BD-2024-003",
          completed: false,
          priority: "HIGH",
        },
        {
          id: "case-004",
          title: "In Re: The Netflix Password Affair",
          caseNumber: "NF-2024-004",
          completed: false,
          priority: "MEDIUM",
        },
        {
          id: "case-005",
          title: "Writ of Habeas Snacks (Chips Mysteriously Gone)",
          caseNumber: "HS-2024-005",
          completed: false,
          priority: "LOW",
        },
        {
          id: "case-006",
          title: "Res Judicata: The Thermostat War (Already Decided, Still Disputed)",
          caseNumber: "TW-2024-006",
          completed: false,
          priority: "MEDIUM",
        },
      ],
    },

    lastVisit: { type: Date, default: null },
  },
  { timestamps: true },
);

const Stats = mongoose.model("Stats", StatsSchema);
export default Stats;
