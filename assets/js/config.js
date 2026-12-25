/* =============================================================
   OSSC-DBIT Journal : site configuration & post manifest
   -------------------------------------------------------------
   To add a new post:
     1. Create a Markdown file in  posts/<slug>.md
     2. Add an entry to the POSTS array below.
   See CONTRIBUTING.md for the full guide.
   ============================================================= */

const SITE = {
  name: "OSSC-DBIT",
  journal: "The OSSC Journal",
  longName: "OpenSource Students Club, DBIT",
  tagline: "Build. Break. Contribute.",
  description:
    "Essays, tutorials and project notes from the OpenSource Students Club at Don Bosco Institute of Technology, Bengaluru.",
  college: "Don Bosco Institute of Technology, Bengaluru",
  url: "https://ossc-dbit.org.in",
  // Where THIS blog is published. Used for canonical URLs, sitemap, feed and
  // structured data by the SEO build (scripts/generate.mjs). Change it if the
  // blog moves to a different subdomain.
  base: "https://blog.ossc-dbit.org.in",
  avatar: "assets/img/logo.png",
  ogImage: "assets/img/og-default.svg",
  socials: {
    github: "https://github.com/OSSC-DBIT",
    linkedin: "https://www.linkedin.com/company/ossc-dbit/",
    instagram: "https://www.instagram.com/ossc.dbit",
    website: "https://ossc-dbit.org.in",
  },
};

/* -------------------------------------------------------------
   Authors registry.
   Define a person once here, then reference them from a post with
   `author: "<key>"`. Each author can have:
     name   : display name
     url    : (optional) a social/profile link; the byline name links to it
     avatar : (optional) image path OR full URL (e.g. a GitHub avatar).
              Falls back to SITE.avatar (the club logo) when omitted.
   A post can also override per-post with `authorUrl` and `avatar`,
   or skip the registry entirely by giving `author` a plain name string.
   ------------------------------------------------------------- */
const AUTHORS = {
  "OSSC Core Team": {
    name: "OSSC Core Team",
    url: "https://github.com/OSSC-DBIT",
    avatar: "assets/img/logo.png",
  },

  "Mithun Gowda B": {
    name: "Mithun Gowda B",
    url: "https://github.com/mithun50",
    avatar: "https://github.com/mithun50.png",
  },

  "Pavan Gowda S K": {
    name: "Pavan Gowda S K",
    url: "https://github.com/PavanGowda1906",
    avatar: "https://github.com/PavanGowda1906.png",
  },

  // Example of a real contributor (copy this shape for new authors):
  // "jane": {
  //   name: "Jane Doe",
  //   url: "https://www.linkedin.com/in/jane-doe/",       // or GitHub, Instagram, etc.
  //   avatar: "https://github.com/janedoe.png",            // remote URL
  //   // avatar: "assets/img/authors/jane.jpg",            // or a local file
  // },
};

/* Resolve a post's author into { name, url, avatar }. Shared by the
   home cards and the article byline. */
function authorOf(post) {
  var ref = (post && post.author) || SITE.name;
  var base = typeof ref === "object" ? ref : AUTHORS[ref] || { name: ref };
  var a = { name: base.name || SITE.name, url: base.url || "", avatar: base.avatar || "" };
  if (post && post.authorUrl) a.url = post.authorUrl;
  if (post && post.avatar) a.avatar = post.avatar;
  // No default image: if an author has no avatar URL, the byline simply
  // shows no picture. Provide `avatar` (a URL) to show one.
  return a;
}

/* Each post:
   slug      : filename (without .md) in /posts, also the ?slug= value
   title     : display title
   date      : YYYY-MM-DD
   author    : an AUTHORS key (recommended) or a plain display name
   authorUrl : (optional) override the author's profile link for this post
   avatar    : (optional) override the author's image for this post (path or URL)
   tags      : array of short strings
   excerpt   : one or two line summary shown on cards
   read      : (optional) reading time in minutes
   cover     : cover image path (16:9 recommended)
*/
const POSTS = [
  {
    slug: "club-moves-to-linux",
    title: "Different Distros, One Desktop: How Our Club Moved to Linux",
    date: "2026-12-25",
    author: "Mithun Gowda B",
    tags: ["linux", "hyprland", "community"],
    excerpt:
      "A month ago most of our ten core members quietly switched from Windows to Linux. Fedora, Kali, Arch, Omarchy: different distros, but one shared Hyprland desktop that makes every laptop feel the same.",
    read: 5,
    cover: "assets/img/covers/club-linux.jpg",
  },
  {
    slug: "routinoq-ossc-router",
    title: "routinoq: We Built a Wi-Fi Router in Rust on the Arduino UNO Q",
    date: "2026-12-23",
    author: "Mithun Gowda B",
    tags: ["project", "rust", "networking", "community"],
    excerpt:
      "Our club had internet but no router. So two of us built one: a tiny Arduino board, plugged into our server, that turns its wired connection into Wi-Fi for everyone. Written in Rust, watched over by a Telegram bot.",
    read: 5,
    cover: "assets/img/covers/routinoq.svg",
  },
  {
    slug: "welcome-to-ossc",
    title: "Introducing the OSSC Journal",
    date: "2026-12-23",
    author: "OSSC Core Team",
    tags: ["announcement", "community"],
    excerpt:
      "A home for our announcements, project deep-dives and engineering write-ups, and an open invitation to publish alongside us.",
    read: 3,
    cover: "assets/img/covers/welcome.svg",
  },
  {
    slug: "getting-started-open-source",
    title: "Your First Open-Source Contribution",
    date: "2026-12-20",
    author: "OSSC Core Team",
    tags: ["guide", "git", "beginners"],
    excerpt:
      "From forking a repo to opening your first pull request: a practical walkthrough with the exact Git commands you'll use.",
    read: 6,
    cover: "assets/img/covers/first-contribution.svg",
  },
];
