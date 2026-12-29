import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const telegramContactHandler = require("../api/telegram-contact.js");

function telegramContactDevRoute() {
  return {
    name: "telegram-contact-dev-route",
    configureServer(server) {
      server.middlewares.use("/api/telegram-contact", async (req, res) => {
        res.setHeader("Cache-Control", "no-store");
        const response = {
          setHeader: (name, value) => res.setHeader(name, value),
          status(statusCode) {
            res.statusCode = statusCode;
            return this;
          },
          json(payload) {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(payload));
            return this;
          }
        };

        try {
          if (req.method === "POST") {
            const chunks = [];
            let size = 0;
            for await (const chunk of req) {
              size += chunk.length;
              if (size > 8192) {
                response.status(413).json({ error: "Request body is too large." });
                return;
              }
              chunks.push(chunk);
            }
            try {
              req.body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            } catch {
              response.status(400).json({ error: "Invalid request body." });
              return;
            }
          }
          await telegramContactHandler(req, response);
        } catch (error) {
          server.config.logger.error("Local Telegram contact route failed.", { error });
          if (!res.headersSent) {
            response.status(500).json({ error: "Contact delivery failed. Please try again." });
          }
        }
      });
    }
  };
}

export default defineConfig({ plugins: [react(), telegramContactDevRoute()] });
