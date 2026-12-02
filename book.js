/* Bebetter — "book a 15-minute call" page. Needs core.js (and i18n.js for tr / LANG).
   The visitor picks a day and a time, fills a short form, and the booking is handed to our
   LINE OA as a ready-typed message. The team confirms it there, adds it to the Bebetter
   Google Calendar and sends the Google Meet link.
   /api/availability reads that calendar's busy times, so a confirmed call (or anything else
   on the calendar) shows as taken here. If the API can't be reached, every slot stays open
   and the team sorts clashes out on LINE, same as before. */

/* ── Opening hours: change these, nothing else needs to move ── */
const BOOKING = {
  lineId: "@423lcwcr",          // LINE OA that receives the booking
  email: "bebetter.th.official@gmail.com",
  days: [1, 2, 3, 4, 5],        // 0 = Sunday … 6 = Saturday
  from: "10:00",                // first start time, Bangkok time
  to: "17:00",                  // nothing starts at or after this
  every: 30,                    // minutes between start times (a 15-minute call + a buffer)
  callMinutes: 15,
  leadHours: 3,                 // earliest booking from now
  aheadDays: 30,                // how far ahead people can book
  closed: [],                   // dates we're off, e.g. "2026-12-31"
};

const BKK = 7 * 60; // Bangkok is UTC+7 all year (no daylight saving)
const pad = (n) => String(n).padStart(2, "0");
const ymd = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
// The instant a Bangkok wall-clock time happens, whatever the visitor's own time zone is.
const bkkInstant = (y, m, d, minutes) => new Date(Date.UTC(y, m, d, 0, minutes - BKK));
// Today's date in Bangkok.
const bkkToday = () => { const t = new Date(Date.now() + BKK * 60000); return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() }; };
const locale = () => (LANG === "th" ? "th-TH" : "en-GB");
const fmt = (date, opts) => date.toLocaleDateString(locale(), { timeZone: "Asia/Bangkok", ...opts });
const hhmm = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

let busy = []; // [[startMs, endMs], …] from the calendar; empty until it loads (or if it can't)
const isTaken = (start) => { const end = start + BOOKING.callMinutes * 60000; return busy.some(([a, b]) => start < b && end > a); };

// Every bookable start time on a day, each marked free or taken.
function slotsFor(y, m, d) {
  const wd = new Date(Date.UTC(y, m, d)).getUTCDay();
  if (!BOOKING.days.includes(wd) || BOOKING.closed.includes(ymd(y, m, d))) return [];
  const earliest = Date.now() + BOOKING.leadHours * 3600000;
  const out = [];
  for (let t = toMin(BOOKING.from); t < toMin(BOOKING.to); t += BOOKING.every) {
    const at = bkkInstant(y, m, d, t).getTime();
    if (at >= earliest) out.push({ t, free: !isTaken(at) });
  }
  return out;
}
const hasFree = (y, m, d) => slotsFor(y, m, d).some((s) => s.free);

boot(book);

function book() {
  const card = $(".bk-card");
  const today = bkkToday();
  const lastDay = new Date(Date.UTC(today.y, today.m, today.d + BOOKING.aheadDays));
  const topics = { web: "web", line: "LINE OA", content: "content", pr: "marketing & PR", unsure: "not sure yet" };
  const state = { y: today.y, m: today.m, day: null, time: null, topic: topics[new URLSearchParams(location.search).get("topic")] ? new URLSearchParams(location.search).get("topic") : null };

  /* ── step 1: calendar + times ───────────────────────── */
  const grid = $(".bk-days"), monthLbl = $(".bk-month"), prev = $(".bk-prev"), next = $(".bk-next");
  const slotsEl = $(".bk-slots"), slotsHead = $(".bk-slots-head"), legend = $(".bk-legend");
  const wk = $(".bk-wk");
  // weekday initials, Monday first
  wk.innerHTML = [1, 2, 3, 4, 5, 6, 0].map((i) => `<span>${fmt(new Date(Date.UTC(2026, 10, 1 + ((i - 0 + 7) % 7))), { weekday: "short" })}</span>`).join("");

  function renderMonth() {
    const first = new Date(Date.UTC(state.y, state.m, 1));
    monthLbl.textContent = fmt(first, { month: "long", year: "numeric" });
    const offset = (first.getUTCDay() + 6) % 7; // Monday-first grid
    const count = new Date(Date.UTC(state.y, state.m + 1, 0)).getUTCDate();
    let html = "";
    for (let i = 0; i < offset; i++) html += `<span class="bk-pad"></span>`;
    for (let d = 1; d <= count; d++) {
      const key = ymd(state.y, state.m, d);
      const date = new Date(Date.UTC(state.y, state.m, d));
      const past = date < new Date(Date.UTC(today.y, today.m, today.d));
      const free = !past && date <= lastDay && hasFree(state.y, state.m, d);
      const isToday = state.y === today.y && state.m === today.m && d === today.d;
      html += `<button type="button" class="bk-day${isToday ? " is-today" : ""}${state.day === key ? " is-on" : ""}" data-key="${key}" ${free ? "" : "disabled"} aria-pressed="${state.day === key}" aria-label="${fmt(date, { weekday: "long", day: "numeric", month: "long" })}">${d}</button>`;
    }
    grid.innerHTML = html;
    prev.disabled = state.y === today.y && state.m === today.m;
    next.disabled = new Date(Date.UTC(state.y, state.m + 1, 1)) > lastDay;
  }

  function renderSlots() {
    if (!state.day) {
      slotsHead.textContent = tr("Pick a day first");
      slotsEl.innerHTML = `<p class="bk-empty">${tr("Open days are in bold. We talk Monday to Friday, Bangkok time.")}</p>`;
      return;
    }
    const [y, m, d] = state.day.split("-").map(Number);
    slotsHead.textContent = fmt(new Date(Date.UTC(y, m - 1, d)), { weekday: "long", day: "numeric", month: "long" });
    const slots = slotsFor(y, m - 1, d);
    slotsEl.innerHTML = slots.map(({ t, free }) => free
      ? `<button type="button" class="bk-slot${state.time === t ? " is-on" : ""}" data-t="${t}" aria-pressed="${state.time === t}">${hhmm(t)}</button>`
      : `<button type="button" class="bk-slot is-taken" disabled aria-label="${hhmm(t)} ${tr("taken")}"><s>${hhmm(t)}</s></button>`).join("");
    legend.hidden = !slots.some((s) => !s.free);
    if (!reduce) gsap.from($$(".bk-slot", slotsEl), { y: 14, opacity: 0, duration: 0.4, stagger: 0.025, ease: "power3.out" });
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-day");
    if (!b || b.disabled) return;
    state.day = b.dataset.key; state.time = null;
    renderMonth(); renderSlots(); syncNext();
  });
  slotsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-slot");
    if (!b) return;
    state.time = +b.dataset.t;
    $$(".bk-slot", slotsEl).forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
    syncNext();
  });
  prev.onclick = () => { state.m--; if (state.m < 0) { state.m = 11; state.y--; } renderMonth(); };
  next.onclick = () => { state.m++; if (state.m > 11) { state.m = 0; state.y++; } renderMonth(); };

  const toForm = $(".bk-go");
  function syncNext() { toForm.disabled = state.time == null; }

  // open on the first day that still has a free slot
  function firstFree() {
    for (let i = 0; i <= BOOKING.aheadDays; i++) {
      const dt = new Date(Date.UTC(today.y, today.m, today.d + i));
      if (hasFree(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())) {
        state.y = dt.getUTCFullYear(); state.m = dt.getUTCMonth();
        state.day = ymd(state.y, state.m, dt.getUTCDate());
        return;
      }
    }
    state.day = null;
  }
  firstFree();
  renderMonth(); renderSlots(); syncNext();

  // busy times from the calendar; the page works without them
  fetch("/api/availability", { headers: { accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((data) => {
      busy = Array.isArray(data.busy) ? data.busy : [];
      if (!busy.length) return;
      // a pick made before the calendar arrived may now be taken
      if (state.day) {
        const [y, m, d] = state.day.split("-").map(Number);
        if (!hasFree(y, m - 1, d)) firstFree();
        else if (state.time != null && isTaken(bkkInstant(y, m - 1, d, state.time).getTime())) state.time = null;
      }
      renderMonth(); renderSlots(); syncNext();
    })
    .catch(() => { /* no calendar (local preview, or not set up yet): every slot stays open */ });

  /* ── steps: 1 pick → 2 details → 3 sent ─────────────── */
  const steps = $$(".bk-step", card), dots = $$(".bk-progress li");
  function show(n) {
    steps.forEach((s, i) => (s.hidden = i !== n));
    dots.forEach((d, i) => d.classList.toggle("is-on", i <= n));
    if (!reduce) gsap.from(steps[n], { y: 24, opacity: 0, duration: 0.5, ease: "expo.out" });
    if (n > 0) card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function whenText() {
    const [y, m, d] = state.day.split("-").map(Number);
    const date = fmt(new Date(Date.UTC(y, m - 1, d)), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return { date, time: `${hhmm(state.time)}–${hhmm(state.time + BOOKING.callMinutes)}` };
  }

  toForm.onclick = () => {
    const w = whenText();
    $$(".bk-when").forEach((el) => (el.innerHTML = `<b>${w.date}</b><span>${w.time} · ${tr("Bangkok time")} · Google Meet</span>`));
    show(1);
    $("#bk-name").focus({ preventScroll: true });
  };
  $(".bk-back").onclick = () => show(0);

  $("#bk-note").placeholder = tr("e.g. we sell on Facebook and want a LINE OA shop");

  // topic chips
  const topicBox = $(".bk-topics");
  topicBox.innerHTML = Object.entries(topics).map(([k, v]) =>
    `<button type="button" class="bk-topic${state.topic === k ? " is-on" : ""}" data-k="${k}" aria-pressed="${state.topic === k}">${tr(v)}</button>`).join("");
  topicBox.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-topic");
    if (!b) return;
    state.topic = b.dataset.k;
    $$(".bk-topic", topicBox).forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
  });

  function message() {
    const w = whenText();
    const v = (id) => $(id).value.trim();
    const lines = [
      tr("Hi Bebetter! I'd like to book a free 15-minute call."),
      "",
      `${tr("Day")}: ${w.date}`,
      `${tr("Time")}: ${w.time} (${tr("Bangkok time")})`,
      `${tr("Name")}: ${v("#bk-name")}`,
    ];
    if (v("#bk-email")) lines.push(`${tr("Email")}: ${v("#bk-email")}`);
    if (v("#bk-brand")) lines.push(`${tr("Brand / shop")}: ${v("#bk-brand")}`);
    if (state.topic) lines.push(`${tr("About")}: ${tr(topics[state.topic])}`);
    if (v("#bk-note")) lines.push(`${tr("Details")}: ${v("#bk-note")}`);
    return lines.join("\n");
  }

  const form = $(".bk-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("tried");
    if (!form.reportValidity()) return;
    const text = message();
    const lineUrl = `https://line.me/R/oaMessage/${encodeURIComponent(BOOKING.lineId)}/?${encodeURIComponent(text)}`;
    window.open(lineUrl, "_blank", "noopener");
    // step 3: what happens next, plus a way out if LINE didn't open
    const w = whenText();
    $(".bk-done-when").innerHTML = `<b>${w.date}</b><span>${w.time} · ${tr("Bangkok time")}</span>`;
    $(".bk-relaunch").href = lineUrl;
    $(".bk-mail").href = `mailto:${BOOKING.email}?subject=${encodeURIComponent(tr("Booking a 15-minute call"))}&body=${encodeURIComponent(text)}`;
    const [y, m, d] = state.day.split("-").map(Number);
    const g = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const start = bkkInstant(y, m - 1, d, state.time), end = bkkInstant(y, m - 1, d, state.time + BOOKING.callMinutes);
    $(".bk-cal").href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(tr("Bebetter · 15-minute call (waiting for confirmation)"))}&dates=${g(start)}/${g(end)}&details=${encodeURIComponent(tr("We'll confirm on LINE and send the Google Meet link."))}`;
    show(2);
    if (!reduce) gsap.from(".bk-done .stk", { scale: 0, rotation: -120, duration: 0.8, ease: "back.out(2.4)", delay: 0.1 });
  });
  $(".bk-again").onclick = () => { state.time = null; renderSlots(); syncNext(); show(0); };

  if (reduce) return;
  gsap.from(".bk-hero > *", { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" });
  gsap.from(card, { y: 80, opacity: 0, rotation: 2, duration: 1.1, ease: "expo.out", delay: 0.2 });
  gsap.from(".bk-hero .stk", { scale: 0, rotation: -90, duration: 0.8, delay: 0.6, ease: "back.out(2.2)" });
}
