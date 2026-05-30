/**
 * Health & connectivity checks
 */
const { db } = require("../firebase-admin");

/** GET / — API is running */
function getHealth(req, res) {
  res.json({
    status: "running",
    project: "Shyam Points Backend",
  });
}

/** GET /test-firestore — verify Admin SDK can read users collection */
async function testFirestore(req, res) {
  const snapshot = await db.collection("users").get();
  res.json({
    success: true,
    usersCount: snapshot.size,
  });
}

module.exports = { getHealth, testFirestore };
