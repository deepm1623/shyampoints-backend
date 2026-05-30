/**
 * Central API error handling
 */

/** Wrap async route handlers so errors reach errorHandler */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/** Express error middleware — always last */
function errorHandler(err, req, res, next) {
  console.error("[API Error]", {
    path: req.path,
    method: req.method,
    code: err.code,
    message: err.message,
  });

  let status = err.status || 500;

  if (err.code === "qr-invalid" || err.code === "qr-used" || err.code === "validation-error") {
    status = 400;
  }
  if (err.code === "user-not-found") status = 404;

  res.status(status).json({
    success: false,
    code: err.code || "server-error",
    message: err.message || "Internal server error",
  });
}

module.exports = { asyncHandler, errorHandler };
