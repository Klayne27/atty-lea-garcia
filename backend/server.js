import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./connection.js";
import apiRoutes from "./routes/api.js";

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet({ crossOriginEmbedderPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  }),
);
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", apiRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "⚖️ The Esquire Celebration Engine is in session",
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
  console.log(`⚖️   THE ESQUIRE CELEBRATION ENGINE`);
  console.log(`⚖️   Server running on port ${PORT}`);
  console.log(`⚖️   Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`⚖️  ════════════════════════════════════════\n`);
});

export default app;
