/**
 * Firebase Admin SDK initialization
 * ---------------------------------
 * Loads credentials from firebase-admin.json (service account key).
 * Do NOT commit firebase-admin.json to public repositories.
 */
const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

const keyPath = path.join(__dirname, "firebase-admin.json");

if (!fs.existsSync(keyPath)) {
  throw new Error(
    "Missing firebase-admin.json — place your Firebase service account key in the backend folder."
  );
}

const serviceAccount = require("./firebase-admin.json");

// Initialize once (safe for hot reload / multiple imports)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    // Uses default storage bucket from service account project if needed later
  });
}

/** Firestore database instance — use for all reads/writes */
const db = admin.firestore();

module.exports = { admin, db };
