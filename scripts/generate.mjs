#!/usr/bin/env node
/* =============================================================
   SEO/AEO build for The OSSC Journal.

   Pre-renders every post to fully static, crawlable HTML (so search
   engines AND answer engines that do not run JS can read the content),
   and emits sitemap.xml, robots.txt, feed.xml (RSS), llms.txt /
   llms-full.txt (for answer engines), a web manifest, and JSON-LD
   structured data.

   Output goes to ./dist, which is what the Docker image serves.
   No dependencies: Markdown is rendered with the vendored `marked`.

   Usage:  node scripts/generate.mjs
   ============================================================= */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

/* ---------- load config + marked ---------- */
function loadConfig() {
  const code = read("assets/js/config.js");
  return new Function(code + "\n;return { SITE, POSTS, AUTHORS, authorOf };")();
}
function loadMarked() {
  const code = read("assets/js/vendor/marked.min.js");
  const mod = { exports: {} };
  new Function("module", "exports", "globalThis", "window", "self", code)(
    mod, mod.exports, globalThis, globalThis, globalThis
  );
  const m = mod.exports.marked || mod.exports || globalThis.marked;
  return m.parse ? m : { parse: m };
}

const { SITE, POSTS, authorOf } = loadConfig();
const marked = loadMarked();
marked.setOptions({ gfm: true, breaks: false });

const BASE = (SITE.base || SITE.url || "").replace(/\/$/, "");
const posts = POSTS.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/* ---------- helpers ---------- */
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const absUrl = (p) => BASE + "/" + String(p).replace(/^\//, "");
const postUrl = (slug) => BASE + "/" + slug + ".html";
const postHref = (slug) => slug + ".html";
// Social cards (og:image / twitter:image) must be a raster image. LinkedIn,
// Twitter, WhatsApp and most apps will not render an SVG and fall back to some
// other image on the page (often the author avatar), so point them at the
// committed .jpg sibling of the cover, with og-default.jpg as a safety net.
const ogImageUrl = (p) => {
  const jpg = String(p || SITE.ogImage).replace(/\.svg$/i, ".jpg");
  if (fs.existsSync(path.join(ROOT, jpg))) return absUrl(jpg);
  console.warn("  warning: no JPG for og:image (" + jpg + "); using og-default.jpg");
  return absUrl("assets/img/og-default.jpg");
};
const stripTags = (s) => s.replace(/<[^>]*>/g, "");
const slugify = (t) => t.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
const fmtDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const rfc822 = (iso) => new Date(iso + "T00:00:00Z").toUTCString();
const wordCount = (md) => md.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;

function replaceOnce(html, anchor, replacement) {
  const i = html.indexOf(anchor);
  if (i === -1) throw new Error("Anchor not found while generating: " + anchor.slice(0, 60));
  if (html.indexOf(anchor, i + anchor.length) !== -1)
    throw new Error("Anchor not unique: " + anchor.slice(0, 60));
  return html.slice(0, i) + replacement + html.slice(i + anchor.length);
}

/* render one post's markdown into enhanced HTML + collect headings */
function renderArticle(md) {
  let html = marked.parse(md);
  const headings = [];
  // add ids to h2/h3 and collect for the TOC
  html = html.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (_, tag, inner) => {
    const id = slugify(stripTags(inner));
    headings.push({ level: tag, id, text: stripTags(inner) });
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });
  // wrap lone images in <figure> with the alt as caption
  html = html.replace(/<p>\s*<img ([^>]*?)>\s*<\/p>/g, (_, attrs) => {
    const alt = (attrs.match(/alt="([^"]*)"/) || [, ""])[1];
    const cap = alt ? `<figcaption>${alt}</figcaption>` : "";
    return `<figure><img ${attrs}>${cap}</figure>`;
  });
  // external links open safely
  html = html.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
  return { html, headings };
}

function tocHtml(headings) {
  if (headings.length < 3) return null;
  const items = headings
    .map((h) => `<li class="toc__${h.level}"><a href="#${h.id}">${esc(h.text)}</a></li>`)
    .join("");
  return `<ul>${items}</ul>`;
}

function jsonLd(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
}

const publisher = {
  "@type": "Organization",
  name: SITE.longName,
  url: SITE.url,
  logo: { "@type": "ImageObject", url: absUrl(SITE.avatar) },
  sameAs: Object.values(SITE.socials || {}),
};

/* ---------- copy static assets into dist ---------- */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const entry of ["assets", "posts"]) fs.cpSync(path.join(ROOT, entry), path.join(DIST, entry), { recursive: true });
for (const file of ["404.html"]) fs.copyFileSync(path.join(ROOT, file), path.join(DIST, file));
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");

const headScripts = {
  manifest: `  <link rel="manifest" href="/site.webmanifest" />\n`,
  feed: `  <link rel="alternate" type="application/rss+xml" title="${esc(SITE.journal)}" href="/feed.xml" />\n`,
};

/* ---------- per-post pages ---------- */
const postTemplate = read("post.html");
for (let i = 0; i < posts.length; i++) {
  const p = posts[i];
  const md = read("posts/" + p.slug + ".md");
  const { html: articleHtml, headings } = renderArticle(md);
  const who = authorOf(p);
  const title = p.title;
  const desc = p.excerpt || SITE.description;
  const url = postUrl(p.slug);
  const img = ogImageUrl(p.cover);
  const read_ = p.read || Math.max(1, Math.round(wordCount(md) / 200));

  let out = postTemplate;

  // <head>
  out = replaceOnce(out, "<title>Loading… · The OSSC Journal</title>", `<title>${esc(title)} · ${esc(SITE.journal)}</title>`);
  out = replaceOnce(out, '<meta name="description" content="A post from the OpenSource Students Club, DBIT Bengaluru." />', `<meta name="description" content="${esc(desc)}" />`);
  out = replaceOnce(out, '<meta property="og:title" content="The OSSC Journal" />', `<meta property="og:title" content="${esc(title)}" />`);
  out = replaceOnce(out, '<meta property="og:description" content="A post from the OpenSource Students Club, DBIT Bengaluru." />', `<meta property="og:description" content="${esc(desc)}" />`);
  out = replaceOnce(out, '<meta property="og:image" content="assets/img/og-default.svg" />', `<meta property="og:image" content="${esc(img)}" />`);

  const head = [
    `  <link rel="canonical" href="${esc(url)}" />`,
    `  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `  <meta property="og:url" content="${esc(url)}" />`,
    `  <meta property="og:site_name" content="${esc(SITE.journal)}" />`,
    `  <meta property="og:image:type" content="image/jpeg" />`,
    `  <meta property="og:image:width" content="1200" />`,
    `  <meta property="og:image:height" content="675" />`,
    `  <meta property="og:image:alt" content="${esc(title)}" />`,
    `  <meta property="article:published_time" content="${p.date}" />`,
    `  <meta property="article:author" content="${esc(who.name)}" />`,
    ...(p.tags || []).map((t) => `  <meta property="article:tag" content="${esc(t)}" />`),
    `  <meta name="twitter:title" content="${esc(title)}" />`,
    `  <meta name="twitter:description" content="${esc(desc)}" />`,
    `  <meta name="twitter:image" content="${esc(img)}" />`,
    `  <meta name="author" content="${esc(who.name)}" />`,
    headScripts.feed.trimEnd(),
    headScripts.manifest.trimEnd(),
    "  " + jsonLd({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description: desc,
      image: [img],
      datePublished: p.date,
      dateModified: p.date,
      author: who.url ? { "@type": "Person", name: who.name, url: who.url } : { "@type": "Person", name: who.name },
      publisher,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      keywords: (p.tags || []).join(", "),
      wordCount: wordCount(md),
      inLanguage: "en",
      url,
    }),
    "  " + jsonLd({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.journal, item: BASE + "/" },
        { "@type": "ListItem", position: 2, name: title, item: url },
      ],
    }),
    "</head>",
  ].join("\n");
  out = replaceOnce(out, "</head>", head);

  // header
  const tagChips = (p.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");
  const nameHtml = who.url
    ? `<a href="${esc(who.url)}" target="_blank" rel="noopener noreferrer author">${esc(who.name)}</a>`
    : esc(who.name);
  const avatarImg = who.avatar ? `<img src="${esc(who.avatar)}" alt="${esc(who.name)}" onerror="this.remove()" />` : "";
  const headerHtml =
    `<header class="post-header" id="post-header">` +
    `<div class="tagrow">${tagChips}</div>` +
    `<h1>${esc(title)}</h1>` +
    (p.excerpt ? `<p class="lede">${esc(p.excerpt)}</p>` : "") +
    `<div class="post-byline">${avatarImg}<div><div class="who">${nameHtml}</div>` +
    `<div class="when">${fmtDate(p.date)} · ${read_} min read</div></div></div></header>`;
  out = replaceOnce(out, `<header class="post-header" id="post-header"><!-- rendered by post.js --></header>`, headerHtml);

  // cover
  if (p.cover) {
    out = replaceOnce(out, `<figure class="post-cover" id="post-cover" hidden><!-- cover injected --></figure>`,
      `<figure class="post-cover" id="post-cover"><img src="${esc(p.cover)}" alt="" /></figure>`);
  }

  // article body
  out = replaceOnce(out,
    `<article class="post-article prose" id="article">\n          <p class="empty">Loading article…</p>\n        </article>`,
    `<article class="post-article prose" id="article">\n${articleHtml}</article>`);

  // table of contents
  const toc = tocHtml(headings);
  if (toc) out = replaceOnce(out, `<div id="toc"></div>`, `<div id="toc">${toc}</div>`);
  else out = replaceOnce(out, `<div class="toc-wrap" id="toc-wrap">`, `<div class="toc-wrap" id="toc-wrap" hidden>`);

  // prev / next
  const older = posts[i + 1], newer = posts[i - 1];
  let nav = "";
  if (older) nav += `<a class="prev" href="${esc(postHref(older.slug))}"><span class="label">← Older</span><span class="ttl">${esc(older.title)}</span></a>`;
  else nav += "<span></span>";
  if (newer) nav += `<a class="next" href="${esc(postHref(newer.slug))}"><span class="label">Newer →</span><span class="ttl">${esc(newer.title)}</span></a>`;
  out = replaceOnce(out, `<nav class="post-nav" id="post-nav" aria-label="More posts"></nav>`,
    `<nav class="post-nav" id="post-nav" aria-label="More posts">${nav}</nav>`);

  // scripts: content is static now, so drop marked/config/post.js; keep highlight + ui
  const oldScripts =
`  <script src="assets/js/vendor/marked.min.js"></script>
  <script src="assets/js/vendor/highlight.min.js"></script>
  <script src="assets/js/config.js"></script>
  <script>window.POSTS = POSTS; window.SITE = SITE;</script>
  <script src="assets/js/post.js"></script>
  <script src="assets/js/ui.js"></script>`;
  const newScripts =
`  <script src="assets/js/vendor/highlight.min.js"></script>
  <script>document.querySelectorAll('#article pre code').forEach(function(b){try{hljs.highlightElement(b)}catch(e){}});</script>
  <script src="assets/js/ui.js"></script>`;
  out = replaceOnce(out, oldScripts, newScripts);

  fs.writeFileSync(path.join(DIST, p.slug + ".html"), out);
}

/* ---------- home page ---------- */
{
  let out = read("index.html");

  // raster og:image, absolute URL (the template ships a relative SVG)
  const homeOg = ogImageUrl(SITE.ogImage);
  out = replaceOnce(out, '<meta property="og:image" content="assets/img/og-default.svg" />',
    `<meta property="og:image" content="${esc(homeOg)}" />`);

  const card = (p) => {
    const chips = (p.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");
    const who = authorOf(p).name;
    const metaBits = `<span>${esc(who)}</span><span class="dot">/</span><time datetime="${p.date}">${fmtDate(p.date)}</time>` +
      (p.read ? `<span class="dot">/</span><span>${p.read} min read</span>` : "");
    return `<article class="card reveal"><a class="card__media" href="${esc(postHref(p.slug))}" aria-hidden="true" tabindex="-1"><img src="${esc(p.cover || SITE.ogImage)}" alt="" loading="lazy" /></a>` +
      `<div class="card__body"><div class="tagrow">${chips}</div>` +
      `<h3 class="card__title"><a href="${esc(postHref(p.slug))}">${esc(p.title)}</a></h3>` +
      `<p class="card__excerpt">${esc(p.excerpt || "")}</p>` +
      `<div class="card__meta">${metaBits}</div></div></article>`;
  };

  const feat = posts[0];
  if (feat) {
    const chips = (feat.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");
    const who = authorOf(feat).name;
    const metaBits = `<span>${esc(who)}</span><span class="dot">/</span><time datetime="${feat.date}">${fmtDate(feat.date)}</time>` +
      (feat.read ? `<span class="dot">/</span><span>${feat.read} min read</span>` : "");
    const featHtml =
      `<article class="featured reveal"><a class="featured__media" href="${esc(postHref(feat.slug))}" aria-hidden="true" tabindex="-1"><img src="${esc(feat.cover || SITE.ogImage)}" alt="" /></a>` +
      `<div class="featured__body"><span class="eyebrow">Latest</span><div class="tagrow">${chips}</div>` +
      `<h3><a href="${esc(postHref(feat.slug))}">${esc(feat.title)}</a></h3><p>${esc(feat.excerpt || "")}</p>` +
      `<div class="featured__meta">${metaBits}</div></div></article>`;
    out = replaceOnce(out, `<div id="featured"><!-- rendered by home.js --></div>`, `<div id="featured">${featHtml}</div>`);
  }

  out = replaceOnce(out, `<span class="count" id="post-count"></span>`,
    `<span class="count" id="post-count">${String(posts.length).padStart(2, "0")} total</span>`);

  const rest = posts.slice(1).map(card).join("");
  out = replaceOnce(out, `<div class="post-grid" id="post-grid"><!-- rendered by home.js --></div>`,
    `<div class="post-grid" id="post-grid">${rest}</div>`);

  // head: canonical + structured data
  const head = [
    `  <link rel="canonical" href="${esc(BASE + "/")}" />`,
    `  <meta name="robots" content="index, follow, max-image-preview:large" />`,
    `  <meta property="og:url" content="${esc(BASE + "/")}" />`,
    `  <meta property="og:site_name" content="${esc(SITE.journal)}" />`,
    `  <meta property="og:image:type" content="image/jpeg" />`,
    `  <meta name="twitter:image" content="${esc(homeOg)}" />`,
    headScripts.feed.trimEnd(),
    headScripts.manifest.trimEnd(),
    "  " + jsonLd({ "@context": "https://schema.org", "@type": "Organization", ...{ name: publisher.name, url: publisher.url, logo: publisher.logo, sameAs: publisher.sameAs } }),
    "  " + jsonLd({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.journal,
      url: BASE + "/",
      description: SITE.description,
      publisher: { "@type": "Organization", name: publisher.name },
      inLanguage: "en",
    }),
    "  " + jsonLd({
      "@context": "https://schema.org",
      "@type": "Blog",
      name: SITE.journal,
      url: BASE + "/",
      description: SITE.description,
      blogPost: posts.map((p) => ({
        "@type": "BlogPosting",
        headline: p.title,
        url: postUrl(p.slug),
        datePublished: p.date,
        author: { "@type": "Person", name: authorOf(p).name },
      })),
    }),
    "</head>",
  ].join("\n");
  out = replaceOnce(out, "</head>", head);

  // scripts: static home, keep only ui.js
  const oldHomeScripts =
`  <script src="assets/js/config.js"></script>
  <script>window.POSTS = POSTS; window.SITE = SITE;</script>
  <script src="assets/js/home.js"></script>
  <script src="assets/js/ui.js"></script>`;
  out = replaceOnce(out, oldHomeScripts, `  <script src="assets/js/ui.js"></script>`);

  fs.writeFileSync(path.join(DIST, "index.html"), out);
}

/* ---------- legacy redirector: post.html?slug=X -> /X ---------- */
fs.writeFileSync(path.join(DIST, "post.html"),
`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" />
<title>Redirecting… · ${esc(SITE.journal)}</title>
<link rel="canonical" href="${esc(BASE + "/")}" />
<script>
  var s = new URLSearchParams(location.search).get("slug");
  location.replace(s && /^[a-z0-9-]+$/i.test(s) ? "/" + s + ".html" : "/");
</script>
<meta http-equiv="refresh" content="0; url=/" />
</head><body><p>Redirecting to <a href="/">the OSSC Journal</a>…</p></body></html>
`);

/* ---------- robots.txt ---------- */
fs.writeFileSync(path.join(DIST, "robots.txt"),
`# The OSSC Journal
User-agent: *
Allow: /

# Answer engines and AI crawlers are welcome (AEO).
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-Web
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${BASE}/sitemap.xml
`);

/* ---------- sitemap.xml ---------- */
const sitemap =
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${BASE}/</loc><lastmod>${posts[0] ? posts[0].date : new Date().toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
${posts.map((p) => `  <url><loc>${postUrl(p.slug)}</loc><lastmod>${p.date}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap);

/* ---------- feed.xml (RSS 2.0) ---------- */
const items = posts.map((p) => {
  const { html } = renderArticle(read("posts/" + p.slug + ".md"));
  return `    <item>
      <title>${esc(p.title)}</title>
      <link>${postUrl(p.slug)}</link>
      <guid isPermaLink="true">${postUrl(p.slug)}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <dc:creator>${esc(authorOf(p).name)}</dc:creator>
      ${(p.tags || []).map((t) => `<category>${esc(t)}</category>`).join("")}
      <description>${esc(p.excerpt || "")}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
    </item>`;
}).join("\n");
fs.writeFileSync(path.join(DIST, "feed.xml"),
`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE.journal)}</title>
    <link>${BASE}/</link>
    <atom:link href="${BASE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(SITE.description)}</description>
    <language>en</language>
    <lastBuildDate>${posts[0] ? rfc822(posts[0].date) : new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`);

/* ---------- llms.txt + llms-full.txt (AEO) ---------- */
const llms =
`# ${SITE.journal}

> ${SITE.description}

The ${SITE.longName} (OSSC-DBIT) is a student community at ${SITE.college} that builds, learns and ships open source together. This blog publishes announcements, project deep-dives and engineering guides.

## Posts

${posts.map((p) => `- [${p.title}](${postUrl(p.slug)}): ${p.excerpt || ""}`).join("\n")}

## About

- Website: ${SITE.url}
- GitHub: ${SITE.socials.github}
- LinkedIn: ${SITE.socials.linkedin}
- Instagram: ${SITE.socials.instagram}

## Full content

- [All posts as plain text](${BASE}/llms-full.txt)
`;
fs.writeFileSync(path.join(DIST, "llms.txt"), llms);

const llmsFull =
`# ${SITE.journal} : full content

> ${SITE.description}

${posts.map((p) => {
  const md = read("posts/" + p.slug + ".md");
  return `--- \n# ${p.title}\nURL: ${postUrl(p.slug)}\nDate: ${p.date}\nAuthor: ${authorOf(p).name}\nTags: ${(p.tags || []).join(", ")}\n\n${md}`;
}).join("\n\n")}
`;
fs.writeFileSync(path.join(DIST, "llms-full.txt"), llmsFull);

/* ---------- web manifest ---------- */
fs.writeFileSync(path.join(DIST, "site.webmanifest"), JSON.stringify({
  name: SITE.journal,
  short_name: SITE.name,
  description: SITE.description,
  start_url: "/",
  display: "standalone",
  background_color: "#faf8f3",
  theme_color: "#0b0c10",
  icons: [{ src: "/assets/img/logo.png", sizes: "400x400", type: "image/png" }],
}, null, 2));

/* ---------- done ---------- */
console.log(`Generated dist/ : ${posts.length} posts, home, sitemap, robots, feed, llms.txt, manifest.`);
