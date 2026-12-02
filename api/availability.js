/* GET /api/availability → { busy: [[startMs, endMs], …] }
   The booking page crosses out any slot that overlaps a busy block on the main BeBetter
   calendar or the "Bebetter calls" calendar. Free/busy only: no titles, guests or notes
   ever leave Google. Setup and env vars: see _google.js. */
const { env, busyBetween } = require("./_google");

const AHEAD_DAYS = 32; // a little past the booking page's 30-day window

module.exports = async (req, res) => {
  if (!env().ready) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({ error: "availability is not configured" });
  }
  try {
    const busy = await busyBetween(new Date(), new Date(Date.now() + AHEAD_DAYS * 86400000));
    // short edge cache: a new booking or a calendar edit shows within ~20 seconds
    res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=60");
    return res.status(200).json({ busy });
  } catch (err) {
    console.error("availability:", err.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: "calendar unavailable" });
  }
};
