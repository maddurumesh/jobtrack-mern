import express from "express";
import cors from "cors";

import applicationRoutes from "./routes/applicationRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json({ limit: "10kb" }));

// Default route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JobTrack API is running!",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend server is healthy",
    application: "JobTrack",
  });
});

// Application routes
app.use("/api/applications", applicationRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Centralized error handler
app.use(errorHandler);

export default app;
