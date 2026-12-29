import { Router } from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { fileURLToPath } from "node:url";
import { requireAuth } from "../middleware/auth.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.js";

const router = Router();
const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
fs.mkdirSync(directory, { recursive: true });
const mimeExtensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, directory),
  filename: (req, file, callback) => callback(null, `${crypto.randomUUID()}${mimeExtensions[file.mimetype]}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (mimeExtensions[file.mimetype]) return callback(null, true);
    const error = new Error("Only JPEG, PNG, WebP, or GIF images are allowed.");
    error.status = 400;
    return callback(error);
  }
});

router.post("/", requireTrustedOrigin, requireAuth, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  return res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

export default router;
