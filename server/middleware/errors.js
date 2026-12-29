export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "A record with that value already exists." });
  if (["ER_DATA_TOO_LONG", "ER_TRUNCATED_WRONG_VALUE", "ER_CHECK_CONSTRAINT_VIOLATED"].includes(error.code)) {
    return res.status(400).json({ message: "One or more submitted values are invalid or too long." });
  }
  if (error.name === "MulterError") return res.status(400).json({ message: error.message });
  if (error.status && error.status < 500) return res.status(error.status).json({ message: error.message });
  console.error(error);
  return res.status(error.status || 500).json({ message: error.status ? error.message : "An unexpected server error occurred." });
}
