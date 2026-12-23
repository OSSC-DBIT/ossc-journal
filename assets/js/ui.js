/* Shared progressive enhancements: reveal-on-scroll, back-to-top,
   reading progress bar, footer year.

   IMPORTANT: this runs AFTER the page scripts (home.js / post.js) have
   rendered their content, so dynamically added .reveal elements are
   observed too. Content is visible by default; the fade-in only applies
   while JS is active (the `js` class), so nothing can stay hidden. */
(function () {
  "use strict";

  // Mark JS as active so the reveal styles (which hide elements) apply.
  // If this script never runs, content stays fully visible.
  document.documentElement.classList.add("js");

  function init() {
    // Footer year
    document.querySelectorAll("[data-year]").forEach(function (n) {
      n.textContent = new Date().getFullYear();
    });

    // Reveal on scroll (covers elements added by home.js / post.js)
    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add("is-in");
              io.unobserve(e.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    }

    // Reading progress + back-to-top
    var bar = document.querySelector(".progress");
    var toTop = document.querySelector(".to-top");
    function onScroll() {
      var h = document.documentElement;
      var scrolled = h.scrollTop || document.body.scrollTop;
      var max = h.scrollHeight - h.clientHeight;
      if (bar) bar.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + "%";
      if (toTop) toTop.classList.toggle("show", scrolled > 600);
    }
    if (bar || toTop) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // Run after the DOM (and the page scripts' DOMContentLoaded handlers,
  // which were registered before this one) have finished.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
