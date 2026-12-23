# Project structure

How the OSSC Journal is put together. It is a **no-build static site**: plain HTML, CSS and a little vanilla JavaScript, with the Markdown and syntax-highlighting libraries vendored locally so there is nothing to install at runtime.

## Directory map

```
.
├── index.html              Home: hero, featured post, grid, call to action
├── post.html               Article template (reads ?slug=<slug>)
├── 404.html                Branded not-found page
├── .nojekyll               Tells GitHub Pages to serve files as-is
│
├── assets/
│   ├── css/
│   │   ├── style.css        The whole theme (design tokens at the top)
│   │   └── highlight.css    Code-block syntax theme (highlight.js)
│   ├── js/
│   │   ├── config.js        SITE settings + the POSTS manifest  <-- edit to publish
│   │   ├── home.js          Builds the featured card + post grid
│   │   ├── post.js          Loads a post, renders it, TOC, prev/next
│   │   ├── ui.js            Progress bar, reveal-on-scroll, back-to-top
│   │   └── vendor/          marked + highlight.js (do not hand-edit)
│   └── img/
│       ├── logo.png         Club logo (also author avatar + favicon)
│       ├── og-default.svg   Social share image
│       ├── covers/          Per-post 16:9 cover art
│       └── inline/          Images used inside article bodies
│
├── posts/                  One Markdown file per article
│   ├── welcome-to-ossc.md
│   └── getting-started-open-source.md
│
├── scripts/
│   ├── check.mjs                   Content + integrity checks (CI + local)
│   └── setup-branch-protection.sh  One-time: protect main via gh
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml          Validate + build image (push + PR, GitHub-hosted)
│   │   └── deploy.yml      Build + serve on server (push to main, self-hosted)
│   ├── CODEOWNERS          Reviewers requested on matching PRs
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/     New-post, bug report, contact links
│
├── Dockerfile              nginx image for self-hosting
├── docker-compose.yml      One-command run on port 8099
├── nginx.conf              MIME types, caching, 404 wiring
│
├── README.md               Run, deploy, license
├── CONTRIBUTING.md         How to add a post
├── DEPLOYMENT.md           Self-hosted runner + Cloudflare Tunnel setup
├── STRUCTURE.md            This file
├── CODE_OF_CONDUCT.md
├── SECURITY.md
└── LICENSE                 MIT
```

## How a page renders

**Home (`index.html`)**

1. `config.js` defines `SITE` and `POSTS` and exposes them on `window`.
2. `home.js` sorts `POSTS` by date, renders the newest as the large featured card, and the rest into the responsive grid.
3. `ui.js` adds the reading-progress bar, scroll reveals and the back-to-top button.

**Article (`post.html?slug=...`)**

1. `post.js` reads the `slug` from the URL and finds its metadata in `POSTS`.
2. It `fetch()`es `posts/<slug>.md` and renders it with `marked`.
3. `highlight.js` colourises code blocks (it reads the `language-*` classes `marked` emits).
4. The script builds the byline, cover, table of contents (with scroll-spy), and previous/next links, and sets the page title and Open Graph tags.

Because posts render on the client, the site must be served over HTTP, never opened as a `file://` path.

## Design system

All visual tokens live as CSS custom properties at the top of `assets/css/style.css` (`--bg`, `--surface`, `--accent`, type scale, radii, and so on). The layout is **mobile-first**: base styles target phones, and `@media (min-width: ...)` steps add the two and three column layouts. Change a token once to re-theme the whole site.

- Display type: **Fraunces** (serif), body: **Inter**, code: **JetBrains Mono**.
- Motion respects `prefers-reduced-motion`.

## Where things get published

- **Self-hosted:** build the Docker image (`docker compose up -d --build`) and put your reverse proxy in front of port `8099`, or copy the folder into any web root.
- **GitHub Pages:** pushing to `main` runs `ci.yml`, which validates, builds the image, and deploys the static files to Pages.
