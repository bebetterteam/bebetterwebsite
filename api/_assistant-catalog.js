const { readFileSync } = require("node:fs");
const path = require("node:path");
const services = require("../tools/services");
const { servicePanes } = require("../tools/service-panes");

const panes = servicePanes(readFileSync(path.join(__dirname, "../index.html"), "utf8"));
const thaiUnit = new Map([
  ["one time", "จ่ายครั้งเดียว"], ["per set", "ต่อชุด"], ["/ month", "ต่อเดือน"],
  ["/ video", "ต่อคลิป"], ["/ piece", "ต่อชิ้น"],
]);

// Covers come from the site’s own artwork. Specific products override their service cover.
const cardImages = {
  website: {
    file: "web-systems-wide.jpg",
    th: "ภาพตัวอย่างหน้าจอระบบจองคิวและจัดการงานบนแล็ปท็อปกับมือถือ",
    en: "Mockup of a booking and back-office system on a laptop and phone",
  },
  "line-oa": { file: "line-poster.jpg" },
  content: { file: "production-poster.jpg" },
  "marketing-pr": { file: "getfound-poster.jpg" },
  search: { file: "getfound-poster.jpg" },
  "line-storefront-menu": { file: "richmenu-wide.jpg" },
  "rich-menu": { file: "richmenu-wide.jpg" },
  itsme: { file: "itsme-wide.jpg", th: "ตัวอย่างหน้าโปรไฟล์ itsme.", en: "Example itsme. profile" },
  ghozt: { file: "ghozt-card.jpg" },
  "free-kit": { file: "freekit-poster.jpg" },
  bkkflood: { file: "bkkflood-wide.jpg", th: "ภาพแผนที่ในแบบจำลอง Bangkok Flood 2026", en: "Map from the Bangkok Flood 2026 simulator" },
};

// Only published products and packages can be returned as recommendation cards.
const offers = [
  { id: "search", service: "website", th: "SEO และ Google Business", en: "SEO & Google Business" },
  { id: "line-storefront", service: "line-oa", package: "LINE OA storefront", th: "ตั้งค่าร้านค้าบน LINE OA", en: "LINE OA storefront" },
  { id: "line-storefront-menu", service: "line-oa", package: "Storefront + rich menu", th: "ร้านค้า LINE OA พร้อมริชเมนู", en: "LINE OA storefront + rich menu" },
  { id: "rich-menu", service: "line-oa", package: "Rich menu", th: "ริชเมนู LINE OA", en: "LINE OA rich menu",
    facts: "First choice when a shop already has LINE OA and wants customers to tap buttons to find fixed information themselves, such as prices, menus, hours or ordering instructions. Repeated questions alone do not require a bot when a rich menu can point customers to the answers." },
  { id: "line-bot", service: "line-oa", th: "บอทแอดมิน LINE OA", en: "LINE OA admin bot",
    facts: "Choose when the shop wants automatic replies to incoming free-text questions or a handoff to a human admin. A bot is appropriate when customers need a conversation and simple self-service buttons are insufficient. Quote to scope." },
  { id: "monthly-content", service: "content", package: "Monthly content", th: "คอนเทนต์รายเดือน", en: "Monthly content" },
  { id: "managed-content", service: "content", package: "Content + comment & inbox management", th: "คอนเทนต์พร้อมดูแลคอมเมนต์และอินบ็อกซ์", en: "Content + comment and inbox management" },
  { id: "short-video", service: "content", package: "Short-form video", th: "คลิปสั้น", en: "Short-form video" },
  { id: "press-release", service: "marketing-pr", package: "Press release", th: "เขียนข่าวประชาสัมพันธ์", en: "Press release writing",
    facts: "Fixed price for writing one press release. If distribution is needed, book a call to scope it." },
  { id: "pr-article", service: "marketing-pr", package: "Feature article / PR scoop", th: "เขียนบทความ PR", en: "PR feature article",
    facts: "Fixed price for writing one article. If distribution or media fees are part of the request, book a call to scope them." },
  { id: "itsme", url: "https://itsme.media/", free: true, th: "itsme.", en: "itsme.",
    facts: "Free link-in-bio page with Thai fonts, QR, vCard and click analytics. Suitable when a single link should collect social or sales channels." },
  { id: "ghozt", url: "https://ghozt.vercel.app/", free: true, th: "Ghozt", en: "Ghozt",
    facts: "Free Mac app that shows Claude Code status and approval prompts in a MacBook notch. Recommend only for that developer workflow." },
  { id: "free-kit", article: "free-kit", free: true, th: "ชุดทำคลิปแอนิเมชันฟรี", en: "Free animation kit",
    facts: "Do-it-yourself animation kit for shops using Claude, from script to storyboard and starter files. The kit is available through Bebetter's LINE account." },
  { id: "bkkflood", url: "https://bkkflood2026.bebetter-th.com/", th: "Bangkok Flood 2026", en: "Bangkok Flood 2026",
    facts: "Interactive model for exploring why Bangkok floods. It is an educational simulator for Bangkok, not a forecasting or flood response service." },
];

const serviceBySlug = new Map(services.map((service) => [service.slug, service]));
const offerById = new Map(offers.map((offer) => [offer.id, offer]));
const ids = [...serviceBySlug.keys(), ...offerById.keys()];

function publishedPackage(offer) {
  const service = serviceBySlug.get(offer?.service);
  if (!service || !offer.package) return null;
  return panes[service.pane]?.offers.find(({ name }) => name === offer.package) || null;
}

function fixedPrice(item, lang) {
  const match = item?.price.match(/^(฿[\d,]+) (.+)$/);
  const unit = thaiUnit.get(match?.[2]);
  if (!unit) return null;
  return { amount: match[1], unit: lang === "th" ? unit : match[2] };
}

const priceLabel = (price) => `${price.amount} ${price.unit}`;

function factsFor(lang) {
  return {
    services: services.map(({ slug, [lang]: service }) => ({ id: slug, action: "book_call", ...service })),
    offers: offers.map((offer) => {
      const item = publishedPackage(offer);
      const fixed = fixedPrice(item, lang);
      return {
        id: offer.id, name: offer[lang], service: offer.service, facts: offer.facts,
        detail: item?.detail, fixedPrice: fixed ? priceLabel(fixed) : undefined, free: offer.free,
        action: fixed ? "order_line" : offer.service ? "book_call" : "open_product",
      };
    }),
  };
}

function recommendation(id, lang) {
  const base = lang === "en" ? "/en/" : "/";
  const offer = offerById.get(id);
  const service = serviceBySlug.get(offer?.service || id);
  if (!service && !offer) return null;
  const art = cardImages[id] || cardImages[service?.slug];
  const image = art ? { src: `/assets/projects/${art.file}`, alt: art[lang] || "" } : null;
  if (service) {
    const fixed = fixedPrice(publishedPackage(offer), lang);
    return {
      name: offer?.[lang] || service[lang].name,
      kind: "service",
      category: service.topic,
      price: fixed ? priceLabel(fixed) : null,
      pricing: fixed ? { kind: "fixed", ...fixed } : { kind: "quote" },
      image,
      action: fixed ? "order_line" : "book_call",
      href: `${base}services/${service.slug}${offer ? "#sv-prices" : ""}`,
      bookingUrl: `${base}book?topic=${service.topic}`,
    };
  }
  return {
    name: offer[lang], kind: "product", pricing: offer.free ? { kind: "free" } : null,
    image,
    action: "open_product", href: offer.url || `${base}news/${offer.article}`,
  };
}

module.exports = { services: serviceBySlug, factsFor, ids, recommendation };
