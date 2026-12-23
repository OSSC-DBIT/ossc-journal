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

## Add a post

Drop a Markdown file in `posts/`, add one entry to the `POSTS` array in `assets/js/config.js`, and add a cover image. Full guide: **[CONTRIBUTING.md](CONTRIBUTING.md)**.

Validate before pushing:

```bash
node scripts/check.mjs
```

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
