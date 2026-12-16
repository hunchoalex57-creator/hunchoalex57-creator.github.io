/* Apex Resilient Flooring — site scripts */
(function () {
  "use strict";

  // Mobile menu toggle
  var burger = document.querySelector(".hamburger");
  var menu = document.querySelector(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.classList.toggle("open");
      var expanded = burger.classList.contains("open");
      burger.setAttribute("aria-expanded", expanded ? "true" : "false");
    });
  }

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      q.parentElement.classList.toggle("open");
    });
  });

  // Quote / contact form → sends to Web3Forms (lands in the business inbox)
  document.querySelectorAll("form[data-quote-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var success = form.querySelector(".form-success");
      var btn = form.querySelector('button[type="submit"]');
      var btnLabel = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = "Sending…";
      }

      var payload = new FormData(form);
      // Free Web3Forms plan can't attach files, so photos are collected via text instead.
      payload.delete("photos");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: payload,
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          if (data.success) {
            if (success) {
              success.style.display = "block";
              success.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            form.reset();
          } else {
            alert(
              "Sorry — something went wrong sending your request. Please call or text 416-889-8273."
            );
          }
        })
        .catch(function () {
          alert(
            "Sorry — something went wrong sending your request. Please call or text 416-889-8273."
          );
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = btnLabel;
          }
        });
    });
  });

  // Auto-set current year in footer
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Back-to-top button (added on every page that has the site header)
  var header = document.querySelector(".site-header");
  var toTop = null;
  if (header) {
    toTop = document.createElement("button");
    toTop.type = "button";
    toTop.className = "to-top";
    toTop.setAttribute("aria-label", "Back to top");
    toTop.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    toTop.tabIndex = -1;
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      var brand = document.querySelector(".brand");
      if (brand) brand.focus({ preventScroll: true });
    });
    document.body.appendChild(toTop);
  }

  // Frost the sticky header and show the back-to-top button once scrolled
  if (header) {
    var ticking = false;
    var onScroll = function () {
      ticking = false;
      var y = window.scrollY;
      header.classList.toggle("scrolled", y > 8);
      if (toTop) {
        var show = y > 700;
        if (show !== toTop.classList.contains("show")) {
          toTop.classList.toggle("show", show);
          toTop.tabIndex = show ? 0 : -1;
        }
      }
    };
    onScroll();
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
  }

  // Fade sections in as they scroll into view, once each (skips users who prefer reduced motion)
  var revealTargets = document.querySelectorAll(
    ".section-head, .card, .stat, .step, .quote-card, .gallery-item, .info-item, .split .media, .faq-item, .cta-band .container"
  );
  if (!prefersReduced && "IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      // Items side by side in a grid follow one after another
      var i = 0, sib = el.previousElementSibling;
      while (sib && i < 5) {
        if (sib.classList.contains("reveal")) i++;
        sib = sib.previousElementSibling;
      }
      if (i) el.style.transitionDelay = i * 70 + "ms";
    });
    var io = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.classList.add("in");
            obs.unobserve(el);
            // Drop the stagger once shown so hover effects stay quick
            if (el.style.transitionDelay) {
              setTimeout(function () { el.style.transitionDelay = ""; }, 1000);
            }
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach(function (el) {
      io.observe(el);
    });
  }
  // Count up the plain numbers in the stats band when it scrolls into view
  var nums = document.querySelectorAll(".stat .num");
  if (!prefersReduced && "IntersectionObserver" in window && nums.length) {
    var cio = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        var el = entry.target, m = /^(\d+)(\+?)$/.exec(el.textContent.trim());
        if (!m) return;
        var end = +m[1], suf = m[2], t0 = null, dur = 1100;
        var step = function (t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * e) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = "0" + suf;
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { cio.observe(n); });
  }
})();
