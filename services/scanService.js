/**
 * QR scan business logic
 * ----------------------
 * Collections:
 *   qrcodes      — { code, product, points, used, usedBy, createdAt }
 *   users        — existing plumber profiles
 *   transactions — { userId, qrCode, product, points, createdAt }
 *
 * Also supports legacy qr_codes collection (doc id = code) for older data.
 */
const { db, admin } = require("../firebase-admin");
const { getMembership } = require("../utils/membership");

const FieldValue = admin.firestore.FieldValue;

function httpError(code, message, status = 400) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

/** True if QR was already redeemed */
function isUsed(data) {
  return data.used === true || data.status === "used";
}

/**
 * Find QR in qrcodes (by code field) or legacy qr_codes (by document id)
 */
async function findQr(qrCode) {
  const trimmed = String(qrCode || "").trim();

  const snap = await db.collection("qrcodes").where("code", "==", trimmed).limit(1).get();
  if (!snap.empty) {
    const doc = snap.docs[0];
    return { ref: doc.ref, data: doc.data(), collection: "qrcodes" };
  }

  const legacyRef = db.collection("qr_codes").doc(trimmed);
  const legacySnap = await legacyRef.get();
  if (legacySnap.exists) {
    return { ref: legacyRef, data: legacySnap.data(), collection: "qr_codes" };
  }

  return null;
}

/**
 * Process a scan: validate QR, credit user, mark QR used, write transaction
 */
async function processScan(userId, qrCodeRaw) {
  const qrCode = String(qrCodeRaw || "").trim();
  if (!userId) throw httpError("validation-error", "userId is required");
  if (!qrCode) throw httpError("qr-invalid", "Invalid QR Code");

  const qrRecord = await findQr(qrCode);
  if (!qrRecord) throw httpError("qr-invalid", "Invalid QR Code");
  if (isUsed(qrRecord.data)) throw httpError("qr-used", "QR already redeemed");

  const points = Number(qrRecord.data.points) || 0;
  const product = qrRecord.data.product || "Shyam Product";
  const userRef = db.collection("users").doc(userId);

  return db.runTransaction(async (transaction) => {
    const [userSnap, qrSnap] = await Promise.all([
      transaction.get(userRef),
      transaction.get(qrRecord.ref),
    ]);

    if (!userSnap.exists) {
      throw httpError("user-not-found", "User profile not found", 404);
    }
    if (!qrSnap.exists) throw httpError("qr-invalid", "Invalid QR Code");
    if (isUsed(qrSnap.data())) throw httpError("qr-used", "QR already redeemed");

    const user = userSnap.data();
    const current = Number(user.currentPoints ?? user.points ?? 0);
    const lifetime = Number(user.lifetimePoints ?? current);
    const wallet = Number(user.walletBalance ?? current);
    const newPoints = current + points;
    const newLifetime = lifetime + points;
    const newWallet = wallet + points;
    const tier = getMembership(newPoints);
    const totalScans = Number(user.totalScans ?? user.productsScanned ?? 0) + 1;

    // Mark QR as used (qrcodes schema)
    if (qrRecord.collection === "qrcodes") {
      transaction.update(qrRecord.ref, {
        used: true,
        usedBy: userId,
        usedAt: FieldValue.serverTimestamp(),
      });
    } else {
      transaction.update(qrRecord.ref, {
        status: "used",
        usedBy: userId,
        usedAt: FieldValue.serverTimestamp(),
      });
    }

    // Update user points (keeps frontend field names in sync)
    transaction.set(
      userRef,
      {
        uid: userId,
        currentPoints: newPoints,
        points: newPoints,
        lifetimePoints: newLifetime,
        walletBalance: newWallet,
        tier,
        membership: tier,
        totalScans,
        productsScanned: totalScans,
      },
      { merge: true }
    );

    // Transaction record (required schema + type for existing frontend)
    const txRef = db.collection("transactions").doc();
    transaction.set(txRef, {
      userId,
      qrCode,
      product,
      points,
      type: "scan",
      description: `QR scan · ${product}`,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Notification so dashboard updates in real time
    const notifRef = db.collection("notifications").doc();
    transaction.set(notifRef, {
      userId,
      title: "Points earned",
      body: `You earned ${points} points from ${product}.`,
      type: "earn",
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    return {
      points,
      qrCode,
      product,
      newBalance: newPoints,
      totalScans,
      tier,
      transactionId: txRef.id,
    };
  });
}

module.exports = { processScan };
