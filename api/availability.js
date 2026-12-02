/* GET /api/availability → { busy: [[startMs, endMs], …] }
   The booking page hides any slot that overlaps a busy block on the Bebetter Google Calendar.
   Uses the Calendar free/busy API, so only start and end times ever leave Google: no titles,
   no guests, no notes. Auth is a Google Cloud service account the calendar is shared with.

   Env vars (Vercel project settings):
     BOOKING_CALENDAR_ID  the calendar's ID, e.g. bebetter.th.official@gmail.com
     GOOGLE_SA_EMAIL      service account email, e.g. booking@<project>.iam.gserviceaccount.com
     GOOGLE_SA_KEY        that account's private key (the "private_key" field of its JSON key)

   No npm packages: the JWT is signed with Node's own crypto. */
const crypto = require("crypto");

const AHEAD_DAYS = 32; // a little past the booking page's 30-day window
let cached = null;     // { token, exp } – reused while the function instance stays warm

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const key = (process.env.GOOGLE_SA_KEY || "").replace(/\\n/g, "\n"); // env UIs often store \n literally
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({
    iss: process.env.GOOGLE_SA_EMAIL,
    scope: "https://www.googleapis.com/auth/calendar.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = crypto.createSign("RSA-SHA256").update(unsigned).sign(key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
  });
  if (!r.ok) throw new Error(`token ${r.status}: ${await r.text()}`);
  const { access_token, expires_in } = await r.json();
  cached = { token: access_token, exp: now + (expires_in || 3600) };
  return access_token;
}

module.exports = async (req, res) => {
  const calendarId = process.env.BOOKING_CALENDAR_ID;
  if (!calendarId || !process.env.GOOGLE_SA_EMAIL || !process.env.GOOGLE_SA_KEY) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({ error: "availability is not configured" });
  }
  try {
    const timeMin = new Date();
    const timeMax = new Date(Date.now() + AHEAD_DAYS * 86400000);
    const r = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
      method: "POST",
      headers: { authorization: `Bearer ${await accessToken()}`, "content-type": "application/json" },
      body: JSON.stringify({ timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), items: [{ id: calendarId }] }),
    });
    if (!r.ok) throw new Error(`freeBusy ${r.status}: ${await r.text()}`);
    const cal = (await r.json()).calendars?.[calendarId];
    // "notFound" here almost always means the calendar isn't shared with the service account
    if (!cal || cal.errors?.length) throw new Error(`calendar: ${JSON.stringify(cal?.errors || "missing")}`);
    const busy = cal.busy.map((b) => [Date.parse(b.start), Date.parse(b.end)]);
    // a minute at the edge keeps Google quiet; a just-added event shows within ~1 minute
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ busy });
  } catch (err) {
    console.error("availability:", err.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: "calendar unavailable" });
  }
};
