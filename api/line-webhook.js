/* POST /api/line-webhook ← LINE Messaging API webhook for the Bebetter OA.
   • A message containing a booking code (BB-XXXXXX, from the booking page) links that LINE
     user to the booking in the "Bebetter calls" calendar and replies with a Flex appointment
     card. First LINE account to send a code owns it; anyone else gets a polite no.
   • "นัดของฉัน" / "my booking" replies with cards for that user's upcoming bookings.
   • Everything else is passed on, untouched, to the OA's previous webhook (if set), so an
     existing bot keeps working. Replies only: no push quota is used.

   Env vars (Vercel):
     LINE_CHANNEL_SECRET        Messaging API channel secret (to check the x-line-signature)
     LINE_CHANNEL_ACCESS_TOKEN  long-lived channel access token (to reply)
     LINE_FORWARD_WEBHOOK_URL   optional: the webhook URL the OA used before this one
   plus the calendar ones in _google.js. */
const crypto = require("crypto");
const { env, google } = require("./_google");

const CODE_RE = /\bBB-[2-9A-HJ-NP-Z]{6}\b/i;
const MINE_RE = /^\s*(นัดของฉัน|นัดของผม|นัดของหนู|ดูนัด|my booking|my bookings)\s*$/i;
const TOPICS = { web: "เว็บ", line: "LINE OA", content: "คอนเทนต์", pr: "การตลาด & PR", unsure: "ยังไม่แน่ใจ" };
const BKK = 7 * 3600000;
const SITE = "https://www.bebetter-th.com";

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(typeof c === "string" ? Buffer.from(c) : c);
  if (chunks.length) return Buffer.concat(chunks);
  return Buffer.from(typeof req.body === "string" ? req.body : JSON.stringify(req.body || {}));
}
const validSignature = (raw, sig) => {
  if (!sig || !process.env.LINE_CHANNEL_SECRET) return false;
  const want = crypto.createHmac("sha256", process.env.LINE_CHANNEL_SECRET).update(raw).digest();
  const got = Buffer.from(String(sig), "base64");
  return got.length === want.length && crypto.timingSafeEqual(got, want);
};

async function reply(replyToken, messages) {
  const r = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!r.ok) throw new Error(`LINE reply ${r.status}: ${await r.text()}`);
}
const text = (t) => ({ type: "text", text: t });

/* ── the appointment card ─────────────────────────────── */
const TH_DAY = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const TH_MONTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const hm = (d) => `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
const gcal = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function card(ev) {
  const start = new Date(Date.parse(ev.start.dateTime)), end = new Date(Date.parse(ev.end.dateTime));
  const s = new Date(start.getTime() + BKK), e = new Date(end.getTime() + BKK);
  const date = `${TH_DAY[s.getUTCDay()]} ${s.getUTCDate()} ${TH_MONTH[s.getUTCMonth()]} ${s.getUTCFullYear() + 543}`;
  const p = ev.extendedProperties?.private || {};
  const confirmed = (ev.summary || "").startsWith("✅");
  const meet = ev.hangoutLink || ev.conferenceData?.entryPoints?.find((x) => x.entryPointType === "video")?.uri;
  const row = (label, value) => ({ type: "box", layout: "baseline", spacing: "md", contents: [
    { type: "text", text: label, size: "sm", color: "#8a8a8a", flex: 2 },
    { type: "text", text: value, size: "sm", color: "#1a1a1a", weight: "bold", flex: 5, wrap: true },
  ] });
  const addToCalendar = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Bebetter · คุย 15 นาที")}&dates=${gcal(start)}/${gcal(end)}${meet ? `&details=${encodeURIComponent(meet)}` : ""}`;
  const buttons = [
    meet && confirmed ? { type: "button", style: "primary", color: "#4360ff", height: "sm", action: { type: "uri", label: "เข้าร่วม Google Meet", uri: meet } } : null,
    { type: "button", style: "secondary", height: "sm", action: { type: "uri", label: "เพิ่มลงปฏิทิน", uri: addToCalendar } },
    { type: "button", style: "link", height: "sm", color: "#1a1a1a", action: { type: "uri", label: "อยากเลื่อนนัด", uri: `${SITE}/book.html` } },
    start.getTime() > Date.now()
      ? { type: "button", style: "link", height: "sm", color: "#c2410c", action: { type: "postback", label: "ยกเลิกนัด", data: `cancel:${ev.id}`, displayText: "ยกเลิกนัด" } }
      : null,
  ].filter(Boolean);
  const bubble = {
    type: "bubble", size: "mega",
    header: { type: "box", layout: "horizontal", backgroundColor: "#1a1a1a", paddingAll: "16px", contents: [
      { type: "text", text: "BE BETTER", color: "#bdff5c", weight: "bold", size: "sm", gravity: "center", flex: 1 },
      { type: "box", layout: "vertical", flex: 0, cornerRadius: "100px", paddingStart: "10px", paddingEnd: "10px", paddingTop: "3px", paddingBottom: "3px",
        backgroundColor: confirmed ? "#bdff5c" : "#fc6129",
        contents: [{ type: "text", text: confirmed ? "✅ ยืนยันแล้ว" : "⏳ รอยืนยัน", size: "xs", weight: "bold", color: "#1a1a1a" }] },
    ] },
    body: { type: "box", layout: "vertical", spacing: "md", paddingAll: "20px", contents: [
      { type: "text", text: "คุย 15 นาที กับ Bebetter", size: "sm", color: "#8a8a8a" },
      { type: "text", text: date, size: "xl", weight: "bold", color: "#1a1a1a", wrap: true },
      { type: "text", text: `${hm(s)}–${hm(e)} น. (เวลาไทย)`, size: "lg", weight: "bold", color: "#4360ff" },
      { type: "separator", margin: "lg" },
      { type: "box", layout: "vertical", spacing: "sm", margin: "lg", contents: [
        p.topic && TOPICS[p.topic] ? row("เรื่อง", TOPICS[p.topic]) : null,
        row("ช่องทาง", meet && confirmed ? "Google Meet (กดปุ่มด้านล่าง)" : "Google Meet (ลิงก์ตามมาเมื่อยืนยัน)"),
        row("รหัสนัด", p.code || "-"),
      ].filter(Boolean) },
    ] },
    footer: { type: "box", layout: "vertical", spacing: "sm", paddingAll: "16px", contents: buttons },
    styles: { footer: { separator: true } },
  };
  return bubble;
}
const flex = (bubbles, alt) => ({ type: "flex", altText: alt, contents: bubbles.length === 1 ? bubbles[0] : { type: "carousel", contents: bubbles.slice(0, 10) } });

/* ── handlers ─────────────────────────────────────────── */
const eventsPath = () => `calendars/${encodeURIComponent(env().write)}/events`;
const isCancelled = (e) => e.status === "cancelled" || e.extendedProperties?.private?.cancelled === "1";
const whenText = (e) => {
  const s = new Date(Date.parse(e.start.dateTime) + BKK);
  return `${TH_DAY[s.getUTCDay()]} ${s.getUTCDate()} ${TH_MONTH[s.getUTCMonth()]} ${hm(s)} น.`;
};

/* Cancelling, from the card's button. Checked twice (ask, then do): the event must be this
   LINE user's, still ahead, and not already cancelled. It isn't deleted: it's renamed
   "❌ ลูกค้ายกเลิก · …" and marked free, so the slot opens up and the team keeps the record. */
async function ownBooking(ev, id) {
  if (!/^[a-zA-Z0-9_-]{5,1024}$/.test(id || "")) return { why: "ไม่พบนัดนี้แล้วครับ" };
  let booking;
  try { booking = await google(`${eventsPath()}/${encodeURIComponent(id)}`); } catch { return { why: "ไม่พบนัดนี้แล้วครับ" }; }
  const p = booking?.extendedProperties?.private || {};
  if (!booking || p.bebetterBooking !== "1" || p.lineUser !== ev.source?.userId) return { why: "ยกเลิกได้เฉพาะนัดของบัญชี LINE นี้ครับ ถ้ามีปัญหา ทักแอดมินในแชตนี้ได้เลย" };
  if (isCancelled(booking)) return { why: "นัดนี้ยกเลิกไปแล้วครับ" };
  if (Date.parse(booking.start.dateTime) <= Date.now()) return { why: "นัดนี้เริ่มไปแล้ว ยกเลิกผ่าน LINE ไม่ได้ ทักแอดมินในแชตนี้ได้เลยครับ" };
  return { booking };
}

async function handleCancelAsk(ev, id) {
  const { booking, why } = await ownBooking(ev, id);
  if (!booking) return reply(ev.replyToken, [text(why)]);
  return reply(ev.replyToken, [{
    type: "template", altText: "ยืนยันยกเลิกนัด",
    template: { type: "confirm", text: `ยกเลิกนัด ${whenText(booking)} ใช่ไหมครับ?`, actions: [
      { type: "postback", label: "ยืนยันยกเลิก", data: `cancel-yes:${booking.id}`, displayText: "ยืนยันยกเลิก" },
      { type: "postback", label: "ไม่ยกเลิก", data: "cancel-no", displayText: "ไม่ยกเลิก" },
    ] },
  }]);
}

async function handleCancelYes(ev, id) {
  const { booking, why } = await ownBooking(ev, id);
  if (!booking) return reply(ev.replyToken, [text(why)]);
  const p = booking.extendedProperties.private;
  const who = (booking.summary || "").replace(/^\s*(⏳|✅)\s*(รอยืนยัน|ยืนยันแล้ว)?\s*·?\s*/u, "");
  await google(`${eventsPath()}/${booking.id}`, { method: "PATCH", body: {
    summary: `❌ ลูกค้ายกเลิก · ${who}`,
    transparency: "transparent", // shows as free: the slot opens again on the booking page
    colorId: "8",
    extendedProperties: { private: { ...p, cancelled: "1", cancelledAt: new Date().toISOString() } },
  } });
  return reply(ev.replyToken, [text(`ยกเลิกนัด ${whenText(booking)} เรียบร้อยแล้วครับ ถ้าอยากนัดใหม่ เลือกเวลาได้ที่ ${SITE}/book.html`)]);
}

async function handleCode(ev, code) {
  const userId = ev.source?.userId;
  const found = ((await google(eventsPath(), { query: {
    privateExtendedProperty: `code=${code}`, timeMin: new Date(Date.now() - 86400000).toISOString(), singleEvents: "true",
  } })).items || []).filter((e) => e.status !== "cancelled");
  if (!found.length) return reply(ev.replyToken, [text(`ไม่พบนัดรหัส ${code} ครับ ลองเช็กรหัสอีกครั้ง หรือจองใหม่ได้ที่ ${SITE}/book.html`)]);
  const booking = found[0];
  const priv = booking.extendedProperties?.private || {};
  if (priv.lineUser && priv.lineUser !== userId) return reply(ev.replyToken, [text("รหัสนัดนี้ผูกกับบัญชี LINE อื่นไปแล้วครับ ถ้าเป็นนัดของคุณ ทักแอดมินในแชตนี้ได้เลย")]);
  if (isCancelled(booking)) return reply(ev.replyToken, [text(`นัดรหัส ${code} ถูกยกเลิกไปแล้วครับ จองใหม่ได้ที่ ${SITE}/book.html`)]);
  if (!priv.lineUser && userId) {
    await google(`${eventsPath()}/${booking.id}`, { method: "PATCH", body: { extendedProperties: { private: { ...priv, lineUser: userId } } } });
  }
  return reply(ev.replyToken, [
    text("ได้รับนัดของคุณแล้วครับ 🙌 นี่คือบัตรนัด เมื่อทีมยืนยันจะส่งลิงก์ Google Meet ไปที่อีเมลที่ให้ไว้ พิมพ์ \"นัดของฉัน\" เพื่อดูบัตรนัดได้ทุกเมื่อ"),
    flex([card(booking)], "บัตรนัดคุย 15 นาที กับ Bebetter"),
  ]);
}

async function handleMine(ev) {
  const userId = ev.source?.userId;
  const mine = userId ? ((await google(eventsPath(), { query: {
    privateExtendedProperty: `lineUser=${userId}`, timeMin: new Date().toISOString(), singleEvents: "true", orderBy: "startTime",
  } })).items || []).filter((e) => !isCancelled(e)) : [];
  if (!mine.length) return reply(ev.replyToken, [text(`ยังไม่มีนัดที่ผูกกับ LINE นี้ครับ จองได้ที่ ${SITE}/book.html แล้วส่งรหัสนัดมาในแชตนี้`)]);
  return reply(ev.replyToken, [flex(mine.map(card), `นัดของคุณ ${mine.length} นัด`)]);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const raw = await rawBody(req);
  if (!validSignature(raw, req.headers["x-line-signature"])) return res.status(401).json({ error: "signature" });
  let payload;
  try { payload = JSON.parse(raw.toString("utf8")); } catch { return res.status(400).json({ error: "json" }); }
  const events = payload.events || [];

  let mineToHandle = [];
  for (const ev of events) {
    if (ev.type === "postback") {
      const d = String(ev.postback?.data || "");
      if (d.startsWith("cancel:")) mineToHandle.push(["cancel-ask", ev, d.slice(7)]);
      else if (d.startsWith("cancel-yes:")) mineToHandle.push(["cancel-yes", ev, d.slice(11)]);
      else if (d === "cancel-no") mineToHandle.push(["cancel-no", ev]);
      continue;
    }
    const t = ev.type === "message" && ev.message?.type === "text" ? ev.message.text : "";
    const code = t.match(CODE_RE)?.[0]?.toUpperCase();
    if (code) mineToHandle.push(["code", ev, code]);
    else if (MINE_RE.test(t)) mineToHandle.push(["mine", ev]);
  }

  // not ours (or LINE's "verify" ping with no events): hand the untouched body to the old webhook
  if (!mineToHandle.length) {
    const forward = process.env.LINE_FORWARD_WEBHOOK_URL;
    // set to this very endpoint by mistake, it would forward to itself forever
    const toSelf = (() => { try { return !!forward && /^\/api\/line-webhook\/?$/.test(new URL(forward).pathname); } catch { return true; } })(); // unparseable counts as unusable
    if (toSelf) console.error("line-webhook: LINE_FORWARD_WEBHOOK_URL points at this webhook itself; not forwarding. Set it to the OA's previous webhook URL, or remove it.");
    if (forward && !toSelf && events.length) {
      try {
        const r = await fetch(forward, { method: "POST", headers: { "content-type": "application/json", "x-line-signature": req.headers["x-line-signature"] }, body: raw });
        if (!r.ok) console.error("forward:", r.status);
      } catch (err) { console.error("forward:", err.message); }
    }
    return res.status(200).json({ ok: true });
  }

  if (!env().ready || !process.env.LINE_CHANNEL_ACCESS_TOKEN) { console.error("line-webhook: not configured"); return res.status(200).json({ ok: false }); }
  const run = {
    code: handleCode, mine: handleMine, "cancel-ask": handleCancelAsk, "cancel-yes": handleCancelYes,
    "cancel-no": (ev) => reply(ev.replyToken, [text("โอเคครับ นัดยังอยู่เหมือนเดิม 🙌")]),
  };
  for (const [kind, ev, arg] of mineToHandle) {
    try { await run[kind](ev, arg); }
    catch (err) {
      console.error("line-webhook:", err.message);
      await reply(ev.replyToken, [text("ขอโทษครับ ระบบนัดขัดข้องชั่วคราว ทักแอดมินในแชตนี้ได้เลย เดี๋ยวทีมช่วยดูให้")]).catch(() => {});
    }
  }
  return res.status(200).json({ ok: true }); // LINE wants a 200 even when we couldn't help
};
module.exports.card = card; // for tests and the preview tool
