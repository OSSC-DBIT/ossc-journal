/* Loads a post's Markdown, renders it, highlights code, builds a
   table of contents, prev/next nav, and sets document metadata. */
(function () {
  "use strict";

  function qs(name) { return new URLSearchParams(window.location.search).get(name); }

  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  function setMeta(title, desc) {
    document.title = title + " · " + SITE.journal;
    function set(sel, attr, val) { var n = document.querySelector(sel); if (n) n.setAttribute(attr, val); }
    set('meta[name="description"]', "content", desc);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", desc);
  }

  function showError(msg) {
    document.getElementById("article").innerHTML =
      '<div class="notice"><h1>Post not found</h1><p>' + msg +
      '</p><p><a class="btn btn--ghost" href="index.html">Back to the Journal</a></p></div>';
    var h = document.getElementById("post-header"); if (h) h.innerHTML = "";
  }

  function slugify(t) {
    return t.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
  }

  function readingTime(md) {
    var words = md.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  function buildToc(container) {
    var headings = container.querySelectorAll("h2, h3");
    var toc = document.getElementById("toc");
    var wrap = document.getElementById("toc-wrap");
    if (!toc || headings.length < 3) { if (wrap) wrap.hidden = true; return; }
    var ul = document.createElement("ul");
    headings.forEach(function (h) {
      if (!h.id) h.id = slugify(h.textContent);
      var li = document.createElement("li");
      li.className = "toc__" + h.tagName.toLowerCase();
      var a = document.createElement("a");
      a.href = "#" + h.id; a.textContent = h.textContent;
      li.appendChild(a); ul.appendChild(li);
    });
    toc.appendChild(ul);

    // scroll-spy
    if ("IntersectionObserver" in window) {
      var links = {};
      toc.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            toc.querySelectorAll("a.active").forEach(function (a) { a.classList.remove("active"); });
            if (links[e.target.id]) links[e.target.id].classList.add("active");
          }
        });
      }, { rootMargin: "-10% 0px -75% 0px" });
      headings.forEach(function (h) { spy.observe(h); });
    }
  }

  function buildPrevNext(slug) {
    var posts = (window.POSTS || []).slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });
    var i = posts.findIndex(function (p) { return p.slug === slug; });
    if (i < 0) return;
    var nav = document.getElementById("post-nav");
    if (!nav) return;
    var newer = posts[i - 1];
    var older = posts[i + 1];
    var html = "";
    if (older) html += '<a class="prev" href="post.html?slug=' + encodeURIComponent(older.slug) +
      '"><span class="label">\u2190 Older</span><span class="ttl">' + older.title + "</span></a>";
    else html += "<span></span>";
    if (newer) html += '<a class="next" href="post.html?slug=' + encodeURIComponent(newer.slug) +
      '"><span class="label">Newer \u2192</span><span class="ttl">' + newer.title + "</span></a>";
    nav.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var slug = qs("slug");
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) { showError("No valid post was requested."); return; }
    var post = (window.POSTS || []).find(function (p) { return p.slug === slug; });

    fetch("posts/" + slug + ".md", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (md) {
        if (window.marked) marked.setOptions({ gfm: true, breaks: false });

        var title = (post && post.title) || slug;
        var desc = (post && post.excerpt) || SITE.description;
        setMeta(title, desc);

        var header = document.getElementById("post-header");
        if (header) {
          var tags = (post && post.tags ? post.tags : [])
            .map(function (t) { return '<span class="chip">' + t + "</span>"; }).join("");
          var read = (post && post.read) || readingTime(md);
          var who = typeof authorOf === "function"
            ? authorOf(post)
            : { name: (post && post.author) || SITE.name, url: "", avatar: (post && post.avatar) || SITE.avatar };

          var nameHtml = who.url
            ? '<a href="' + who.url + '" target="_blank" rel="noopener noreferrer author">' + who.name + "</a>"
            : who.name;
          // Avatar is optional: show it only if an author provided a URL.
          // If the image fails to load, it removes itself (no fallback).
          var avatarImg = who.avatar
            ? '<img src="' + who.avatar + '" alt="' + who.name + '" onerror="this.remove()" />'
            : "";

          header.innerHTML =
            '<div class="tagrow">' + tags + "</div>" +
            "<h1>" + title + "</h1>" +
            (post && post.excerpt ? '<p class="lede">' + post.excerpt + "</p>" : "") +
            '<div class="post-byline">' +
            avatarImg +
            '<div><div class="who">' + nameHtml + "</div>" +
            '<div class="when">' + (post && post.date ? fmtDate(post.date) + " \u00b7 " : "") +
            read + " min read</div></div></div>";
        }

        var coverWrap = document.getElementById("post-cover");
        if (coverWrap && post && post.cover) {
          coverWrap.innerHTML = '<img src="' + post.cover + '" alt="" />';
          coverWrap.hidden = false;
        }

        var article = document.getElementById("article");
        article.innerHTML = window.marked ? marked.parse(md)
          : "<pre>" + md.replace(/</g, "&lt;") + "</pre>";

        if (window.hljs) {
          article.querySelectorAll("pre code").forEach(function (b) {
            try { hljs.highlightElement(b); } catch (e) {}
          });
        }
        // Wrap images in <figure> using their alt as caption; open external links safely
        article.querySelectorAll("p > img").forEach(function (img) {
          var p = img.parentElement;
          var fig = document.createElement("figure");
          fig.appendChild(img.cloneNode());
          if (img.alt) {
            var cap = document.createElement("figcaption");
            cap.textContent = img.alt; fig.appendChild(cap);
          }
          p.replaceWith(fig);
        });
        article.querySelectorAll('a[href^="http"]').forEach(function (a) {
          a.target = "_blank"; a.rel = "noopener noreferrer";
        });

        buildToc(article);
        buildPrevNext(slug);
      })
      .catch(function (err) {
        showError("We couldn't load this article (" + err.message +
          "). The site needs to be served over HTTP, not opened as a file.");
      });
  });
})();
