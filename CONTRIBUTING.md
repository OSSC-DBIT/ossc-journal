# Contributing to the OSSC Journal

Thanks for writing with us. This blog is built and maintained by the **OpenSource Students Club, DBIT Bengaluru**, and anyone in the club can publish here. This guide covers how to add a post, our writing style, and how changes get reviewed and shipped.

New to pull requests? Read our own post, [Your First Open-Source Contribution](posts/getting-started-open-source.md), first. It walks through every Git command.

## Quick start

```bash
git clone https://github.com/OSSC-DBIT/<this-repo>.git
cd <this-repo>
python3 -m http.server 8000   # then open http://localhost:8000
```

The site loads posts with `fetch()`, so it must be served over HTTP. Opening the HTML files directly from disk will not work.

To preview exactly what ships (the pre-rendered, SEO-optimised static build), run the generator and serve `dist/`:

```bash
node scripts/generate.mjs && (cd dist && python3 -m http.server 8000)
```

This step runs automatically in CI and in the Docker image, so you only need it to preview locally.

## Adding a post in three steps

1. **Write the body** in a new Markdown file under `posts/`, named with a URL-friendly slug:

   ```
   posts/how-we-built-lakshya.md
   ```

   Write only the article body. The title, author and date come from the manifest in step 2, so do not repeat the title as an `# H1` at the top. Start with your opening paragraph, then use `##` and `###` for sections.

2. **Register it** by adding one entry to the `POSTS` array in `assets/js/config.js`:

   ```js
   {
     slug: "how-we-built-lakshya",      // must match the filename, without .md
     title: "How We Built Lakshya",
     date: "2026-12-25",                 // YYYY-MM-DD
     author: "Your Name",
     tags: ["project", "python"],        // 1 to 3 short tags
     excerpt: "A short, one or two line summary shown on cards.",
     read: 7,                            // optional: reading time in minutes
     cover: "assets/img/covers/lakshya.svg"   // see "Cover images" below
   }
   ```

3. **Add a cover image** (see below), then open a pull request. CI runs automatically.

Posts are sorted by date, newest first. The newest post becomes the large featured card on the home page.

## Authors

Author details live in the `AUTHORS` registry in `assets/js/config.js`. Define a person once, then reference them from a post with `author: "<key>"`. Each author can have a **name**, a **profile link** (the byline name becomes a link to it), and an **avatar image**:

```js
const AUTHORS = {
  "jane": {
    name: "Jane Doe",
    url: "https://www.linkedin.com/in/jane-doe/",   // GitHub, LinkedIn, Instagram, anything
    avatar: "https://github.com/janedoe.png",        // a remote URL ...
    // avatar: "assets/img/authors/jane.jpg",         // ... or a local file
  },
};
```

Then in the post entry: `author: "jane"`. You can also override just for one post with `authorUrl` and `avatar`. If you skip the registry, `author: "Jane Doe"` still works as a plain name (no link, club logo as avatar). Remote avatars that fail to load fall back to the club logo automatically.

## Cover images

Every post should have a 16:9 cover in `assets/img/covers/`. You can:

- Reuse the house style of the existing SVG covers (open `assets/img/covers/welcome.svg` as a template), or
- Drop in a `.jpg` / `.png` (keep it under ~300 KB; export at about 1600x900).

For images inside the article body, put them in `assets/img/inline/` and reference them from Markdown:

```markdown
![A short caption describing the image.](assets/img/inline/my-diagram.svg)
```

The `alt` text is used as the figure caption, so write it as a real caption.

## Writing style

- **Tone:** clear, direct, friendly. Write for a first-year who is smart but new.
- **Headings:** use `##` for sections and `###` for sub-sections. Three or more headings generate an automatic table of contents.
- **Code:** fence code blocks and tag the language for highlighting:

  ````markdown
  ```python
  print("hello")
  ```
  ````

- **No em or en dashes.** House style. Use commas, colons, or a rewrite instead. CI will fail the build if it finds an em dash (`U+2014`) or en dash (`U+2013`) in authored files.
- Prefer short paragraphs, concrete examples, and real commands over theory.

## Review and shipping

- Open a pull request against `main`. Keep it focused on one post or one change.
- **CI (`.github/workflows/ci.yml`) runs on every pull request** and checks:
  1. the manifest matches the Markdown files and all fields are present,
  2. no em or en dashes in authored content,
  3. local asset links resolve,
  4. the HTML validates and the Docker image builds.
- A maintainer reviews, suggests edits, and merges. On merge to `main`, the site is published automatically.

Run the checks yourself before pushing:

```bash
node scripts/check.mjs
```

## Code of conduct

Be kind and constructive. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). For how the project is laid out, see [STRUCTURE.md](STRUCTURE.md).
