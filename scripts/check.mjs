#!/usr/bin/env node
/* Content + integrity checks for the OSSC Journal.
   Runs in CI and locally:  node scripts/check.mjs
   No dependencies. */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => path.relative(root, p);

let errors = 0;
let warnings = 0;
const fail = (m) => { errors++; console.error("  \x1b[31mFAIL\x1b[0m " + m); };
const warn = (m) => { warnings++; console.warn("  \x1b[33mWARN\x1b[0m " + m); };
const ok = (m) => console.log("  \x1b[32mok\x1b[0m   " + m);

/* ---- load the post manifest from config.js ---- */
function loadConfig() {
  const code = fs.readFileSync(path.join(root, "assets/js/config.js"), "utf8");
  const fn = new Function(code + "\n;return { SITE, POSTS, AUTHORS, authorOf };");
  return fn();
}

const isRemote = (p) => /^https?:\/\//i.test(p);

/* ---- walk files (skipping vendored + git + node_modules) ---- */
function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const r = rel(full);
    if (/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(r)) continue;
    if (r.includes("assets/js/vendor")) continue;
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out;
}

console.log("\nOSSC Journal :: content checks\n");

/* 1. Manifest <-> markdown consistency */
console.log("1) Post manifest");
const { SITE, POSTS, authorOf } = loadConfig();
const postDir = path.join(root, "posts");
const mdFiles = fs.readdirSync(postDir).filter((f) => f.endsWith(".md"));
const referenced = new Set();

for (const p of POSTS) {
  for (const field of ["slug", "title", "date", "author", "excerpt"]) {
    if (!p[field]) fail(`post "${p.slug || "?"}" is missing required field: ${field}`);
  }
  if (p.date && !/^\d{4}-\d{2}-\d{2}$/.test(p.date)) fail(`post "${p.slug}" has invalid date: ${p.date}`);
  const md = path.join(postDir, p.slug + ".md");
  if (!fs.existsSync(md)) fail(`post "${p.slug}" has no markdown file at posts/${p.slug}.md`);
  else referenced.add(p.slug + ".md");
  if (p.cover && !fs.existsSync(path.join(root, p.cover))) fail(`post "${p.slug}" cover not found: ${p.cover}`);
  // social preview image: link previews (LinkedIn, Twitter, WhatsApp) cannot use SVG,
  // so each SVG cover should have a .jpg sibling for og:image. Warn if it is missing.
  if (p.cover && /\.svg$/i.test(p.cover)) {
    const jpg = p.cover.replace(/\.svg$/i, ".jpg");
    if (!fs.existsSync(path.join(root, jpg)))
      warn(`post "${p.slug}" has no social image ${jpg}; link previews will use the default cover`);
  }
  // author avatar: local paths must exist (remote URLs are allowed)
  const av = authorOf(p).avatar;
  if (av && !isRemote(av) && !fs.existsSync(path.join(root, av)))
    fail(`post "${p.slug}" author avatar not found: ${av}`);
}
for (const f of mdFiles) {
  if (!referenced.has(f)) warn(`posts/${f} exists but is not listed in config.js POSTS`);
}
if (!errors) ok(`${POSTS.length} posts, all with markdown + valid fields`);

/* 2. House style: no em/en dashes in authored content */
console.log("2) House style (no em or en dashes)");
const authored = walk(root, [".html", ".md", ".css", ".js", ".json", ".yml", ".yaml"]);
let dashHits = 0;
for (const f of authored) {
  const txt = fs.readFileSync(f, "utf8");
  const lines = txt.split("\n");
  lines.forEach((line, i) => {
    if (/[\u2014\u2013]/.test(line)) {
      dashHits++;
      fail(`${rel(f)}:${i + 1} contains an em/en dash: ${line.trim().slice(0, 70)}`);
    }
  });
}
if (!dashHits) ok("no em/en dashes found in authored files");

/* 3. Referenced local assets exist (basic) */
console.log("3) Asset references");
let missing = 0;
for (const f of walk(root, [".html"])) {
  const txt = fs.readFileSync(f, "utf8");
  const re = /(?:src|href)="(?!https?:|#|mailto:)([^"]+)"/g;
  let m;
  while ((m = re.exec(txt))) {
    const target = m[1].split(/[?#]/)[0];
    if (!target || target.endsWith("/")) continue;
    if (!fs.existsSync(path.join(root, target))) { missing++; fail(`${rel(f)} references missing file: ${target}`); }
  }
}
if (!missing) ok("all local src/href targets resolve");

/* 4. Required project files */
console.log("4) Project files");
for (const req of ["index.html", "post.html", "404.html", "README.md", "CONTRIBUTING.md", "Dockerfile"]) {
  if (!fs.existsSync(path.join(root, req))) fail(`missing required file: ${req}`);
}
if (!errors) ok("required files present");

/* ---- summary ---- */
console.log("");
if (errors) {
  console.error(`\x1b[31m${errors} error(s)\x1b[0m, ${warnings} warning(s)\n`);
  process.exit(1);
}
console.log(`\x1b[32mAll checks passed\x1b[0m (${warnings} warning(s))\n`);
