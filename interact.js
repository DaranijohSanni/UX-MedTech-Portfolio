/* Interaction layer: subtle, motion-safe */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  root.classList.add("js");

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    /* Scroll progress bar */
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var h = root.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      bar.style.transform = "scaleX(" + p + ")";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();

    /* Reveal on scroll */
    var sel = [
      ".p-section > *", ".p-work__list > li", ".p-eyebrow", ".cs-eyebrow", ".cs-h2",
      ".cs-hero__image", ".cs-meta", ".cs-row", ".cs-panel", ".cs-block",
      ".cs-process li", ".cs-center__image", ".cs-step", ".cs-next", ".cs-section > p",
      ".cs-section > ul"
    ].join(",");
    var all = Array.prototype.slice.call(document.querySelectorAll(sel));
    var set = new Set(all);
    var targets = all.filter(function (el) {
      var p = el.parentElement;
      while (p) { if (set.has(p)) return false; p = p.parentElement; }
      return true;
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
      targets.forEach(function (el) {
        var i = Array.prototype.indexOf.call(el.parentElement.children, el);
        el.style.setProperty("--d", Math.min(i, 4) * 70 + "ms");
        el.classList.add("rv");
        io.observe(el);
      });
    }

    /* Touch: highlight the work row nearest the middle of the screen */
    if (window.matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
      var rows = document.querySelectorAll(".p-card");
      var focus = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          e.target.classList.toggle("is-active", e.isIntersecting);
        });
      }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });
      rows.forEach(function (r) { focus.observe(r); });
    }

    /* Mobile nav tucks away while reading, returns on scroll up */
    var nav = document.querySelector(".p-nav");
    if (nav) {
      var lastY = window.scrollY;
      window.addEventListener("scroll", function () {
        var y = window.scrollY;
        if (window.innerWidth <= 860) {
          if (y > lastY + 6 && y > 140) nav.classList.add("nav-hidden");
          else if (y < lastY - 6 || y < 140) nav.classList.remove("nav-hidden");
        } else {
          nav.classList.remove("nav-hidden");
        }
        lastY = y;
      }, { passive: true });
    }

    /* Hero photo tilt (mouse only) */
    var hero = document.querySelector(".p-hero");
    var photo = document.querySelector(".p-hero__photo");
    if (hero && photo && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hero.addEventListener("mousemove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        photo.style.transform =
          "perspective(900px) rotateY(" + (x * 6).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg)";
      });
      hero.addEventListener("mouseleave", function () {
        photo.style.transform = "";
      });
    }
  });
})();
