// The homepage panels are also the source for service pages and assistant prices.
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: "\u00a0" };
const decode = (s) => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, entity) => {
  if (entity[0] === "#") return String.fromCodePoint(/^#x/i.test(entity) ? parseInt(entity.slice(2), 16) : +entity.slice(1));
  return ENT[entity.toLowerCase()] ?? match;
});
const strip = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const pick = (html, pattern) => (html.match(pattern) || [])[0] || "";

function servicePanes(home) {
  const panes = {};
  for (const [html, key] of home.matchAll(/<article class="pane (p-[a-z]+)"[\s\S]*?<\/article>/g)) {
    panes[key] = {
      html,
      title: strip(pick(html, /<h3>[\s\S]*?<\/h3>/)),
      pitch: strip(pick(html, /<p class="pane-pitch">[\s\S]*?<\/p>/)),
      offers: [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, item]) => ({
        name: strip(pick(item, /<b>[\s\S]*?<\/b>/)),
        detail: strip(pick(item, /<span>[\s\S]*?<\/span>/)),
        price: strip(pick(item, /<span class="o-price">[\s\S]*?<\/span>/)),
      })),
    };
  }
  return panes;
}

module.exports = { decode, strip, servicePanes };
