import mongoose from "mongoose";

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

const StatsSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: "future-attorney-1",
      unique: true,
    },
    coffeeCredits: {
      type: Number,
      default: 0,
    },
    forgivenessStatus: {
      type: String,
      enum: ["PENDING", "GRANTED", "APPEALED"],
      default: "PENDING",
    },
    forgivenessGrantedAt: {
      type: Date,
      default: null,
    },
    totalObjectionClicks: {
      type: Number,
      default: 0,
    },
    totalPageVisits: {
      type: Number,
      default: 0,
    },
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
    lastVisit: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Stats = mongoose.model("Stats", StatsSchema);
export default Stats;