import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./connection.js";
// import apiRoutes from "./routes/api.js";
import journalRoutes from "./routes/journal.routes.js";
import syllabusRoutes from "./routes/syllabus.routes.js";
import flashcardRoutes from "./routes/flashcard.routes.js";
import docketRoutes from "./routes/docket.routes.js";
import briefRoutes from "./routes/brief.routes.js";
import coffeeRoutes from "./routes/coffee.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import cron from "node-cron";

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

cron.schedule("*/14 * * * *", async () => {
  try {
    const res = await fetch(`http://localhost:${PORT}/health`);
    console.log(`[keep-alive] self-ping: ${res.status}`);
  } catch (err) {
    console.error("[keep-alive] self-ping failed:", err.message);
  }
});

// Middleware
app.use(helmet({ crossOriginEmbedderPolicy: false }));
const allowedOrigins = [
  "http://localhost:5173",
  "https://atty-cha.netlify.app",
  /^https:\/\/[a-z0-9-]+--atty-cha\.netlify\.app$/, // deploy previews
];
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const allowed = allowedOrigins.some((o) =>
        o instanceof RegExp ? o.test(origin) : o === origin,
      );
      if (!allowed) return callback(new Error("CORS Policy violation"), false);
      return callback(null, true);
    },
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
// app.use("/api", apiRoutes);
app.use("/api/journal", journalRoutes); // ← NEW — protected by requireJournalKey
app.use("/api/syllabus", syllabusRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/briefs", briefRoutes);
app.use("/api/docket", docketRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/coffee", coffeeRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "⚖️ The Attorney Celebration Engine is in session",
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found. This is not a valid legal argument.`,
  });
});

app.use((err, req, res, next) => {
  console.error("💥 Server Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error. The court is adjourned.",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

app.listen(PORT, () => {
  console.log(`\n⚖️  ════════════════════════════════════════`);
  console.log(`⚖️   THE ATTORNEY CELEBRATION ENGINE`);
  console.log(`⚖️   Server running on port ${PORT}`);
  console.log(`⚖️   Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`⚖️  ════════════════════════════════════════\n`);
});

export default app;
