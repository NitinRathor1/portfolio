import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.js";

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: { message: "Too many sign-in attempts. Try again later." } });
const cookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 * 1000 });

router.post("/login", loginLimiter, requireTrustedOrigin, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }
    const [admins] = await pool.execute("SELECT id, email, password FROM admins WHERE email = ? LIMIT 1", [email.trim().toLowerCase()]);
    const admin = admins[0];
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    const adminId = String(admin.id);
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: adminId, expiresIn: "8h" });
    return res.cookie("portfolio_token", token, cookieOptions()).json({ user: { id: adminId, email: admin.email } });
  } catch (error) { return next(error); }
});

router.post("/logout", (req, res) => res.clearCookie("portfolio_token", { ...cookieOptions(), maxAge: undefined }).json({ message: "Signed out." }));
router.get("/me", requireAuth, (req, res) => res.json({ user: { id: req.admin.id, email: req.admin.email } }));

export default router;
