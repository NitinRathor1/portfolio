import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.portfolio_token;
  if (!token) return res.status(401).json({ message: "Authentication required." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const adminId = Number(payload.sub);
    if (!Number.isSafeInteger(adminId) || adminId < 1) {
      return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
    }
    const [admins] = await pool.execute("SELECT id, email FROM admins WHERE id = ? LIMIT 1", [adminId]);
    const admin = admins[0];
    if (!admin) return res.status(401).json({ message: "Admin account not found." });
    req.admin = { id: String(admin.id), email: admin.email };
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
    return next(error);
  }
}
