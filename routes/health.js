const express = require("express");
const { getHealth, testFirestore } = require("../controllers/healthController");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

router.get("/", getHealth);
router.get("/test-firestore", asyncHandler(testFirestore));

module.exports = router;
