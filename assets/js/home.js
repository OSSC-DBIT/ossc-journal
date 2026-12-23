/* Renders the featured post + the post grid from the POSTS manifest. */
(function () {
  "use strict";

  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (k === "class") node.className = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) {
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function tagRow(tags) {
    return el("div", { class: "tagrow" },
      (tags || []).slice(0, 3).map(function (t) { return el("span", { class: "chip" }, [t]); }));
  }

  function meta(post) {
    var who = typeof authorOf === "function" ? authorOf(post).name : (post.author || SITE.name);
    var bits = [el("span", {}, [who]),
      el("span", { class: "dot" }, ["/"]),
      el("time", { datetime: post.date }, [fmtDate(post.date)])];
    if (post.read) {
      bits.push(el("span", { class: "dot" }, ["/"]));
      bits.push(el("span", {}, [post.read + " min read"]));
    }
    return bits;
  }

  function cover(post, cls) {
    var link = "post.html?slug=" + encodeURIComponent(post.slug);
    var img = post.cover
      ? el("img", { src: post.cover, alt: "", loading: "lazy" })
      : el("img", { src: SITE.ogImage, alt: "", loading: "lazy" });
    return el("a", { class: cls, href: link, "aria-hidden": "true", tabindex: "-1" }, [img]);
  }

  function featured(post) {
    var link = "post.html?slug=" + encodeURIComponent(post.slug);
    var media = el("a", { class: "featured__media", href: link, "aria-hidden": "true", tabindex: "-1" }, [
      el("img", { src: post.cover || SITE.ogImage, alt: "", loading: "eager" }),
    ]);
    var body = el("div", { class: "featured__body" }, [
      el("span", { class: "eyebrow" }, ["Latest"]),
      tagRow(post.tags),
      el("h3", {}, [el("a", { href: link }, [post.title])]),
      el("p", {}, [post.excerpt || ""]),
      el("div", { class: "featured__meta" }, meta(post)),
    ]);
    return el("article", { class: "featured reveal" }, [media, body]);
  }

  function card(post) {
    var link = "post.html?slug=" + encodeURIComponent(post.slug);
    var body = el("div", { class: "card__body" }, [
      tagRow(post.tags),
      el("h3", { class: "card__title" }, [el("a", { href: link }, [post.title])]),
      el("p", { class: "card__excerpt" }, [post.excerpt || ""]),
      el("div", { class: "card__meta" }, meta(post)),
    ]);
    return el("article", { class: "card reveal" }, [cover(post, "card__media"), body]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var posts = (window.POSTS || []).slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });

    var feat = document.getElementById("featured");
    var grid = document.getElementById("post-grid");
    var count = document.getElementById("post-count");

    if (count) count.textContent = String(posts.length).padStart(2, "0") + " total";

    if (!posts.length) {
      if (grid) grid.appendChild(el("p", { class: "empty" }, ["No posts yet. Check back soon."]));
      return;
    }

    if (feat) feat.appendChild(featured(posts[0]));
    var rest = feat ? posts.slice(1) : posts;
    if (grid) {
      if (!rest.length) {
        var head = document.getElementById("more-head");
        if (head) head.style.display = "none";
      }
      rest.forEach(function (p) { grid.appendChild(card(p)); });
    }
  });
})();
