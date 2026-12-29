import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import nodemailer from "nodemailer";
import { requireAuth } from "../middleware/auth.js";
import { pool } from "../config/db.js";
import { serialize } from "../models/index.js";

const router = Router();
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: "draft-7", legacyHeaders: false, message: { message: "Too many messages from this connection. Please try again later." } });

router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    const validEmail = typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      !validEmail || email.length > 254 ||
      typeof subject !== "string" || !subject.trim() || subject.length > 150 ||
      typeof message !== "string" || message.trim().length < 10 || message.length > 5000) {
      return res.status(400).json({ message: "Please provide a name, valid email, subject, and message of at least 10 characters." });
    }
    const [savedMessage] = await pool.execute(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
    );
    const mailConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.CONTACT_TO_EMAIL;
    if (!mailConfigured) {
      return res.status(201).json({ message: "Your message was received. Email notifications are not configured on this deployment.", emailNotification: false });
    }
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL,
        replyTo: email,
        subject: `Portfolio inquiry: ${subject.trim()}`,
        text: `From: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`
      });
      return res.status(201).json({ message: "Thanks for reaching out. I’ll be in touch soon.", emailNotification: true, id: String(savedMessage.insertId) });
    } catch (mailError) {
      console.error("Contact message saved, but notification email could not be delivered:", mailError);
      return res.status(201).json({ message: "Your message was received, but the email notification could not be delivered. Please try email directly if this is urgent.", emailNotification: false, id: String(savedMessage.insertId) });
    }
  } catch (error) { return next(error); }
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const [messages] = await pool.execute("SELECT * FROM contact_messages ORDER BY createdAt DESC LIMIT 200");
    return res.json(messages.map(serialize));
  } catch (error) { return next(error); }
});

export default router;
