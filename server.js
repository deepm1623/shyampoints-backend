/**
 * Shyam Points — Express API Server
 * ==================================
 * Ready for local dev and Render deployment.
 *
 * Required file: backend/firebase-admin.json (Firebase service account key)
 *
 * Start:
 *   cd backend
 *   npm install
 *   npm run dev
 *
 * Routes:
 *   GET  /                 Health check
 *   GET  /test-firestore   Test Firestore (users count)
 *   POST /scan             Redeem QR code
 *   POST /generate-qr      Generate QR batch
 */
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Initialize Firebase Admin on startup (throws if firebase-admin.json missing)
const { admin, db } = require("./firebase-admin");
const { errorHandler } = require("./middleware/errorHandler");

const healthRoutes = require("./routes/health");
const scanRoutes = require("./routes/scan");
const qrcodeRoutes = require("./routes/qrcodes");

const app = express();
const PORT = process.env.PORT || 3001;

console.log("[Shyam Points] Firebase Admin connected — project:", admin.app().options.credential ? "ok" : "unknown");

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));

// Routes
app.use("/", healthRoutes);
app.use("/scan", scanRoutes);
app.use("/", qrcodeRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Errors (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[Shyam Points] Backend running on http://localhost:${PORT}`);
  console.log(`[Shyam Points] Test Firestore: http://localhost:${PORT}/test-firestore`);
});

// Export for testing
module.exports = { app, db };
