import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.js";
import { pool } from "../config/db.js";
import { preparePortfolio, serialize } from "../models/index.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM portfolio WHERE id = 1 LIMIT 1");
    if (!rows[0]) return res.status(404).json({ message: "Portfolio profile has not been configured." });
    return res.json(serialize(rows[0]));
  } catch (error) { return next(error); }
});

router.put("/", requireTrustedOrigin, requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM portfolio WHERE id = 1 LIMIT 1");
    const existing = rows[0];
    const updates = preparePortfolio(req.body, { partial: Boolean(existing) });
    if (!Object.keys(updates).length) return res.status(400).json({ message: "At least one editable field is required." });
    if (existing) {
      const fields = Object.keys(updates);
      const assignments = fields.map((field) => `\`${field}\` = ?`).join(", ");
      await pool.execute(`UPDATE portfolio SET ${assignments}, updatedAt = CURRENT_TIMESTAMP WHERE id = 1`, Object.values(updates));
    } else {
      const fields = Object.keys(updates);
      await pool.execute(
        `INSERT INTO portfolio (id, ${fields.map((field) => `\`${field}\``).join(", ")}) VALUES (1, ${fields.map(() => "?").join(", ")})`,
        Object.values(updates)
      );
    }
    const [saved] = await pool.execute("SELECT * FROM portfolio WHERE id = 1 LIMIT 1");
    return res.json(serialize(saved[0]));
  } catch (error) { return next(error); }
});

export default router;
