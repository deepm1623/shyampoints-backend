/**
 * QR code batch generator
 * -----------------------
 * Creates documents in qrcodes collection:
 * { code, product, points, used, usedBy, createdAt }
 *
 * Codes: SP001, SP002, SP003 ...
 */
const { db, admin } = require("../firebase-admin");

const FieldValue = admin.firestore.FieldValue;

function formatCode(num) {
  return `SP${String(num).padStart(3, "0")}`;
}

/** Reserve next block of code numbers using meta/qrcodes counter */
async function reserveCodeRange(quantity) {
  const metaRef = db.collection("meta").doc("qrcodes");

  return db.runTransaction(async (transaction) => {
    const metaSnap = await transaction.get(metaRef);
    const lastNumber = metaSnap.exists ? Number(metaSnap.data().lastNumber) || 0 : 0;
    const startNumber = lastNumber + 1;

    transaction.set(
      metaRef,
      { lastNumber: lastNumber + quantity, updatedAt: FieldValue.serverTimestamp() },
      { merge: true }
    );

    return startNumber;
  });
}

/**
 * Generate quantity QR codes and store in Firestore
 */
async function generateQrBatch({ product, points, quantity }) {
  const productName = String(product || "").trim();
  const pts = Number(points) || 0;
  const qty = Math.min(Math.max(Number(quantity) || 1, 1), 500);

  if (!productName) {
    const err = new Error("product is required");
    err.code = "validation-error";
    err.status = 400;
    throw err;
  }

  const startNumber = await reserveCodeRange(qty);
  const codes = [];
  const batch = db.batch();

  for (let i = 0; i < qty; i++) {
    const code = formatCode(startNumber + i);
    codes.push(code);

    const ref = db.collection("qrcodes").doc(code);
    batch.set(ref, {
      code,
      product: productName,
      points: pts,
      used: false,
      usedBy: "",
      createdAt: FieldValue.serverTimestamp(),
    });

    // Mirror to legacy qr_codes so existing scanner fallback still works
    const legacyRef = db.collection("qr_codes").doc(code);
    batch.set(
      legacyRef,
      {
        points: pts,
        product: productName,
        status: "active",
        description: productName,
      },
      { merge: true }
    );
  }

  await batch.commit();

  return {
    count: codes.length,
    codes,
    product: productName,
    points: pts,
  };
}

module.exports = { generateQrBatch };
