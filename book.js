/* Bebetter — "book a 15-minute call" page. Needs core.js (and i18n.js for tr / LANG).
   1. /api/availability tells us which times are busy on the BeBetter and "Bebetter calls"
      calendars, so taken slots are crossed out and full days greyed out.
   2. The visitor picks a time, fills a short form and confirms. /api/book checks the slot is
      still free and puts the booking straight into the "Bebetter calls" calendar.
   3. The team adds a Google Meet link and invites the visitor's email.
   If the API can't be reached (local preview, Google down), every slot stays open and the
   booking falls back to a ready-typed LINE message or email, so nothing gets lost. */

/* ── Opening hours: keep in step with HOURS in /api/book.js ── */
const BOOKING = {
  lineId: "@423lcwcr",          // LINE OA for the optional chat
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
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

let busy = []; // [[startMs, endMs], …] from the calendars; empty until it loads (or if it can't)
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
  const fromLink = new URLSearchParams(location.search).get("topic");
  const state = { y: today.y, m: today.m, day: null, time: null, topic: topics[fromLink] ? fromLink : null };

  /* ── step 1: calendar + times ───────────────────────── */
  const grid = $(".bk-days"), monthLbl = $(".bk-month"), prev = $(".bk-prev"), next = $(".bk-next");
  const slotsEl = $(".bk-slots"), slotsHead = $(".bk-slots-head"), legend = $(".bk-legend"), notice = $(".bk-notice");
  // weekday initials, Monday first (1 Nov 2026 was a Sunday)
  $(".bk-wk").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((i) => `<span>${fmt(new Date(Date.UTC(2026, 10, 1 + i)), { weekday: "short" })}</span>`).join("");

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
      legend.hidden = true;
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
  const render = () => { renderMonth(); renderSlots(); syncNext(); };

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-day");
    if (!b || b.disabled) return;
    state.day = b.dataset.key; state.time = null; notice.hidden = true;
    render();
  });
  slotsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-slot");
    if (!b || b.disabled) return;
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
  // keep the visitor's pick unless it's now taken
  function keepPickValid() {
    if (!state.day) return firstFree();
    const [y, m, d] = state.day.split("-").map(Number);
    if (!hasFree(y, m - 1, d)) { state.time = null; firstFree(); }
    else if (state.time != null && isTaken(bkkInstant(y, m - 1, d, state.time).getTime())) state.time = null;
  }
  // busy times from the calendars; the page works without them
  function loadBusy() {
    return fetch("/api/availability", { headers: { accept: "application/json" }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => { busy = Array.isArray(data.busy) ? data.busy : []; keepPickValid(); render(); })
      .catch(() => { /* no calendar (local preview, or not set up yet): every slot stays open */ });
  }
  firstFree(); render(); loadBusy();

  /* ── steps: 1 pick → 2 details → 3 booked (or a LINE/email fallback) ── */
  const steps = $$(".bk-step", card), dots = $$(".bk-progress li");
  const stepEl = { pick: $(".bk-pick"), form: $(".bk-form"), done: $(".bk-done"), fallback: $(".bk-fallback") };
  const order = { pick: 0, form: 1, done: 2, fallback: 2 };
  function show(name) {
    steps.forEach((s) => (s.hidden = s !== stepEl[name]));
    dots.forEach((d, i) => d.classList.toggle("is-on", i <= order[name]));
    if (!reduce) gsap.from(stepEl[name], { y: 24, opacity: 0, duration: 0.5, ease: "expo.out" });
    if (name !== "pick") card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function when() {
    const [y, m, d] = state.day.split("-").map(Number);
    const start = bkkInstant(y, m - 1, d, state.time);
    return {
      start, end: new Date(start.getTime() + BOOKING.callMinutes * 60000),
      date: fmt(new Date(Date.UTC(y, m - 1, d)), { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      time: `${hhmm(state.time)}–${hhmm(state.time + BOOKING.callMinutes)}`,
    };
  }

  toForm.onclick = () => {
    const w = when();
    $$(".bk-when").forEach((el) => (el.innerHTML = `<b>${w.date}</b><span>${w.time} · ${tr("Bangkok time")} · Google Meet</span>`));
    err.hidden = true;
    show("form");
    $("#bk-name").focus({ preventScroll: true });
  };
  $(".bk-back").onclick = () => show("pick");
  const note = $("#bk-note");
  note.placeholder = tr("e.g. we sell on Facebook and want a LINE OA shop");
  const handoff = new URLSearchParams(location.hash.slice(1));
  if (handoff.has("assistant-note")) {
    note.value = handoff.get("assistant-note").trim().slice(0, note.maxLength);
    handoff.delete("assistant-note");
    const url = new URL(location.href);
    url.hash = handoff.toString();
    history.replaceState(history.state, "", url);
  }

  // topic chips
  const topicBox = $(".bk-topics");
  topicBox.innerHTML = Object.entries(topics).map(([k, v]) =>
    `<button type="button" class="bk-topic${state.topic === k ? " is-on" : ""}" data-k="${k}" aria-pressed="${state.topic === k}">${tr(v)}</button>`).join("");
  topicBox.addEventListener("click", (e) => {
    const b = e.target.closest(".bk-topic");
    if (!b) return;
    state.topic = state.topic === b.dataset.k ? null : b.dataset.k; // tap again to clear
    $$(".bk-topic", topicBox).forEach((x) => { const on = x.dataset.k === state.topic; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
  });

  const v = (sel) => ($(sel)?.value || "").trim();
  // the same booking as plain text, for LINE / email
  function message() {
    const w = when();
    const always = [
      tr("Hi Bebetter! I'd like to book a free 15-minute call."),
      "",
      `${tr("Day")}: ${w.date}`,
      `${tr("Time")}: ${w.time} (${tr("Bangkok time")})`,
      `${tr("Name")}: ${v("#bk-name")}`,
    ];
    const optional = [
      v("#bk-email") && `${tr("Email")}: ${v("#bk-email")}`,
      v("#bk-contact") && `${tr("Phone / LINE")}: ${v("#bk-contact")}`,
      v("#bk-brand") && `${tr("Brand / shop")}: ${v("#bk-brand")}`,
      state.topic && `${tr("About")}: ${tr(topics[state.topic])}`,
      v("#bk-note") && `${tr("Details")}: ${v("#bk-note")}`,
    ].filter(Boolean);
    return [...always, ...optional].join("\n");
  }
  const lineLink = (text) => `https://line.me/R/oaMessage/${encodeURIComponent(BOOKING.lineId)}/?${encodeURIComponent(text)}`;

  const form = $(".bk-form"), sendBtn = $(".bk-send"), sendLbl = $(".bk-send span"), err = $(".bk-err");
  const fail = (text) => { err.textContent = text; err.hidden = false; };
  function backToPick(text) {
    state.time = null;
    notice.textContent = text; notice.hidden = false;
    loadBusy().finally(() => { keepPickValid(); render(); });
    render(); show("pick");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.classList.add("tried");
    err.hidden = true;
    if (!form.reportValidity()) return;
    const w = when();
    const payload = {
      start: w.start.getTime(), name: v("#bk-name"), email: v("#bk-email"), contact: v("#bk-contact"),
      brand: v("#bk-brand"), topic: state.topic, note: v("#bk-note"), website: v("[name=website]"),
    };
    sendBtn.disabled = true; sendBtn.classList.add("is-busy"); sendLbl.textContent = tr("booking…");
    let r = null, body = {};
    try {
      r = await fetch("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      body = await r.json().catch(() => ({}));
    } catch { r = null; }
    sendBtn.disabled = false; sendBtn.classList.remove("is-busy"); sendLbl.textContent = tr("confirm booking");

    if (r && r.ok) return booked(w, payload.email, body.code);
    if (r && r.status === 409) { busy.push([w.start.getTime(), w.end.getTime()]); return backToPick(tr("Someone just booked that time. Please pick another one.")); }
    if (r && r.status === 400 && body.error === "email") return fail(tr("Please check your email address."));
    if (r && r.status === 400 && body.error === "slot") return backToPick(tr("That time can't be booked any more. Please pick another one."));
    if (r && r.status === 429) return fail(tr("You already have calls booked with us. Chat with us on LINE if you need another time."));
    fallback(w); // the API isn't there or Google failed: hand the booking over by LINE / email
  });

  function calLink(w, title, details) {
    const g = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${g(w.start)}/${g(w.end)}&details=${encodeURIComponent(details)}`;
  }
  function booked(w, email, code) {
    busy.push([w.start.getTime(), w.end.getTime()]);
    $(".bk-done .bk-done-when").innerHTML = `<b>${w.date}</b><span>${w.time} · ${tr("Bangkok time")}</span>`;
    $(".bk-done-email").textContent = email;
    $(".bk-cal").href = calLink(w, tr("Bebetter · 15-minute call"), tr("We'll email you the Google Meet link."));
    // the code is what links this booking to the visitor's LINE account (see /api/line-webhook)
    $(".bk-code").hidden = !code;
    $(".bk-code-val").textContent = code || "";
    $(".bk-line").href = lineLink(code
      ? `${tr("My booking code")} ${code}`
      : `${tr("Hi Bebetter! I've booked a call on")} ${w.date} ${w.time} ${tr("(Bangkok time)")} · ${v("#bk-name")}`);
    show("done");
    if (!reduce) gsap.from(".bk-done .stk", { scale: 0, rotation: -120, duration: 0.8, ease: "back.out(2.4)", delay: 0.1 });
  }
  function fallback(w) {
    const text = message();
    $(".bk-fallback .bk-done-when").innerHTML = `<b>${w.date}</b><span>${w.time} · ${tr("Bangkok time")}</span>`;
    $(".bk-relaunch").href = lineLink(text);
    $(".bk-mail").href = `mailto:${BOOKING.email}?subject=${encodeURIComponent(tr("Booking a 15-minute call"))}&body=${encodeURIComponent(text)}`;
    show("fallback");
  }
  $(".bk-again").onclick = () => { state.time = null; render(); show("pick"); };

  if (reduce) return;
  gsap.from(".bk-hero > *", { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" });
  gsap.from(card, { y: 80, opacity: 0, rotation: 2, duration: 1.1, ease: "expo.out", delay: 0.2 });
  gsap.from(".bk-hero .stk", { scale: 0, rotation: -90, duration: 0.8, delay: 0.6, ease: "back.out(2.2)" });
}
