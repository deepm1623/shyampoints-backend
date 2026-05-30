const express = require("express");
const { postScan } = require("../controllers/scanController");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

/** POST /scan — body: { userId, qrCode } */
router.post("/", asyncHandler(postScan));

module.exports = router;
