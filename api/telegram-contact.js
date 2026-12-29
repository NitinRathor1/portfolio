const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MAX_LENGTHS = {
  name: 100,
  email: 254,
  subject: 150,
  message: 3000,
};

function readText(value, maxLength) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= maxLength ? text : null;
}

function respond(res, status, payload) {
  return res.status(status).json(payload);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Method not allowed." });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.error(
      "Telegram contact delivery is missing required environment configuration.",
    );
    return respond(res, 503, {
      error: "Contact delivery is not configured. Please email directly.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return respond(res, 400, { error: "Invalid request body." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond(res, 400, { error: "Invalid request body." });
  }

  const name = readText(body.name, MAX_LENGTHS.name);
  const email = readText(body.email, MAX_LENGTHS.email);
  const subject = readText(body.subject, MAX_LENGTHS.subject);
  const message = readText(body.message, MAX_LENGTHS.message);
  if (
    !name ||
    !email ||
    !subject ||
    !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return respond(res, 400, {
      error: "Please provide a valid name, email, subject, and message.",
    });
  }

  const text = `New portfolio contact\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`;
  let telegramResponse;
  try {
    telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!telegramResponse.ok) {
      console.error(
        "Telegram rejected a contact message.",
        telegramResponse.status,
      );
      return respond(res, 502, {
        error:
          "Telegram could not deliver your message. Please try again later.",
      });
    }
    const result = await telegramResponse.json();
    if (result.ok !== true) {
      console.error("Telegram did not confirm contact message delivery.");
      return respond(res, 502, {
        error:
          "Telegram could not deliver your message. Please try again later.",
      });
    }
  } catch (error) {
    console.error(
      "Telegram contact delivery request failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return respond(res, 502, {
      error: "Telegram could not deliver your message. Please try again later.",
    });
  }

  return respond(res, 200, { ok: true });
};
