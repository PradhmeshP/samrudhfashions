/**
 * Samrudh Fashions interactions, theme, parallax, form, filters
 * Vanilla JS only; respects prefers-reduced-motion where practical
 */

(function () {
  "use strict";

  const THEME_KEY = "samrudh-theme";
  const EMAIL_TO = "samrudhfashions12@gmail.com";
  const EMAILJS = {
    // Fill these from your EmailJS dashboard to enable real sending
    PUBLIC_KEY: "",
    SERVICE_ID: "",
    TEMPLATE_ID: "",
  };
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cursorGlow = document.getElementById("cursorGlow");
  const themeToggle = document.getElementById("themeToggle");
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.getElementById("navLinks");
  const yearEl = document.getElementById("year");
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");
  const submitBtn = document.getElementById("submitBtn");
  const productGrid = document.getElementById("productGrid");
  const searchInput = document.getElementById("productSearch");
  const filterChips = document.querySelectorAll(".filter-chip");

  /* ----- Year in footer ----- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----- Theme: default light ----- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }

  function initTheme() {
    let stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch (_) {}
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = stored === "dark" || stored === "light" ? stored : prefersDark ? "dark" : "light";
    applyTheme(theme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  initTheme();

  /* ----- EmailJS init (optional) ----- */
  function emailJsReady() {
    return (
      typeof window !== "undefined" &&
      typeof window.emailjs !== "undefined" &&
      !!EMAILJS.PUBLIC_KEY &&
      !!EMAILJS.SERVICE_ID &&
      !!EMAILJS.TEMPLATE_ID
    );
  }

  try {
    if (typeof window !== "undefined" && window.emailjs && EMAILJS.PUBLIC_KEY) {
      window.emailjs.init({ publicKey: EMAILJS.PUBLIC_KEY });
    }
  } catch (_) {}

  /* ----- Cursor glow (desktop pointer fine) ----- */
  if (cursorGlow && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    let raf = 0;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;

    function loop() {
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      cursorGlow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
      },
      { passive: true }
    );

    raf = requestAnimationFrame(loop);
  }

  /* ----- Sticky header glass state ----- */
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ----- Mobile nav ----- */
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----- Smooth scroll offset handled via CSS scroll-margin ----- */

  /* ----- Hero parallax blobs ----- */
  const blobs = document.querySelectorAll(".hero-blobs [data-parallax]");
  if (!prefersReducedMotion && blobs.length) {
    let ticking = false;
    function parallax() {
      const y = window.scrollY;
      blobs.forEach((el) => {
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
      ticking = false;
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(parallax);
        }
      },
      { passive: true }
    );
  }

  /* ----- Scroll-triggered reveals ----- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ----- Product card 3D tilt ----- */
  const tiltCards = document.querySelectorAll(".product-card.tilt");
  if (!prefersReducedMotion && tiltCards.length && window.matchMedia("(pointer: fine)").matches) {
    tiltCards.forEach((card) => {
      card.addEventListener(
        "mousemove",
        (e) => {
          const r = card.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const px = (x / r.width - 0.5) * 2;
          const py = (y / r.height - 0.5) * 2;
          const max = 6;
          card.style.transform = `perspective(900px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateY(-8px)`;
        },
        { passive: true }
      );
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ----- Search + collection filter on collections ----- */
  function normalize(s) {
    return (s || "").toLowerCase().trim();
  }

  function cardMatchesFilter(card, filter) {
    if (filter === "all") return true;
    return card.getAttribute("data-group") === filter;
  }

  function cardMatchesSearch(card, q) {
    if (!q) return true;
    const keywords = normalize(card.getAttribute("data-keywords") || "");
    const title = normalize(card.querySelector(".product-title")?.textContent);
    return keywords.includes(q) || title.includes(q);
  }

  function applyFilters() {
    if (!productGrid) return;
    const activeChip = document.querySelector(".filter-chip.active");
    const filter = activeChip ? activeChip.getAttribute("data-filter") || "all" : "all";
    const q = normalize(searchInput?.value || "");
    const visibleByGroup = { kids: 0, women: 0 };

    productGrid.querySelectorAll(".product-card").forEach((card) => {
      const show = cardMatchesFilter(card, filter) && cardMatchesSearch(card, q);
      card.classList.toggle("is-hidden", !show);
      if (show) {
        const group = card.getAttribute("data-group");
        if (group && Object.prototype.hasOwnProperty.call(visibleByGroup, group)) {
          visibleByGroup[group] += 1;
        }
      }
    });

    productGrid.querySelectorAll(".group-divider").forEach((divider) => {
      const group = divider.getAttribute("data-group");
      const showDivider = group ? visibleByGroup[group] > 0 : true;
      divider.classList.toggle("is-hidden", !showDivider);
    });
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  /* ----- Offers countdown (21 days from first visit, stored) ----- */
  const COUNTDOWN_KEY = "samrudh-offer-end";
  function getCountdownEnd() {
    let endMs = null;
    try {
      endMs = parseInt(localStorage.getItem(COUNTDOWN_KEY), 10);
    } catch (_) {}
    if (!endMs || endMs < Date.now()) {
      endMs = Date.now() + 21 * 24 * 60 * 60 * 1000;
      try {
        localStorage.setItem(COUNTDOWN_KEY, String(endMs));
      } catch (_) {}
    }
    return endMs;
  }

  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function tickCountdown() {
    const end = getCountdownEnd();
    const diff = Math.max(0, end - Date.now());
    const s = Math.floor(diff / 1000);
    const days = Math.floor(s / 86400);
    const hours = Math.floor((s % 86400) / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMins) cdMins.textContent = pad(mins);
    if (cdSecs) cdSecs.textContent = pad(secs);
  }

  tickCountdown();
  setInterval(tickCountdown, 1000);

  function setFormNotice(kind, message) {
    if (!formSuccess) return;
    formSuccess.classList.remove("is-error", "is-neutral");
    if (kind === "error") formSuccess.classList.add("is-error");
    if (kind === "neutral") formSuccess.classList.add("is-neutral");
    const p = formSuccess.querySelector("p");
    if (p) p.textContent = message;
    formSuccess.hidden = false;
    formSuccess.setAttribute("aria-hidden", "false");
  }

  function clearFormNotice() {
    if (!formSuccess) return;
    formSuccess.hidden = true;
    formSuccess.setAttribute("aria-hidden", "true");
    formSuccess.classList.remove("is-error", "is-neutral");
  }

  function setSubmitState(state) {
    if (!submitBtn) return;
    const text = submitBtn.querySelector(".btn-text");
    if (state === "sending") {
      if (text) text.textContent = "Sending...";
      submitBtn.disabled = true;
      return;
    }
    if (state === "sent") {
      if (text) text.textContent = "Sent";
      submitBtn.disabled = true;
      return;
    }
    if (text) text.textContent = "Send Message";
    submitBtn.disabled = false;
  }

  function isValidPhone(phone) {
    const p = (phone || "").replace(/\s+/g, "");
    return /^[0-9]{10,15}$/.test(p);
  }

  /* ----- Contact: EmailJS (real) with mailto fallback ----- */
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormNotice();
      const name = document.getElementById("cName")?.value?.trim();
      const email = document.getElementById("cEmail")?.value?.trim();
      const phone = document.getElementById("cPhone")?.value?.trim();
      const message = document.getElementById("cMsg")?.value?.trim();

      if (!name || !email || !phone || !message) {
        contactForm.reportValidity();
        return;
      }

      if (!isValidPhone(phone)) {
        setFormNotice("error", "Please enter a valid phone number.");
        return;
      }

      setSubmitState("sending");

      // Prefer EmailJS if configured
      if (emailJsReady()) {
        try {
          const params = {
            from_name: name,
            reply_to: email,
            phone,
            message,
            to_email: EMAIL_TO,
          };

          await window.emailjs.send(EMAILJS.SERVICE_ID, EMAILJS.TEMPLATE_ID, params);
          setFormNotice("success", "Message sent successfully");
          setSubmitState("sent");
          setTimeout(() => {
            contactForm.reset();
            clearFormNotice();
            setSubmitState("idle");
          }, 4200);
          return;
        } catch (_) {
          setFormNotice("error", "Failed to send. Try again.");
          setSubmitState("idle");
          return;
        }
      }

      // Mailto fallback
      const subject = encodeURIComponent(`Inquiry from ${name} | Samrudh Fashions`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}\n`
      );
      const mailto = `mailto:${EMAIL_TO}?subject=${subject}&body=${body}`;
      window.location.href = mailto;

      setFormNotice("neutral", "Your email app has opened. Please press Send to finish.");
      setSubmitState("idle");
    });
  }

})();
