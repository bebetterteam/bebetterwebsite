#!/usr/bin/env node
/* Bebetter site build → dist/   (no dependencies; Vercel runs `node tools/build.js`)

   The source pages (index.html, news.html, post.html, book.html, assistant.html) stay exactly as we edit
   them: English text that i18n.js swaps to Thai in the browser. That's invisible to search
   engines, so this script writes real pages instead:

     /                    Thai home          /en              English home
     /news, /news/<slug>  Thai news + posts  /en/news, …      English
     /book                Thai booking       /en/book
     /assistant           Thai AI assistant  /en/assistant
     /services/<slug>     Thai service pages /en/services/<slug>
     sitemap.xml · robots.txt · llms.txt

   Each page gets its text baked into the HTML (the same swap i18n.js does), its own
   <title> / description / canonical / hreflang / Open Graph, JSON-LD structured data,
   and absolute links. News and articles are pre-rendered with blog.js's own builders.
   Service prices come from the panels in index.html, so the home page stays the one
   place to change them. */
const fs = require("fs"), path = require("path"), vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SITE = "https://www.bebetter-th.com";
const LINE_URL = "https://line.me/R/ti/p/@423lcwcr";
const EMAIL = "bebetter.th.official@gmail.com";
const SERVICES = require("./services.js");
const { decode, strip, servicePanes } = require("./service-panes.js");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const LANGS = ["th", "en"];
const homeUrl = (lang) => (lang === "th" ? "/" : "/en");
const base = (lang) => (lang === "th" ? "/" : "/en/");
const abs = (p) => SITE + (p === "/" ? "/" : p);

/* ── HTML helpers ─────────────────────────────────────── */
const encText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const encAttr = (s) => encText(s).replace(/"/g, "&quot;");

/* Same swap as i18n.js does in the browser: whole text nodes, plus aria-label and alt. */
function translate(html, TH) {
  return html.split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]+>)/).map((part) => {
    if (!part) return part;
    if (part[0] === "<") {
      if (/^<(script|style|!--)/i.test(part)) return part;
      return part.replace(/\s(aria-label|alt)="([^"]*)"/g, (m, a, v) => { const k = decode(v); return TH[k] != null ? ` ${a}="${encAttr(TH[k])}"` : m; });
    }
    const text = decode(part), key = text.trim();
    if (!key || TH[key] == null) return part;
    return encText(text.replace(key, TH[key]));
  }).join("");
}

/* Relative source links → absolute site links for a language. */
function rewriteLinks(html, lang) {
  const fix = (u) => {
    if (/^(https?:|mailto:|tel:|data:|#|\/\/|javascript:)/i.test(u) || u.startsWith("/")) return u;
    let m;
    if ((m = u.match(/^index\.html(#.*)?$/))) return homeUrl(lang) + (m[1] || "");
    if ((m = u.match(/^news\.html(#.*)?$/))) return base(lang) + "news" + (m[1] || "");
    if ((m = u.match(/^book\.html(\?[^#]*)?(#.*)?$/))) return base(lang) + "book" + (m[1] || "") + (m[2] || "");
    if (u === "assistant.html") return base(lang) + "assistant";
    if ((m = u.match(/^post\.html\?p=([a-z0-9-]+)/))) return base(lang) + "news/" + m[1];
    if ((m = u.match(/^services\/([a-z0-9-]+)\.html(#.*)?$/))) return base(lang) + "services/" + m[1] + (m[2] || "");
    return "/" + u; // assets, css, js: one shared copy at the root
  };
  return html.replace(/\s(href|src)="([^"]*)"/g, (m, a, u) => ` ${a}="${fix(u)}"`);
}

/* ── i18n + posts + blog.js, run as they would in the browser ── */
function browserBits(lang) {
  const ctx = {
    console, URLSearchParams, Intl, Date, Math, JSON,
    document: { documentElement: { dataset: { lang, base: base(lang) }, lang: "" }, body: { dataset: {} }, querySelectorAll: () => [] },
    location: { search: "", href: "" }, localStorage: { getItem: () => null, setItem() {} }, navigator: { language: lang },
  };
  vm.createContext(ctx);
  vm.runInContext(`${read("i18n.js")}\n${read("posts.js")}\n${read("blog.js")}\nthis.__ = { TH, tr, POSTS, sorted, newsHTML, postHTML, readMins };`, ctx, { filename: "browser-bits.js" });
  return ctx.__;
}
const B = { th: browserBits("th"), en: browserBits("en") };
const TH = B.th.TH;

/* ── shared page chrome, taken from the source pages ─────── */
const SRC = { home: read("index.html"), news: read("news.html"), post: read("post.html"), book: read("book.html"), assistant: read("assistant.html") };
const pick = (html, re) => (html.match(re) || [])[0] || "";
const CHROME = {
  head: pick(SRC.book, /<head>[\s\S]*?<\/head>/),
  sprites: pick(SRC.book, /<!-- Sticker \/ shape library -->[\s\S]*?<\/defs>\s*<\/svg>/),
  cursor: '<div class="cursor" aria-hidden="true">drag</div>',
  header: pick(SRC.book, /<header class="hdr">[\s\S]*?<\/header>/).replace(' aria-current="page"', ""),
  footer: pick(SRC.book, /<!-- 8\. Footer -->[\s\S]*?<\/footer>/),
  libs: pick(SRC.book, /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/lenis[\s\S]*?InertiaPlugin\.min\.js"><\/script>/),
};
const assetVersion = (pick(SRC.home, /styles\.css\?v=([0-9a-z]+)/).match(/v=([0-9a-z]+)/) || [])[1] || "1";

/* ── services, straight from the home page panels ──────── */
const PANES = servicePanes(SRC.home);
const tTH = (s) => (TH[s] != null ? TH[s] : s);
const loc = (lang, s) => (lang === "th" ? tTH(s) : s);

// "฿2,900 one time" → 2900 · "from ฿6,900" → min 6900 · "18% of ad spend" → none
function priceSpec(text) {
  const m = text.match(/฿\s?([\d,]+)/);
  if (!m) return null;
  const n = +m[1].replace(/,/g, "");
  const per = /month|เดือน/.test(text) ? "MON" : null;
  return /^(from|เริ่ม)/i.test(text.trim())
    ? { "@type": "PriceSpecification", minPrice: n, priceCurrency: "THB", ...(per && { unitCode: per }) }
    : { "@type": "UnitPriceSpecification", price: n, priceCurrency: "THB", ...(per && { unitCode: per }) };
}
const ORG_ID = `${SITE}/#org`;
function offersLD(lang, paneKey) {
  return PANES[paneKey].offers.map((o) => {
    const spec = priceSpec(loc(lang, o.price));
    return {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: loc(lang, o.name), description: loc(lang, o.detail) },
      description: loc(lang, o.price),
      ...(spec && { priceSpecification: spec, priceCurrency: "THB" }),
    };
  });
}

/* ── page meta + structured data ──────────────────────── */
const T = {
  th: {
    homeTitle: "Bebetter · เอเจนซี่การตลาดดิจิทัล รับทำเว็บไซต์ LINE OA คอนเทนต์ และ PR กรุงเทพฯ",
    homeDesc: "ทีมเล็กในกรุงเทพฯ รับทำเว็บไซต์ แลนดิ้งเพจ ร้านค้า LINE OA ริชเมนู บอทแอดมิน คอนเทนต์รายเดือน ยิงแอด และ PR สำหรับ SME สตาร์ทอัพ และครีเอเตอร์ ราคาเริ่ม ฿1,290 คุยฟรี 15 นาที",
    newsTitle: "ข่าวสาร คู่มือ และของแจกฟรี · Bebetter",
    newsDesc: "เปิดตัวผลิตภัณฑ์ คู่มือ LINE OA, SEO และ AEO และของแจกฟรีจากทีม Bebetter ในกรุงเทพฯ",
    bookTitle: "จองคุยฟรี 15 นาที ทาง Google Meet · Bebetter",
    bookDesc: "เลือกวันและเวลาคุยกับทีม Bebetter ฟรี 15 นาทีทาง Google Meet เล่าปัญหาให้ฟัง แล้วรับวิธีแก้และราคาภายใน 3 วัน",
    assistantTitle: "ผู้ช่วย AI ของ Bebetter · แนะนำวิธีแก้ปัญหาธุรกิจ",
    assistantDesc: "เล่าปัญหาธุรกิจให้ผู้ช่วย Bebetter ฟัง แล้วรับคำแนะนำเกี่ยวกับโปรดักต์หรือบริการที่เหมาะกับคุณ",
    home: "หน้าแรก", news: "ข่าวสาร", services: "บริการ", locale: "th_TH",
  },
  en: {
    homeTitle: "Bebetter · Digital agency in Bangkok for websites, LINE OA, content & PR",
    homeDesc: "A small Bangkok team building websites, landing pages, LINE OA storefronts, rich menus, chatbots, monthly content, ads and PR for SMEs, startups and creators. From ฿1,290. Free 15-minute call.",
    newsTitle: "News, guides and free kits · Bebetter",
    newsDesc: "Product launches, guides to LINE OA, SEO and AEO, and free kits from the Bebetter team in Bangkok.",
    bookTitle: "Book a free 15-minute Google Meet call · Bebetter",
    bookDesc: "Pick a day and a time for a free 15-minute call with Bebetter. Tell us what's slowing you down; get a solution and a price within 3 days.",
    assistantTitle: "Bebetter AI Assistant · Find a starting point for your business",
    assistantDesc: "Tell Bebetter Assistant what's slowing your business down and find a Bebetter product or service that fits.",
    home: "Home", news: "News", services: "Services", locale: "en_US",
  },
};
const OG_DEFAULT = "/assets/og/bebetter-og.jpg";

function orgLD(lang) {
  return {
    "@type": ["Organization", "ProfessionalService"], "@id": ORG_ID,
    name: "Bebetter", alternateName: ["BE BETTER", "บีเบตเตอร์"], url: SITE + "/",
    logo: SITE + "/assets/logo-mark.png", image: SITE + OG_DEFAULT, email: EMAIL,
    description: T[lang].homeDesc, foundingDate: "2026", priceRange: "฿1,290 – ฿49,900",
    address: { "@type": "PostalAddress", addressLocality: lang === "th" ? "กรุงเทพมหานคร" : "Bangkok", addressCountry: "TH" },
    areaServed: { "@type": "Country", name: "Thailand" }, knowsLanguage: ["th", "en"],
    contactPoint: { "@type": "ContactPoint", contactType: "sales", email: EMAIL, url: LINE_URL, availableLanguage: ["th", "en"] },
    sameAs: [LINE_URL],
    hasOfferCatalog: {
      "@type": "OfferCatalog", name: lang === "th" ? "บริการของ Bebetter" : "Bebetter services",
      itemListElement: SERVICES.map((s) => ({ "@type": "OfferCatalog", name: s[lang].name, url: abs(`${base(lang)}services/${s.slug}`), itemListElement: offersLD(lang, s.pane) })),
    },
  };
}
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(url) })) });
const faqLD = (qa) => ({ "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

function head(html, { lang, url, alt, title, description, image = OG_DEFAULT, type = "website", ld = [] }) {
  const urls = { th: lang === "th" ? url : alt, en: lang === "en" ? url : alt };
  const tags = [
    `<link rel="canonical" href="${abs(url)}" />`,
    `<link rel="alternate" hreflang="th" href="${abs(urls.th)}" />`,
    `<link rel="alternate" hreflang="en" href="${abs(urls.en)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${abs(urls.th)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Bebetter" />`,
    `<meta property="og:locale" content="${T[lang].locale}" />`,
    `<meta property="og:title" content="${encAttr(title)}" />`,
    `<meta property="og:description" content="${encAttr(description)}" />`,
    `<meta property="og:url" content="${abs(url)}" />`,
    `<meta property="og:image" content="${SITE}${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#4360ff" />`,
    `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c")}</script>`,
  ].join("\n");
  return html
    .replace(/<html lang="[a-z]+">/, `<html lang="${lang}" data-lang="${lang}" data-base="${base(lang)}" data-alt="${alt}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${encText(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${encAttr(description)}" />\n${tags}`);
}

/* ── writing ──────────────────────────────────────────── */
const pages = []; // for the sitemap: { th, en, lastmod }
function out(urlPath, html) {
  const file = urlPath === "/" ? "index.html" : urlPath === "/en" ? "en/index.html" : urlPath.replace(/^\//, "") + ".html";
  const full = path.join(DIST, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
}
function page(src, lang, meta, fill = (h) => h) {
  let h = lang === "th" ? translate(src, TH) : src;
  h = fill(h);
  h = head(h, { lang, ...meta });
  return rewriteLinks(h, lang);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

/* home */
for (const lang of LANGS) {
  const faq = [...SRC.home.matchAll(/<span class="t">([\s\S]*?)<\/span>[\s\S]*?<div class="qa-a"[^>]*><div>([\s\S]*?)<\/div><\/div>/g)]
    .map(([, q, a]) => [loc(lang, strip(q)), strip(lang === "th" ? translate(a, TH) : a).replace(/\s*(Book a time|จองเวลาได้ที่นี่)\s*→$/, "")]);
  const url = homeUrl(lang), alt = homeUrl(lang === "th" ? "en" : "th");
  out(url, page(SRC.home, lang, {
    url, alt, title: T[lang].homeTitle, description: T[lang].homeDesc,
    ld: [orgLD(lang), { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE + "/", name: "Bebetter", inLanguage: lang, publisher: { "@id": ORG_ID } }, faqLD(faq)],
  }));
  pages.push({ [lang]: url });
}

/* news index + posts */
for (const lang of LANGS) {
  const bits = B[lang], other = lang === "th" ? "en" : "th";
  const n = bits.newsHTML();
  out(`${base(lang)}news`, page(SRC.news, lang, {
    url: `${base(lang)}news`, alt: `${base(other)}news`, title: T[lang].newsTitle, description: T[lang].newsDesc,
    ld: [crumbs([[T[lang].home, homeUrl(lang)], [T[lang].news, `${base(lang)}news`]])],
  }, (h) => h
    // match on the class: in Thai the aria-labels have already been translated
    .replace(/(<section class="feature"[^>]*>)<\/section>/, (m, a) => a + n.feature + "</section>")
    .replace(/(<section class="grid"[^>]*>)<\/section>/, (m, a) => a + n.grid + "</section>")
    .replace(/(<div class="chips"[^>]*>)<\/div>/, (m, a) => a + n.chips + "</div>")));

  for (const p of bits.sorted) {
    const ph = bits.postHTML(p), url = `${base(lang)}news/${p.slug}`;
    const image = (p.cover.wide || p.cover.img) ? "/" + (p.cover.wide || p.cover.img) : OG_DEFAULT;
    out(url, page(SRC.post, lang, {
      url, alt: `${base(other)}news/${p.slug}`, type: "article", image,
      title: `${p.title.split(" — ")[0]} · Bebetter`, description: p.excerpt,
      ld: [
        { "@type": "BlogPosting", headline: p.title, description: p.excerpt, image: SITE + image, inLanguage: lang, url: abs(url),
          ...(p.date && { datePublished: p.date, dateModified: p.date }), author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, mainEntityOfPage: abs(url) },
        crumbs([[T[lang].home, homeUrl(lang)], [T[lang].news, `${base(lang)}news`], [p.title.split(" — ")[0], url]]),
        ...(p.faq ? [faqLD(p.faq)] : []), // posts with a Q&A section: answers AI assistants can quote
      ],
    }, (h) => h
      .replace('<body data-page="post">', `<body data-page="post" data-slug="${p.slug}">`)
      .replace('<main id="top">', `<main id="top" style="--tint:${p.tint}">`)
      .replace(/(<header class="art-head"[^>]*>)<\/header>/, (m, a) => a + ph.head + "</header>")
      .replace(/(<figure class="art-cover"[^>]*>)<\/figure>/, `$1${ph.cover}</figure>`)
      .replace(/(<article class="prose"[^>]*>)<\/article>/, (m, a) => a + ph.prose + "</article>")
      .replace(/(<section class="more">[\s\S]*?<div class="grid">)<\/div>/, `$1${ph.more}</div>`)));
    pages.push({ [lang]: url, lastmod: p.date });
  }
}
pages.push({ th: "/news", en: "/en/news" });

/* booking page */
for (const lang of LANGS) {
  const url = `${base(lang)}book`;
  out(url, page(SRC.book, lang, { url, alt: `${base(lang === "th" ? "en" : "th")}book`, title: T[lang].bookTitle, description: T[lang].bookDesc,
    ld: [crumbs([[T[lang].home, homeUrl(lang)], [lang === "th" ? "จองคุย" : "Book a call", url]])] }));
}
pages.push({ th: "/book", en: "/en/book" });

/* assistant */
const assistantHeader = pick(SRC.home, /<header class="hdr">[\s\S]*?<\/header>/)
  .replace('href="#work"', 'href="index.html#work"')
  .replace('href="#top"', 'href="index.html"')
  .replace('aria-label="Be Better, back to top"', 'aria-label="Be Better home"');
const assistantMotion = `${CHROME.libs}\n${pick(SRC.home, /<script src="core\.js[^\"]*"><\/script>/)}`
  .replace(/<script src=/g, '<script defer src=');
const assistantSource = SRC.assistant
  .replace('<!-- Shared site navigation -->', `${CHROME.sprites}\n${CHROME.cursor}\n${assistantHeader}`)
  .replace('<!-- Shared navigation scripts -->', assistantMotion);
for (const lang of LANGS) {
  const url = `${base(lang)}assistant`, alt = `${base(lang === "th" ? "en" : "th")}assistant`;
  const label = loc(lang, "Bebetter Assistant");
  out(url, page(assistantSource, lang, {
    url, alt, title: T[lang].assistantTitle, description: T[lang].assistantDesc,
    ld: [crumbs([[T[lang].home, homeUrl(lang)], [label, url]])],
  }));
}
pages.push({ th: "/assistant", en: "/en/assistant" });

/* service pages */
const L = {
  th: { prices: "ราคาและแพ็กเกจ", who: "เหมาะกับใคร", how: "ทำงานกับเรายังไง", faq: "คำถามที่พบบ่อย", more: "บริการอื่น", book: "จองคุยฟรี 15 นาที", line: "ถามทาง LINE",
    steps: [["คุยทาง Google Meet ฟรี 15 นาที", "เล่าเคสให้ฟัง เราถามถึงปัญหา"], ["วิธีแก้และ mock-up", "ข้อเสนอที่คุณเห็นภาพได้ ไม่ใช่แค่อ่าน ภายใน 3 วัน"], ["ตกลงเวลาและค่าใช้จ่าย", "ก่อนเริ่มสร้าง ไม่มีเซอร์ไพรส์"], ["ส่งมอบ แล้วดูแลต่อ", "เราส่งงาน แล้วอยู่ดูแลให้ทุกอย่างทำงานต่อไป"]],
    cta: "เริ่มจากคุยกันก่อน", ctaP: "คุยฟรี 15 นาทีทาง Google Meet เล่าให้ฟังว่าอะไรทำให้งานติดขัด แล้วรับวิธีแก้และราคาภายใน 3 วัน" },
  en: { prices: "Prices and packages", who: "Who it's for", how: "How we work", faq: "Questions", more: "Other services", book: "Book a free 15-minute call", line: "Ask on LINE",
    steps: [["A free 15-minute Google Meet", "You show us the case, we ask about the problem."], ["Solution and mock-up", "A proposal you can see, not just read, within 3 days."], ["Timeline and cost", "Agreed before anything gets built. No surprises."], ["Delivery, then maintenance", "We ship, then stay on to keep it running."]],
    cta: "Start with a conversation", ctaP: "A free 15-minute Google Meet: tell us what's slowing you down and get a solution and a price within 3 days." },
};
for (const lang of LANGS) {
  const l = L[lang], other = lang === "th" ? "en" : "th";
  for (const s of SERVICES) {
    const c = s[lang], url = `${base(lang)}services/${s.slug}`;
    let pane = PANES[s.pane].html.replace(/ style="--i:\d+"/, "");
    if (lang === "th") pane = translate(pane, TH);
    const others = SERVICES.filter((x) => x !== s);
    const main = `<main id="top" class="sv">
  <section class="sv-hero">
    <svg class="blob" viewBox="0 0 200 200" aria-hidden="true"><use href="#blob" /></svg>
    <nav class="sv-crumbs" aria-label="Breadcrumb"><a href="${homeUrl(lang)}">${T[lang].home}</a> / <span>${T[lang].services}</span></nav>
    <span class="pill">${encText(c.name)}</span>
    <h1 class="heavy">${encText(c.h1)}<span class="stk spark" aria-hidden="true"><svg><use href="#spark" /></svg></span></h1>
    <p class="sv-lead">${encText(c.lead)}</p>
    <div class="sv-ctas"><a class="sv-book" href="${base(lang)}book?topic=${s.topic}" data-cursor="book">${l.book} <i aria-hidden="true">→</i></a><a class="sv-line" href="${LINE_URL}" target="_blank" rel="noopener" data-cursor="chat"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#line" /></svg>${l.line}</a></div>
  </section>
  <section class="sv-prices" aria-labelledby="sv-prices">
    <h2 class="heavy" id="sv-prices"><span class="reveal">${l.prices}</span></h2>
    <div class="stack">${pane}</div>
  </section>
  <section class="sv-who">
    <h2 class="heavy"><span class="reveal">${l.who}</span></h2>
    <ul>${c.who.map((w) => `<li><span class="stk" aria-hidden="true"><svg><use href="${s.sticker}" /></svg></span>${encText(w)}</li>`).join("")}</ul>
  </section>
  <section class="sv-how">
    <h2 class="heavy"><span class="reveal">${l.how}</span></h2>
    <ol>${l.steps.map(([t, d], i) => `<li><b>0${i + 1}</b><h3>${encText(t)}</h3><p>${encText(d)}</p></li>`).join("")}</ol>
  </section>
  <section class="faq" aria-labelledby="faq-title">
    <div class="faq-head"><svg class="blob" viewBox="0 0 200 200" aria-hidden="true"><use href="#blob" /></svg><h2 class="heavy" id="faq-title"><span class="reveal">${l.faq}</span></h2></div>
    <ul class="qa-list">${c.faq.map(([q, a], i) => `<li class="qa" style="--tint:${["var(--lime)", "var(--orange)", "#e6c9ff", "var(--blue-soft)", "var(--lime)"][i % 5]}"><div class="qa-card">
      <button class="qa-q" aria-expanded="false" aria-controls="sq${i}" id="sq${i}-q"><span class="n">0${i + 1}</span><span class="t">${encText(q)}</span><span class="pm" aria-hidden="true"></span></button>
      <div class="qa-a" id="sq${i}" role="region" aria-labelledby="sq${i}-q"><div>${encText(a)}</div></div></div></li>`).join("")}</ul>
  </section>
  <section class="sv-cta" data-theme="dark">
    <h2 class="heavy"><span class="reveal">${l.cta}</span></h2><p>${l.ctaP}</p>
    <div class="sv-ctas"><a class="sv-book" href="${base(lang)}book?topic=${s.topic}" data-cursor="book">${l.book} <i aria-hidden="true">→</i></a></div>
    <nav class="sv-others" aria-label="${l.more}"><span>${l.more}:</span>${others.map((o) => `<a href="${base(lang)}services/${o.slug}">${encText(o[lang].name)}</a>`).join("")}</nav>
  </section>
</main>`;
    let h = `<!doctype html>\n<html lang="en">\n${CHROME.head}\n<body data-page="service">\n\n${CHROME.sprites}\n\n${CHROME.cursor}\n\n${CHROME.header}\n\n${main}\n\n${CHROME.footer}\n\n${CHROME.libs}\n<script src="i18n.js?v=${assetVersion}"></script>\n<script src="core.js?v=${assetVersion}"></script>\n<script src="service.js?v=${assetVersion}"></script>\n</body>\n</html>\n`;
    h = h.replace(/<link rel="stylesheet" href="book\.css\?v=[^"]*" \/>/, `<link rel="stylesheet" href="service.css?v=${assetVersion}" />`);
    if (lang === "th") h = translate(h, TH);
    h = head(h, { lang, url, alt: `${base(other)}services/${s.slug}`, title: c.title, description: c.description,
      ld: [
        { "@type": "Service", name: c.name, serviceType: c.name, description: c.description, url: abs(url), provider: { "@id": ORG_ID },
          areaServed: { "@type": "Country", name: "Thailand" }, offers: offersLD(lang, s.pane) },
        faqLD(c.faq),
        crumbs([[T[lang].home, homeUrl(lang)], [T[lang].services, url], [c.name, url]]),
        orgLD(lang),
      ] });
    out(url, rewriteLinks(h, lang));
  }
}
for (const s of SERVICES) pages.push({ th: `/services/${s.slug}`, en: `/en/services/${s.slug}` });

/* ── static files ─────────────────────────────────────── */
for (const f of fs.readdirSync(ROOT)) if (/\.(css|js)$/.test(f)) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
fs.cpSync(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true });

/* sitemap with language alternates */
const today = new Date().toISOString().slice(0, 10);
const pairs = [];
for (const p of pages) {
  const th = p.th || (p.en && p.en.replace(/^\/en(\/|$)/, "/").replace(/^\/$/, "/")), en = p.en || (p.th === "/" ? "/en" : "/en" + p.th);
  if (!pairs.find((x) => x.th === th)) pairs.push({ th, en, lastmod: p.lastmod || today });
}
const alts = (x) => `<xhtml:link rel="alternate" hreflang="th" href="${abs(x.th)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(x.en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs(x.th)}"/>`;
fs.writeFileSync(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pairs.flatMap((x) => [x.th, x.en].map((u) => `  <url><loc>${abs(u)}</loc><lastmod>${x.lastmod}</lastmod>${alts(x)}</url>`)).join("\n")}
</urlset>
`);

/* robots: everyone welcome, AI assistants included (that's the AEO part) */
fs.writeFileSync(path.join(DIST, "robots.txt"), `# Bebetter: search engines and AI assistants are welcome.
User-agent: *
Allow: /
Disallow: /api/

User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

/* llms.txt: a plain summary for AI assistants (https://llmstxt.org) */
const llmsServices = SERVICES.map((s) => {
  const p = PANES[s.pane];
  return `### ${s.en.name}\n${s.en.lead}\nPage: ${abs(`/en/services/${s.slug}`)} (Thai: ${abs(`/services/${s.slug}`)})\n${p.offers.map((o) => `- ${o.name}: ${o.detail} — ${o.price}`).join("\n")}`;
}).join("\n\n");
fs.writeFileSync(path.join(DIST, "llms.txt"), `# Bebetter

> Bebetter (BE BETTER) is a small digital agency in Bangkok, Thailand, founded in 2026. It builds websites, LINE OA storefronts and chatbots, monthly content and ads, and PR for SMEs, startups and creators, at a price that makes sense. Thai and English.

- Website: ${SITE}/ (Thai) · ${SITE}/en (English)
- Book a free 15-minute Google Meet: ${SITE}/book
- LINE: ${LINE_URL}
- Email: ${EMAIL}
- How a project goes: a free 15-minute call, a solution and price within 3 days, agreed timeline and cost, delivery, then maintenance. Clients own everything built for them. Bundles of several services cost 11% less than buying them separately.

## Services and prices (THB)

${llmsServices}

## Products from the Bebetter lab

- Bangkok Flood 2026: a 3D web model of why Bangkok floods — https://bkkflood2026.bebetter-th.com/
- itsme.: a free link-in-bio builder with Thai fonts — https://itsme.media/
- Ghozt: a macOS notch status bar for Claude Code — https://ghozt.vercel.app/

## News and guides

${B.en.sorted.map((p) => `- [${p.title}](${abs(`/en/news/${p.slug}`)}): ${p.excerpt}`).join("\n")}
`);

const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : e.name.endsWith(".html") ? 1 : 0), 0);
console.log(`built ${count(DIST)} pages → dist/ (asset v=${assetVersion})`);
