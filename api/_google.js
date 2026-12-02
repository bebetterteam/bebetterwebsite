/* Shared by /api/availability and /api/book (Vercel doesn't serve files that start with "_").
   Talks to Google Calendar as a service account. No npm packages: the JWT is signed with
   Node's own crypto.

   Env vars (Vercel project settings):
     BOOKING_CALENDAR_ID        main BeBetter calendar, shared "free/busy only"
     BOOKING_WRITE_CALENDAR_ID  "Bebetter calls" calendar, shared "edit"; bookings go here.
                                Optional: without it bookings go to BOOKING_CALENDAR_ID.
     GOOGLE_SA_EMAIL            service account email (client_email in its JSON key)
     GOOGLE_SA_KEY              its private key (private_key in the JSON key) */
const crypto = require("crypto");

const SCOPES = "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events";
let cached = null; // { token, exp }: reused while the function instance stays warm

const env = () => {
  const read = process.env.BOOKING_CALENDAR_ID;
  const write = process.env.BOOKING_WRITE_CALENDAR_ID || read;
  return { read, write, ready: !!(read && process.env.GOOGLE_SA_EMAIL && process.env.GOOGLE_SA_KEY) };
};

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 60 > now) return cached.token;
  const key = (process.env.GOOGLE_SA_KEY || "").replace(/\\n/g, "\n"); // env UIs often keep \n literally
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({
    iss: process.env.GOOGLE_SA_EMAIL, scope: SCOPES, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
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

async function google(path, { method = "GET", body, query } = {}) {
  const url = new URL(`https://www.googleapis.com/calendar/v3/${path}`);
  if (query) for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
  const r = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${await accessToken()}`, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 204) return null;
  if (!r.ok) throw new Error(`${method} ${path} ${r.status}: ${await r.text()}`);
  return r.json();
}

/* Busy blocks across the main and the bookings calendar, as [[startMs, endMs], …].
   "notFound" from Google almost always means a calendar isn't shared with the service account. */
async function busyBetween(timeMin, timeMax) {
  const { read, write } = env();
  const ids = [...new Set([read, write])];
  const data = await google("freeBusy", { method: "POST", body: { timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), items: ids.map((id) => ({ id })) } });
  const busy = [];
  for (const id of ids) {
    const cal = data.calendars?.[id];
    if (!cal || cal.errors?.length) throw new Error(`calendar ${id}: ${JSON.stringify(cal?.errors || "missing")}`);
    for (const b of cal.busy) busy.push([Date.parse(b.start), Date.parse(b.end)]);
  }
  return busy.sort((a, b) => a[0] - b[0]);
}

module.exports = { env, google, busyBetween };
