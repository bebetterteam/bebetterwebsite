/* Bebetter — service landing pages (built by tools/build.js). Needs core.js.
   All the copy is already in the HTML (for search engines); this only adds motion
   and the FAQ accordion, the same one as on the home page. */
boot(() => {
  faq();
  if (reduce) return;
  gsap.timeline({ delay: 0.15 })
    .from(".sv-crumbs, .sv-hero .pill", { y: 20, opacity: 0, duration: 0.6, stagger: 0.06, ease: "expo.out" })
    .from(".sv-hero h1", { y: 50, opacity: 0, duration: 1, ease: "expo.out" }, 0.1)
    .from(".sv-hero .spark", { scale: 0, rotation: -120, duration: 0.8, ease: "back.out(2.4)" }, 0.6)
    .from(".sv-lead, .sv-hero .sv-ctas", { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: "expo.out" }, 0.35)
    .from(".sv-hero .blob", { scale: 0.3, rotation: -90, opacity: 0, duration: 1.2, ease: "expo.out" }, 0.2);
  gsap.from(".sv-prices .pane", { y: 80, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".sv-prices", start: "top 80%" } });
  gsap.from(".sv-prices .offer li", { x: -30, opacity: 0, duration: 0.7, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: ".sv-prices .offer", start: "top 85%" } });
  gsap.from(".sv-who li", { y: 50, opacity: 0, duration: 0.8, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".sv-who ul", start: "top 85%" } });
  gsap.from(".sv-how li", { y: 50, opacity: 0, rotation: (i) => (i % 2 ? 2 : -2), duration: 0.8, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".sv-how ol", start: "top 85%" } });
  $$(".sv-who .stk, .pane-art .stk").forEach((s, i) => gsap.to(s, { y: -6, rotation: i % 2 ? 8 : -8, duration: 1.8 + (i % 3) * 0.3, repeat: -1, yoyo: true, ease: "sine.inOut" }));
});

function faq() {
  const items = $$(".qa");
  if (!items.length) return;
  const stickers = ["#spark", "#heart", "#smiley", "#bolt"];
  const tilt = [-1.6, 1.4, -1.1, 1.8, -1.4, 1.2, -1.8];
  const set = (li, open) => {
    const btn = $(".qa-q", li), panel = $(".qa-a", li), card = $(".qa-card", li), i = items.indexOf(li);
    li.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    gsap.to(panel, { height: open ? "auto" : 0, duration: reduce ? 0 : open ? 0.6 : 0.45, ease: open ? "expo.out" : "power3.inOut", overwrite: true, onComplete: () => ScrollTrigger.refresh() });
    gsap.to(card, { rotation: open ? tilt[i % tilt.length] : 0, scale: open ? 1.015 : 1, duration: reduce ? 0 : 0.6, ease: "back.out(1.8)", overwrite: true });
    let stk = $(".stk", li);
    if (open && !stk) {
      li.insertAdjacentHTML("beforeend", `<span class="stk" aria-hidden="true"><svg><use href="${stickers[i % stickers.length]}"/></svg></span>`);
      stk = $(".stk", li);
      if (!reduce) gsap.from(stk, { scale: 0, rotation: -90, duration: 0.6, delay: 0.15, ease: "back.out(2.6)" });
    } else if (!open && stk) {
      gsap.to(stk, { scale: 0, rotation: 60, duration: reduce ? 0 : 0.3, ease: "power2.in", onComplete: () => stk.remove() });
    }
  };
  items.forEach((li) => $(".qa-q", li).addEventListener("click", () => {
    const open = !li.classList.contains("open");
    items.forEach((o) => o !== li && o.classList.contains("open") && set(o, false));
    set(li, open);
  }));
  set(items[0], true);
  if (reduce) return;
  gsap.from(items, { y: 60, opacity: 0, duration: 0.9, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".qa-list", start: "top 82%" } });
}
