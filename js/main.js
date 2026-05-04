/**
 * NeuroGuard — global UI: nav, scroll animations, page fade-in
 */
(function () {
  document.body.classList.add("page-ready");

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 900px)").matches) {
          navLinks.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });

    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("open")) return;
      if (navToggle.contains(e.target) || navLinks.contains(e.target)) return;
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  }

  var path = window.location.pathname.split("/").pop() || "index.html";
  path = path.toLowerCase();
  if (path === "" || path === "/") path = "index.html";

  document.querySelectorAll(".nav-page").forEach(function (a) {
    var href = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
    if (href === path) a.classList.add("active");
  });

  var fadeEls = document.querySelectorAll(".fade-in");
  if (fadeEls.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) en.target.classList.add("visible");
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    fadeEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    fadeEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  var counterEl = document.getElementById("statCounter");
  if (counterEl) {
    var target = 6;
    var duration = 2200;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var n = Math.round(target * eased);
      counterEl.textContent = String(n);
      if (p < 1) requestAnimationFrame(tick);
      else counterEl.textContent = String(target);
    }
    var io2 = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io2.disconnect();
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.25 }
    );
    io2.observe(counterEl.closest(".counter-block") || counterEl);
  }
})();
