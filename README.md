# The OSSC Journal

The official blog of the **OpenSource Students Club (OSSC)**, Don Bosco Institute of Technology, Bengaluru.

A premium, mobile-first editorial site. Posts are written in Markdown; a tiny Node step pre-renders them into fully static, crawlable HTML for search and answer engines. No framework: just HTML, CSS and a little vanilla JavaScript, with the Markdown and syntax-highlighting libraries vendored locally so there are no runtime dependencies.

> Build. Break. Contribute.

## Features

- Editorial design with a featured post, cover art, reading time, table of contents, reading-progress bar and previous/next navigation.
- Fully responsive and mobile-first; respects reduced-motion.
- Markdown posts with syntax highlighting and automatic figure captions.
- **SEO + AEO:** every post is pre-rendered to static HTML with canonical URLs, Open Graph/Twitter tags and JSON-LD structured data, plus `sitemap.xml`, `robots.txt`, an RSS `feed.xml`, and `llms.txt` / `llms-full.txt` for answer engines (ChatGPT, Perplexity, Google AI Overviews).
- Social links to GitHub, LinkedIn and Instagram.
- CI pipeline that validates content, builds the Docker image and deploys.
- Self-host with Docker, or publish to GitHub Pages.

## Run it locally

```bash
# A. Quick preview (client-rendered, no build step)
python3 -m http.server 8000                        # http://localhost:8000

# B. Production build (pre-rendered + SEO files, matches what ships)
node scripts/generate.mjs && (cd dist && python3 -m http.server 8000)

# C. Docker (runs the build, serves with nginx)
docker compose up --build                          # http://localhost:8099
```

Serve over HTTP rather than opening the files directly. The production site is the generated `dist/` folder.

## Write a post

Anyone can contribute a post through a pull request. It is three steps and needs no build tools.

**1. Write the article.** Create a Markdown file in `posts/`, named with a URL-friendly slug:

```
posts/my-first-post.md
```

Write normal Markdown: headings, lists, code blocks, images, tables. One house rule: **no em dashes or en dashes** (use a comma, parentheses or a colon instead). A lone image on its own line becomes a captioned figure automatically.

**2. Register it.** Add one entry to the `POSTS` array in `assets/js/config.js`. The `slug` must match the filename (without `.md`):

```js
const POSTS = [
  {
    slug: "my-first-post",              // = posts/my-first-post.md
    title: "My first post",
    date: "2026-12-23",                 // YYYY-MM-DD
    author: "OSSC Core Team",           // an AUTHORS key, or just your name
    tags: ["guide", "git"],
    excerpt: "One or two lines shown on the home page card.",
    read: 5,                            // optional, minutes
    cover: "assets/img/covers/my-first-post.svg",
  },
  // ...existing posts
];
```

If you are a new author, add yourself to the `AUTHORS` registry in the same file so your byline links to your profile and can show an avatar:

```js
const AUTHORS = {
  "your-key": {
    name: "Your Name",
    url: "https://github.com/yourhandle",   // optional: byline links here
    avatar: "https://github.com/yourhandle.png", // optional: a URL or local path
  },
};
```

Then reference it from your post with `author: "your-key"`. If you give no avatar, the byline simply shows no picture. That is fine.

**3. Preview, validate, and open a pull request.**

```bash
node scripts/check.mjs                # must pass: checks fields, links, house style
python3 -m http.server 8000           # then open http://localhost:8000 to preview
```

Commit on a branch and open a pull request. CI validates it and a maintainer reviews it before it goes live. Full walkthrough: **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## Deploy

Production runs on the **club server**: a self-hosted GitHub Actions runner builds and restarts the Docker container on every merge to `main`, and **Cloudflare Tunnel** exposes it at a subdomain of `ossc-dbit.org.in` (recommended: `blog.ossc-dbit.org.in`). Full step-by-step setup is in **[DEPLOYMENT.md](DEPLOYMENT.md)**.

- `.github/workflows/ci.yml` validates and builds on every push and pull request (GitHub-hosted).
- `.github/workflows/deploy.yml` deploys on push to `main` using the self-hosted runner.

Manual run on any server: `docker compose up -d --build` serves on port `8099`. You can also copy the folder into any static web root (the included `nginx.conf` sets MIME types and the branded 404), or publish the static files to GitHub Pages (`.nojekyll` is included).

## SEO & AEO

`scripts/generate.mjs` turns the Markdown + manifest into a static `dist/` that search engines and answer engines can read without running JavaScript:

- One static HTML page per post, with `<title>`, meta description, **canonical URL**, Open Graph + Twitter cards, and **JSON-LD** (`BlogPosting`, `BreadcrumbList`, `Organization`, `WebSite`, `Blog`).
- `sitemap.xml`, `robots.txt` (welcomes GPTBot, ClaudeBot, PerplexityBot, Google-Extended and friends), and an RSS `feed.xml` with full content.
- `llms.txt` and `llms-full.txt` ([llmstxt.org](https://llmstxt.org)) so answer engines can ingest the blog cleanly.
- A `site.webmanifest` for installability.

Set the blog's public URL in `SITE.base` (`assets/js/config.js`); everything above is derived from it. The build runs automatically in CI and in the Docker image.

## Documentation

- **[CONTRIBUTING.md](CONTRIBUTING.md)** how to write and publish a post.
- **[STRUCTURE.md](STRUCTURE.md)** how the project is laid out and how pages render.
- **[AGENTS.md](AGENTS.md)** quick orientation for AI coding agents and contributors: layout, commands, and the hard rules.
- **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)** how we treat each other.

## Customising the look

Design tokens (colours, type, radii) live at the top of `assets/css/style.css`. Change them once to re-theme the whole site.

## License

Open source under the **MIT License** (see [LICENSE](LICENSE)). You are free to use, adapt and self-host it. Blog post authors keep credit for their writing; by contributing a post you agree it may be published and distributed as part of this project. Please do not reuse the OSSC name or logo to imply endorsement.

## Contributing

Pull requests are welcome from anyone. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and note that `main` is protected: all changes land through reviewed pull requests that pass CI.

## Credits

Built by and for the OpenSource Students Club, DBIT Bengaluru. Find all of our work at <https://github.com/OSSC-DBIT>.
