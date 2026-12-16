/* ==========================================================================
   Portfolio Interactions: Theme Toggle, Mobile Nav, CAD Slider,
   Smart Optional Video Slots & Keyboard-Accessible Lightbox
   ========================================================================== */

(() => {
  const root = document.documentElement;

  // 1. Light / Dark Theme Toggle (persisted)
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("vpb-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", savedTheme || (prefersDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("vpb-theme", next);
    });
  }

  // 2. Mobile Navigation Menu
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Active Section Highlight on Scroll
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navAnchors.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 4. Interactive CAD vs Physical Print Comparison Slider
  const compareRange = document.getElementById("compareRange");
  const compareOverlay = document.getElementById("compareOverlay");
  const compareDivider = document.getElementById("compareDivider");

  if (compareRange && compareOverlay && compareDivider) {
    const updateSlider = (val) => {
      const pct = Math.max(5, Math.min(95, Number(val)));
      compareOverlay.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      compareDivider.style.left = `${pct}%`;
    };
    compareRange.addEventListener("input", (e) => updateSlider(e.target.value));
    updateSlider(compareRange.value);
  }

  // 5. Plug-and-Play Optional Video Slots (supports local .mp4 OR data-youtube-id)
  document.querySelectorAll("[data-video-slot]").forEach((card) => {
    const ytId = (card.getAttribute("data-youtube-id") || "").trim();
    const stage = card.querySelector(".video-stage");
    const video = card.querySelector(".slot-video");
    const fallback = card.querySelector(".video-fallback");

    if (ytId && stage) {
      stage.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}" title="Project Video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
      return;
    }

    if (video && fallback) {
      const showFallback = () => {
        video.hidden = true;
        fallback.hidden = false;
      };
      const source = video.querySelector("source");
      if (source) {
        source.addEventListener("error", showFallback);
      }
      video.addEventListener("error", showFallback);
    }
  });

  // 6. Full-Screen Image Lightbox (click, arrows, Escape)
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  const triggers = Array.from(document.querySelectorAll("[data-lightbox]"));
  let currentGroup = [];
  let currentIndex = 0;

  const renderLightbox = () => {
    const item = currentGroup[currentIndex];
    if (!item) return;
    lbImg.src = item.getAttribute("data-src");
    lbImg.alt = item.querySelector("img")?.alt || "Portfolio image";
    lbCaption.textContent = item.getAttribute("data-caption") || "";
    const multi = currentGroup.length > 1;
    lbPrev.style.display = multi ? "grid" : "none";
    lbNext.style.display = multi ? "grid" : "none";
  };

  const openLightbox = (trigger) => {
    const groupName = trigger.getAttribute("data-lightbox");
    currentGroup = triggers.filter((el) => el.getAttribute("data-lightbox") === groupName);
    currentIndex = Math.max(0, currentGroup.indexOf(trigger));
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
  };

  const stepLightbox = (delta) => {
    if (!currentGroup.length) return;
    currentIndex = (currentIndex + delta + currentGroup.length) % currentGroup.length;
    renderLightbox();
  };

  triggers.forEach((el) => {
    el.setAttribute("tabindex", "0");
    el.addEventListener("click", () => openLightbox(el));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(el);
      }
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
})();
