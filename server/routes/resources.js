import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.js";
import { pool } from "../config/db.js";
import { getTable, prepareRecord, serialize } from "../models/index.js";

const getId = (value) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
const dbValues = (record) => Object.values(record).map((value) => Array.isArray(value) ? JSON.stringify(value) : value);

const router = Router();

for (const resource of ["projects", "skills", "experience", "education", "services", "testimonials"]) {
  const { table } = getTable(resource);
  const route = Router();
  route.get("/", async (req, res, next) => {
    try {
      const filter = resource === "projects" && req.query.featured === "true" ? " WHERE featured = TRUE" : "";
      const [documents] = await pool.execute(`SELECT * FROM \`${table}\`${filter} ORDER BY createdAt DESC`);
      return res.json(documents.map(serialize));
    } catch (error) { return next(error); }
  });
  route.get("/:id", async (req, res, next) => {
    try {
      const id = getId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid record identifier." });
      const [documents] = await pool.execute(`SELECT * FROM \`${table}\` WHERE id = ? LIMIT 1`, [id]);
      const document = documents[0];
      if (!document) return res.status(404).json({ message: "Record not found." });
      return res.json(serialize(document));
    } catch (error) { return next(error); }
  });
  route.post("/", requireTrustedOrigin, requireAuth, async (req, res, next) => {
    try {
      const record = prepareRecord(resource, req.body);
      const fields = Object.keys(record);
      const placeholders = fields.map(() => "?").join(", ");
      const [result] = await pool.execute(
        `INSERT INTO \`${table}\` (${fields.map((field) => `\`${field}\``).join(", ")}) VALUES (${placeholders})`,
        dbValues(record)
      );
      const [documents] = await pool.execute(`SELECT * FROM \`${table}\` WHERE id = ? LIMIT 1`, [result.insertId]);
      return res.status(201).json(serialize(documents[0]));
    } catch (error) { return next(error); }
  });
  route.put("/:id", requireTrustedOrigin, requireAuth, async (req, res, next) => {
    try {
      const id = getId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid record identifier." });
      const record = prepareRecord(resource, req.body, { partial: true });
      if (!Object.keys(record).length) return res.status(400).json({ message: "At least one editable field is required." });
      const fields = Object.keys(record);
      const assignments = fields.map((field) => `\`${field}\` = ?`).join(", ");
      await pool.execute(
        `UPDATE \`${table}\` SET ${assignments}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        [...dbValues(record), id]
      );
      const [documents] = await pool.execute(`SELECT * FROM \`${table}\` WHERE id = ? LIMIT 1`, [id]);
      if (!documents[0]) return res.status(404).json({ message: "Record not found." });
      return res.json(serialize(documents[0]));
    } catch (error) { return next(error); }
  });
  route.delete("/:id", requireTrustedOrigin, requireAuth, async (req, res, next) => {
    try {
      const id = getId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid record identifier." });
      const [result] = await pool.execute(`DELETE FROM \`${table}\` WHERE id = ?`, [id]);
      if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
      return res.json({ message: "Record deleted." });
    } catch (error) { return next(error); }
  });
  router.use(`/${resource}`, route);
}

export default router;
