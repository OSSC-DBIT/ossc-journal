# AGENTS.md

Guidance for AI coding agents (and humans who like checklists) working in this
repository. This is **The OSSC Journal**, the blog of the OpenSource Students
Club (OSSC), Don Bosco Institute of Technology, Bengaluru.

If you only read one thing: **run `node scripts/check.mjs` before you commit,
and never use an em dash or an en dash in any content.**

## What this project is

A premium, mobile-first editorial blog. Posts are written in Markdown. For local
development the browser renders them client-side; for production a small Node
script pre-renders everything into a fully static, crawlable `dist/` (good for
SEO and answer engines). There is no framework and no package manager: the only
libraries (`marked`, `highlight.js`) are vendored in `assets/js/vendor/`.

## Repository map

```
index.html, post.html, 404.html   Page templates (also the source for the build)
assets/css/style.css               The single stylesheet (design tokens at the top)
assets/js/config.js                SITE config + AUTHORS registry + POSTS manifest
assets/js/{home,post,ui}.js        Client-side rendering + progressive enhancements
assets/js/vendor/                  Vendored marked + highlight.js (do not edit)
assets/img/                        Logo, favicon, covers, inline art (SVG)
posts/<slug>.md                    One Markdown file per post
scripts/check.mjs                  Content + integrity checks (run before committing)
scripts/generate.mjs               SEO build: produces dist/ (static pages + sitemap/feed/llms)
dist/                              GENERATED output. Gitignored. Never commit it.
Dockerfile, nginx.conf             Multi-stage build (Node builds dist, nginx serves it)
```

## How to add or edit a blog post

1. Create `posts/<slug>.md` and write the article in Markdown.
2. Register it by adding an entry to the `POSTS` array in `assets/js/config.js`:
   ```js
   {
     slug: "<slug>",              // must match the filename, no .md
     title: "Post title",
     date: "YYYY-MM-DD",
     author: "OSSC Core Team",    // an AUTHORS key, or a plain display name
     tags: ["guide", "git"],
     excerpt: "One or two line summary shown on cards.",
     read: 5,                      // optional, minutes
     cover: "assets/img/covers/<name>.svg",
   }
   ```
3. If you are a new author, add yourself to the `AUTHORS` registry in the same
   file (`name`, optional `url` for the byline link, optional `avatar` which can
   be a local path or a remote URL such as `https://github.com/<you>.png`). If no
   avatar is given, the byline simply shows no picture. That is intentional.
4. Run the checks and the build (see below), then open a pull request.

## Commands

```bash
node scripts/check.mjs                 # validate content + house style (must pass)
node scripts/generate.mjs              # build dist/ (what ships)
(cd dist && python3 -m http.server 8000)   # preview the production build
docker compose up --build              # full build + nginx, on port 8099
```

There is nothing to install: no `npm install`, no lockfile. Use Node 18+.

## Conventions and hard rules

- **No em dashes or en dashes.** House style, enforced by `check.mjs`. Use a
  comma, parentheses, or a colon instead. This applies to every file, including
  Markdown posts and code comments.
- **`dist/` is generated.** Do not edit files in `dist/` by hand and do not
  commit it. Edit the source (templates, CSS, config, posts) and regenerate.
- **No external CDNs or runtime dependencies.** Libraries stay vendored in
  `assets/js/vendor/`. Do not add `<script src="https://...">` to a template.
- **Internal post links use the `.html` extension** (for example
  `getting-started-open-source.html`), so the site is portable across a plain
  file server, GitHub Pages and nginx. The generator enforces this.
- **Canonical URL** comes from `SITE.base` in `config.js`. Change it there if the
  blog moves, then rebuild. Everything (sitemap, feed, canonical, JSON-LD) is
  derived from it.
- Keep the design system intact: use the CSS custom properties defined at the top
  of `style.css` rather than hard-coded colors.
- **Social preview image.** Covers are SVG, which link previews (LinkedIn,
  Twitter, WhatsApp) cannot render. Each cover needs a `.jpg` sibling of the same
  name (1200x675), which the build uses for `og:image`. Render it once, for
  example with ImageMagick:
  `magick -background white -density 160 assets/img/covers/<name>.svg -resize 1200x675 -flatten -quality 86 -strip assets/img/covers/<name>.jpg`.
  `check.mjs` warns when one is missing.

## What the build produces (SEO / AEO)

`scripts/generate.mjs` writes, into `dist/`: one static HTML page per post (with
title, meta description, canonical, Open Graph / Twitter tags, and JSON-LD),
a static home page, `sitemap.xml`, `robots.txt` (which welcomes AI crawlers),
`feed.xml` (RSS), `llms.txt`, `llms-full.txt`, and `site.webmanifest`. If you
change a template anchor that the generator looks for, update
`scripts/generate.mjs` to match, or the build will fail loudly.

## Pull request workflow

`main` is protected: no direct pushes. Work on a branch, open a PR, let CI run
(`.github/workflows/ci.yml` runs `check.mjs`, the SEO build, and html-validate),
and get a review. Do not relax branch protection or force-merge. Agents must not
merge their own pull requests.

## Before you commit, checklist

- [ ] `node scripts/check.mjs` passes.
- [ ] `node scripts/generate.mjs` runs without throwing.
- [ ] No em or en dashes anywhere in your change.
- [ ] You did not stage anything under `dist/`.
- [ ] New internal links use the `.html` extension.
