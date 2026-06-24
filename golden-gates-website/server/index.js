// Goldengate Home Solutions — quote form backend
// Receives POST /api/quote and emails the request to the inbox set in TO_EMAIL
import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import "dotenv/config";

const app = express();
app.use(express.json({ limit: "32kb" }));

// Only allow your website to call this API (set ALLOWED_ORIGIN in .env).
const allowed = (process.env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use(
  cors({
    origin: allowed.length ? allowed : true,
    methods: ["POST", "GET"],
  })
);

const TO_EMAIL = process.env.TO_EMAIL || "usbdrealtysolutionsllc@gmail.com";

// Gmail SMTP. EMAIL_APP_PASSWORD must be a 16-char Google "App Password"
// (Google Account → Security → 2-Step Verification → App passwords), NOT your normal password.
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

const clean = (v) => String(v ?? "").trim().slice(0, 2000);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// very light rate limit (per IP, in-memory)
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const max = 5;
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > max;
}

app.get("/", (_req, res) => res.json({ ok: true, service: "golden-gates-quote-backend" }));

app.post("/api/quote", async (req, res) => {
  try {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
    if (rateLimited(ip)) return res.status(429).json({ success: false, message: "Too many requests. Please try again shortly." });

    const b = req.body || {};

    // Honeypot — bots fill this, humans don't.
    if (b.botcheck) return res.json({ success: true });

    const name = clean(b.name);
    const email = clean(b.email);
    const phone = clean(b.phone);
    const address = clean(b.property_address || b.address);
    const service = clean(b.service_needed || b.service);
    const message = clean(b.message);

    if (!name || !isEmail(email) || !address) {
      return res.status(400).json({ success: false, message: "Please include your name, a valid email, and the property address." });
    }

    const text =
      `New quote request from the Goldengate Home Solutions website\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Phone: ${phone || "—"}\n` +
      `Property address: ${address}\n` +
      `Service needed: ${service || "—"}\n\n` +
      `Details:\n${message || "—"}\n`;

    await transporter.sendMail({
      from: `"Goldengate Home Solutions" <${process.env.EMAIL_USER}>`,
      to: TO_EMAIL,
      replyTo: email,
      subject: `New quote request — ${service || "Property service"}`,
      text,
    });

    res.json({ success: true });
  } catch (err) {
    console.error("quote send error:", err.message);
    res.status(500).json({ success: false, message: "Could not send the request." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Quote backend listening on :${port}`));
