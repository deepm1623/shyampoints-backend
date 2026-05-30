/**
 * POST /scan — redeem a QR code for points
 */
const { processScan } = require("../services/scanService");

async function postScan(req, res) {
  const { userId, qrCode } = req.body || {};

  if (!userId || !qrCode) {
    return res.status(400).json({
      success: false,
      code: "validation-error",
      message: "userId and qrCode are required",
    });
  }

  const result = await processScan(userId, qrCode);

  res.json({
    success: true,
    message: "QR scanned successfully",
    points: result.points,
    qrCode: result.qrCode,
    product: result.product,
    newBalance: result.newBalance,
    totalScans: result.totalScans,
    tier: result.tier,
    transactionId: result.transactionId,
  });
}

module.exports = { postScan };
