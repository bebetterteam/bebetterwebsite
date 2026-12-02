/* POST /api/book → books a free 15-minute call straight into the "Bebetter calls" calendar.
   Body (JSON): { start: ms, name, email, contact?, brand?, topic?, note?, website? (honeypot) }
   Replies: 200 { ok, start, end } · 400 bad input · 403 wrong origin · 409 slot taken
            429 too many bookings · 503 not configured · 502 Google failed
   The team then opens the event, adds a Google Meet link and invites the customer's email
   (a service account on a personal Gmail can't do those two itself).
   Setup and env vars: see _google.js. */
const crypto = require("crypto");
const { env, google, busyBetween } = require("./_google");

/* Must match BOOKING in /book.js */
const HOURS = { days: [1, 2, 3, 4, 5], from: 10 * 60, to: 17 * 60, every: 30, callMinutes: 15, leadHours: 3, aheadDays: 30 };
const BKK = 7 * 3600000; // Bangkok is UTC+7, no daylight saving
const TOPICS = { web: "เว็บ", line: "LINE OA", content: "คอนเทนต์", pr: "การตลาด & PR", unsure: "ยังไม่แน่ใจ" };
const LIMITS = { perEmail: 2, perVisitor: 3, total: 60 }; // upcoming bookings
const TAG = { privateExtendedProperty: "bebetterBooking=1" };

// Booking code the visitor sends to our LINE OA to get their card. No 0/O/1/I/L: easy to read and type.
const CODE_ABC = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newCode = () => "BB-" + Array.from(crypto.randomBytes(6), (b) => CODE_ABC[b % CODE_ABC.length]).join("");

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const cleanNote = (v) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 1000);
const visitorOf = (req) => crypto.createHash("sha256").update(String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim()).digest("hex").slice(0, 16);

function slotProblem(start) {
  if (!Number.isFinite(start) || start % 60000) return "bad time";
  const local = new Date(start + BKK);
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  if (!HOURS.days.includes(local.getUTCDay())) return "closed that day";
  if (minutes < HOURS.from || minutes >= HOURS.to || (minutes - HOURS.from) % HOURS.every) return "outside opening hours";
  if (start < Date.now() + HOURS.leadHours * 3600000) return "too soon";
  if (start > Date.now() + (HOURS.aheadDays + 1) * 86400000) return "too far ahead";
  return null;
}

function allowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser callers still face every other check
  try {
    const host = new URL(origin).hostname;
    return /(^|\.)bebetter-th\.com$/.test(host) || host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1";
  } catch { return false; }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "method" }); }
  if (!allowedOrigin(req)) return res.status(403).json({ error: "origin" });
  const cfg = env();
  if (!cfg.ready) return res.status(503).json({ error: "not configured" });

  const b = typeof req.body === "object" && req.body ? req.body : {};
  // honeypot: people never see this field, bots fill it in. Pretend it worked.
  if (clean(b.website, 200)) return res.status(200).json({ ok: true });

  const start = Number(b.start);
  const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase(), contact = clean(b.contact, 60);
  const brand = clean(b.brand, 120), note = cleanNote(b.note), topic = TOPICS[b.topic] ? b.topic : null;
  if (!name) return res.status(400).json({ error: "name" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: "email" });
  const problem = slotProblem(start);
  if (problem) return res.status(400).json({ error: "slot", detail: problem });
  const end = start + HOURS.callMinutes * 60000;
  const visitor = visitorOf(req);

  try {
    // limits, using the calendar itself as the record of who booked what
    const upcoming = ((await google(`calendars/${encodeURIComponent(cfg.write)}/events`, {
      query: { ...TAG, timeMin: new Date().toISOString(), singleEvents: "true", maxResults: "250" },
    })).items || []).filter((e) => e.extendedProperties?.private?.cancelled !== "1"); // cancelled ones don't count
    const mine = (k, v) => upcoming.filter((e) => e.extendedProperties?.private?.[k] === v).length;
    if (upcoming.length >= LIMITS.total || mine("email", email) >= LIMITS.perEmail || mine("visitor", visitor) >= LIMITS.perVisitor) {
      return res.status(429).json({ error: "too many" });
    }

    // still free on both calendars?
    const busy = await busyBetween(new Date(start), new Date(end));
    if (busy.some(([a, z]) => start < z && end > a)) return res.status(409).json({ error: "taken" });

    const when = new Date(start + BKK);
    const code = newCode();
    const desc = [
      "จองผ่านหน้าเว็บ bebetter-th.com/book.html",
      `รหัสนัด: ${code}`,
      "",
      `ชื่อ: ${name}`,
      `อีเมล: ${email}`,
      contact ? `โทร / LINE: ${contact}` : false,
      brand ? `แบรนด์ / ร้าน: ${brand}` : false,
      topic ? `เรื่อง: ${TOPICS[topic]}` : false,
      note ? `รายละเอียด: ${note}` : false,
      "",
      "ทีม: ใส่ Google Meet + เชิญอีเมลลูกค้า แล้วเปลี่ยน ⏳ เป็น ✅",
    ].filter((l) => l !== false).join("\n");
    const event = await google(`calendars/${encodeURIComponent(cfg.write)}/events`, {
      method: "POST",
      body: {
        summary: `⏳ รอยืนยัน · ${name}${brand ? ` (${brand})` : ""}`,
        description: desc,
        start: { dateTime: new Date(start).toISOString(), timeZone: "Asia/Bangkok" },
        end: { dateTime: new Date(end).toISOString(), timeZone: "Asia/Bangkok" },
        colorId: "5",
        extendedProperties: { private: { bebetterBooking: "1", email, visitor, code, ...(topic ? { topic } : {}) } },
      },
    });

    // two people can pass the free check in the same instant: the earliest booking keeps the slot
    const clash = ((await google(`calendars/${encodeURIComponent(cfg.write)}/events`, {
      query: { ...TAG, timeMin: new Date(start).toISOString(), timeMax: new Date(end).toISOString(), singleEvents: "true" },
    })).items || []).filter((e) => e.status !== "cancelled" && e.extendedProperties?.private?.cancelled !== "1");
    if (clash.length > 1) {
      clash.sort((x, y) => Date.parse(x.created) - Date.parse(y.created) || x.id.localeCompare(y.id));
      if (clash[0].id !== event.id) {
        await google(`calendars/${encodeURIComponent(cfg.write)}/events/${event.id}`, { method: "DELETE" }).catch(() => {});
        return res.status(409).json({ error: "taken" });
      }
    }
    console.log("booked", when.toISOString().slice(0, 16), topic || "-");
    return res.status(200).json({ ok: true, start, end, code });
  } catch (err) {
    console.error("book:", err.message);
    return res.status(502).json({ error: "calendar unavailable" });
  }
};
