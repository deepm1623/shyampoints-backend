/**
 * Tier names — matches frontend firebase.js getMembership()
 */
function getMembership(points = 0) {
  if (points >= 5000) return "Platinum";
  if (points >= 1500) return "Gold";
  if (points >= 500) return "Silver";
  return "Bronze";
}

module.exports = { getMembership };
