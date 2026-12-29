const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((value) => {
  try { return new URL(value.trim()).origin; }
  catch { return value.trim(); }
});

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Requests from this origin are not allowed." });
  }
  return next();
}
