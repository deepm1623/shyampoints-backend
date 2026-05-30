/**
 * POST /generate-qr — create a batch of QR codes in Firestore
 */
const { generateQrBatch } = require("../services/qrGeneratorService");

async function postGenerateQr(req, res) {
  const { product, points, quantity } = req.body || {};

  const result = await generateQrBatch({ product, points, quantity });

  res.json({
    success: true,
    message: `Generated ${result.count} QR codes`,
    count: result.count,
    codes: result.codes,
    product: result.product,
    points: result.points,
  });
}

module.exports = { postGenerateQr };
