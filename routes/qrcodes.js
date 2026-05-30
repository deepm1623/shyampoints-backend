const express = require("express");
const { postGenerateQr } = require("../controllers/qrcodesController");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

/** POST /generate-qr — body: { product, points, quantity } */
router.post("/generate-qr", asyncHandler(postGenerateQr));

module.exports = router;
