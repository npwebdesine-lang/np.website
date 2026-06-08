// =========================================
// SCRIPT.JS - NP Web Studio (Task 1)
// =========================================
// Core UI systems: custom cursor, 3D tilt, and scroll-triggered animations
// Systems: Cursor, 3D Tilt, Animations
// =========================================

// =========================================
// 1. CURSOR SYSTEM
// =========================================
class CursorSystem {
  constructor() {
    this.cursorDot = document.getElementById("cursor-dot");
    this.cursorRing = document.getElementById("cursor-ring");
    this.isSupported = window.matchMedia("(pointer: fine)").matches;
    this.tickerCallback = null;
    this.mouseMoveListener = null;
    this.interactiveHoverListener = null;
    this.interactiveLeaveListener = null;
    this.interactiveElements = [];

    if (!this.isSupported || !this.cursorDot || typeof gsap === "undefined") {
      return; // Disable on touch devices or if GSAP not loaded
    }

    this.mouseX = 0;
    this.mouseY = 0;
    this.ringX = 0;
    this.ringY = 0;

    this.init();
  }

  init() {
    // Store mousemove listener for cleanup
    this.mouseMoveListener = (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      gsap.set(this.cursorDot, { x: this.mouseX, y: this.mouseY });
    };
    window.addEventListener("mousemove", this.mouseMoveListener);

    // Animate ring with lag via GSAP ticker
    this.tickerCallback = () => {
      this.ringX += (this.mouseX - this.ringX) * 0.15;
      this.ringY += (this.mouseY - this.ringY) * 0.15;
      gsap.set(this.cursorRing, { x: this.ringX, y: this.ringY });
    };
    gsap.ticker.add(this.tickerCallback);

    // Scale cursor on hover of interactive elements
    this.interactiveElements = Array.from(
      document.querySelectorAll("a, button, .glass-card, .theme-btn, .service-option")
    );

    this.interactiveHoverListener = () => {
      document.body.classList.add("cursor-hover");
    };
    this.interactiveLeaveListener = () => {
      document.body.classList.remove("cursor-hover");
    };

    this.interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", this.interactiveHoverListener);
      el.addEventListener("mouseleave", this.interactiveLeaveListener);
    });
  }

  dispose() {
    if (this.mouseMoveListener) {
      window.removeEventListener("mousemove", this.mouseMoveListener);
    }
    if (this.tickerCallback) {
      gsap.ticker.remove(this.tickerCallback);
    }
    this.interactiveElements.forEach((el) => {
      el.removeEventListener("mouseenter", this.interactiveHoverListener);
      el.removeEventListener("mouseleave", this.interactiveLeaveListener);
    });
    this.interactiveElements = [];
  }
}

// =========================================
// 2. 3D TILT & SPOTLIGHT SYSTEM
// =========================================
class TiltAndSpotlightSystem {
  constructor() {
    this.cards = document.querySelectorAll(".glass-card:not(.modal-content)");
    this.isSupported = window.matchMedia("(hover: hover)").matches;
    this.cardHoverListeners = new Map();
    this.cardLeaveListeners = new Map();
    if (typeof gsap === "undefined") return;

    this.init();
  }

  init() {
    if (!this.isSupported) {
      return; // Mobile: don't attach tilt listeners
    }

    this.cards.forEach((card) => {
      const hoverListener = (e) => this.onCardHover(card, e);
      const leaveListener = () => this.onCardLeave(card);

      this.cardHoverListeners.set(card, hoverListener);
      this.cardLeaveListeners.set(card, leaveListener);

      card.addEventListener("mousemove", hoverListener);
      card.addEventListener("mouseleave", leaveListener);
    });
  }

  onCardHover(card, e) {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    // Update CSS custom properties for spotlight (desktop only)
    if (this.isSupported) {
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    }

    // Animate card tilt
    gsap.to(card, {
      rotateX: rotateX,
      rotateY: rotateY,
      scale: 1.02,
      ease: "power2.out",
      duration: 0.4,
    });

    // Scale inner visual elements
    const innerVisual = card.querySelector(
      "img, .addon-icon, .principle-icon, .option-icon"
    );
    if (innerVisual) {
      gsap.to(innerVisual, {
        scale: 1.08,
        z: 20,
        duration: 0.4,
        ease: "power2.out",
      });
    }
  }

  onCardLeave(card) {
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      ease: "elastic.out(1, 0.4)",
      duration: 1.2,
    });

    const innerVisual = card.querySelector(
      "img, .addon-icon, .principle-icon, .option-icon"
    );
    if (innerVisual) {
      gsap.to(innerVisual, {
        scale: 1,
        z: 0,
        duration: 0.8,
        ease: "power2.out",
      });
    }
  }

  dispose() {
    this.cards.forEach((card) => {
      const hoverListener = this.cardHoverListeners.get(card);
      const leaveListener = this.cardLeaveListeners.get(card);

      if (hoverListener) {
        card.removeEventListener("mousemove", hoverListener);
      }
      if (leaveListener) {
        card.removeEventListener("mouseleave", leaveListener);
      }
    });
    this.cardHoverListeners.clear();
    this.cardLeaveListeners.clear();
  }
}

// =========================================
// 3. ANIMATION SYSTEM (GSAP + Anime.js)
// =========================================
class AnimationSystem {
  constructor() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      console.warn("GSAP or ScrollTrigger not loaded");
      return;
    }
    if (typeof anime === "undefined") {
      console.warn("Anime.js not loaded - page load animations disabled");
    }

    gsap.registerPlugin(ScrollTrigger);
    this.init();
  }

  init() {
    this.initTypographyAnimations();
    this.initGridAnimations();
    this.initPageLoadAnimations();
  }

  initTypographyAnimations() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // Respect accessibility preference
    }
    // SplitType: animate hero and section titles on scroll
    if (typeof SplitType === "undefined") return;

    const titles = document.querySelectorAll(".hero-title, .section-title");

    titles.forEach((title) => {
      const splitTitle = new SplitType(title, {
        types: "lines, words",
        lineClass: "split-line",
      });

      gsap.set(splitTitle.words, { y: "120%", rotationZ: 5, opacity: 0 });

      gsap.to(splitTitle.words, {
        y: "0%",
        rotationZ: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.04,
        ease: "power4.out",
        scrollTrigger: {
          trigger: title,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    });
  }

  initGridAnimations() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // Respect accessibility preference
    }
    // Stagger animations for grid items on scroll
    const grids = document.querySelectorAll(
      ".grid-2, .grid-3, .portfolio-grid, .addons-grid, .principles-grid, .services-grid, .process-track, .options-grid"
    );

    grids.forEach((grid) => {
      const elements = grid.querySelectorAll(".reveal");
      if (elements.length > 0) {
        gsap.fromTo(
          elements,
          { y: 60, opacity: 0, rotationX: 8 },
          {
            y: 0,
            opacity: 1,
            rotationX: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: "back.out(1.2)",
            scrollTrigger: {
              trigger: grid,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
        elements.forEach((el) => el.classList.remove("reveal"));
      }
    });

    // Fallback for remaining .reveal elements
    gsap.utils.toArray(".reveal").forEach((element) => {
      gsap.fromTo(
        element,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }

  initPageLoadAnimations() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // Respect accessibility preference
    }
    // Anime.js: micro-interactions on page load
    if (typeof anime === "undefined") return;

    // Logo pulse effect
    const logo = document.querySelector(".logo-link");
    if (logo) {
      anime.set(logo, { scale: 1 });
      anime({
        targets: logo,
        scale: [1, 1.05, 1],
        duration: 1500,
        easing: "easeInOutQuad",
        delay: 300,
      });
    }

    // Stagger entrance of nav links
    anime({
      targets: ".nav-links li",
      opacity: [0, 1],
      translateY: [-10, 0],
      duration: 800,
      delay: anime.stagger(100),
      easing: "easeOutQuad",
    });
  }

  dispose() {
    // Kill all ScrollTrigger instances created by this system
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    }
    // Kill all GSAP animations on titles, grids
    gsap.killTweensOf(".hero-title, .section-title, .grid-2, .grid-3, .portfolio-grid, .addons-grid, .principles-grid, .services-grid, .process-track, .options-grid, .reveal");
  }
}

// =========================================
// 4. SCROLL SYSTEM & MAGNETIC BUTTONS
// =========================================
class ScrollAndMagneticSystem {
  constructor() {
    if (typeof gsap === "undefined") return;

    this.initMagneticButtons();
    this.initNavbarScrollState();
    this.initLenisScrolling();
  }

  initMagneticButtons() {
    // Premium magnetic button effect
    const magneticEls = document.querySelectorAll("[data-magnetic]");
    magneticEls.forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(el, {
          x: x * 0.3,
          y: y * 0.3,
          duration: 0.6,
          ease: "power2.out",
        });

        const inner = el.querySelector(".btn-inner");
        if (inner) {
          gsap.to(inner, {
            x: x * 0.15,
            y: y * 0.15,
            duration: 0.6,
            ease: "power2.out",
          });
        }
      });

      el.addEventListener("mouseleave", () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.8,
          ease: "elastic.out(1, 0.3)",
        });
        const inner = el.querySelector(".btn-inner");
        if (inner) {
          gsap.to(inner, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.3)",
          });
        }
      });
    });
  }

  initNavbarScrollState() {
    const navbar = document.getElementById("navbar");
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 50) {
          navbar.classList.add("nav--scrolled");
        } else {
          navbar.classList.remove("nav--scrolled");
        }
      },
      { passive: true }
    );
  }

  initLenisScrolling() {
    // Lenis smooth scrolling (if loaded)
    if (typeof Lenis !== "undefined") {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: "vertical",
        gestureDirection: "vertical",
        smooth: true,
        smoothTouch: false,
      });

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  dispose() {
    // Event listeners handled by garbage collection
  }
}

// =========================================
// 5. MODAL & LEAD FORM SYSTEM
// =========================================
class ModalFormSystem {
  constructor() {
    this.waNumber = "972547492977";
    this.leadModal = document.getElementById("leadModal");
    this.currentStep = 0;
    this.selectedService = "פרויקט חדש";

    if (!this.leadModal) return;

    this.init();
  }

  init() {
    this.setupModalTriggers();
    this.setupStepNavigation();
    this.setupServiceSelection();
  }

  setupModalTriggers() {
    const btnsOpen = document.querySelectorAll(".open-modal-btn, .float-wa");
    const closeBtn = document.getElementById("closeLeadModal");

    btnsOpen.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        this.openModal();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.closeModal());
    }

    // Close on backdrop click
    this.leadModal.addEventListener("click", (e) => {
      if (e.target === this.leadModal) {
        this.closeModal();
      }
    });
  }

  setupStepNavigation() {
    const step1 = document.getElementById("step1");
    const step2 = document.getElementById("step2");
    const step3 = document.getElementById("step3");
    const btnNext1 = document.getElementById("btnNext1");
    const btnNext2 = document.getElementById("btnNext2");
    const leadNameInput = document.getElementById("leadName");
    const progressBar = document.getElementById("progressBar");

    if (btnNext1) {
      btnNext1.addEventListener("click", () => {
        if (leadNameInput && leadNameInput.value.trim() !== "") {
          step1.classList.remove("active");
          step2.classList.add("active");
          progressBar.style.width = "66%";
        } else if (leadNameInput) {
          leadNameInput.style.borderColor = "#ff4757";
          setTimeout(() => {
            leadNameInput.style.borderColor = "";
          }, 2000);
        }
      });
    }

    if (btnNext2) {
      btnNext2.addEventListener("click", () => {
        this.submitForm(step2, step3, progressBar, leadNameInput);
      });
    }
  }

  setupServiceSelection() {
    document.querySelectorAll(".service-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        document
          .querySelectorAll(".service-option")
          .forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        this.selectedService = opt.dataset.value || "פרויקט חדש";

        const btnNext2 = document.getElementById("btnNext2");
        if (btnNext2) {
          btnNext2.removeAttribute("disabled");
        }
      });
    });
  }

  openModal() {
    const step1 = document.getElementById("step1");
    const step2 = document.getElementById("step2");
    const step3 = document.getElementById("step3");
    const progressBar = document.getElementById("progressBar");

    this.leadModal.classList.add("is-open");
    if (step1) step1.classList.add("active");
    if (step2) step2.classList.remove("active");
    if (step3) step3.classList.remove("active");
    if (progressBar) progressBar.style.width = "33%";
  }

  closeModal() {
    this.leadModal.classList.remove("is-open");
  }

  submitForm(step2, step3, progressBar, leadNameInput) {
    const clientName = leadNameInput?.value.trim() || "Guest";
    const bizName = document.getElementById("leadBusiness")?.value.trim() || "";

    let pageName = window.location.pathname.split("/").pop().split(".")[0];
    if (!pageName || pageName === "index") pageName = "בית";

    let message = `היי נתיב, קוראים לי ${clientName}.\n`;
    if (bizName) message += `מבית העסק: ${bizName}.\n`;
    message += `\nהגעתי מעמוד ה-${pageName} באתר שלך, ואני מתעניין ב${this.selectedService}. אשמח לשמוע פרטים.`;

    step2.classList.remove("active");
    step3.classList.add("active");
    progressBar.style.width = "100%";

    setTimeout(() => {
      window.open(
        `https://wa.me/${this.waNumber}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
      this.closeModal();
    }, 2000);
  }

  dispose() {
    // Event listeners cleaned up by garbage collection
  }
}

// =========================================
// 6. THEME SYSTEM
// =========================================
class ThemeSystem {
  constructor() {
    this.themeBtns = document.querySelectorAll(".theme-btn");
    this.defaultTheme = "theme-indigo";
    this.init();
  }

  init() {
    const savedTheme = localStorage.getItem("np-theme") || this.defaultTheme;
    this.applyTheme(savedTheme);

    this.themeBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const themeName = btn.dataset.theme;
        this.applyTheme(themeName);
      });
    });
  }

  applyTheme(themeName) {
    document.body.classList.remove("theme-indigo", "theme-jade", "theme-copper");
    document.body.classList.add(themeName);
    localStorage.setItem("np-theme", themeName);

    this.themeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === themeName);
    });

    // Emit event for scene.js to update colors
    document.dispatchEvent(
      new CustomEvent("np:themeChange", {
        detail: { theme: themeName },
      })
    );
  }

  dispose() {
    // Event listeners cleaned up
  }
}

// =========================================
// 7. SCENE PRELOADER & NAVIGATION
// =========================================
class ScenePreloaderSystem {
  constructor() {
    this.preloadQueue = {};
    this.currentPage =
      document.getElementById("main-content")?.dataset.page || "index";
    this.init();
  }

  init() {
    // Listen for page transitions
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (link && !link.hasAttribute("target")) {
        const href = link.getAttribute("href");
        if (href && href.endsWith(".html")) {
          const nextPage = href.replace(".html", "").replace("./", "");
          this.preloadScene(nextPage);
        }
      }
    });

    // Listen for theme changes to relay to scene
    document.addEventListener("np:themeChange", () => {
      if (window.NP && window.NP.scene && window.NP.scene.updateColors) {
        window.NP.scene.updateColors();
      }
    });

    // Emit page transition event for scene.js
    window.addEventListener("beforeunload", () => {
      document.dispatchEvent(new CustomEvent("np:pageTransition"));
    });
  }

  preloadScene(pageName) {
    if (this.preloadQueue[pageName]) {
      return; // Already preloaded
    }

    // Signal to scene.js to preload next page's scene
    document.dispatchEvent(
      new CustomEvent("np:preloadScene", {
        detail: { page: pageName },
      })
    );
  }

  dispose() {
    // Cleanup
  }
}

// =========================================
// 8. MOBILE MENU SYSTEM (Bonus)
// =========================================
class MobileMenuSystem {
  constructor() {
    this.burgerBtn = document.getElementById("burgerBtn");
    this.mobileMenu = document.getElementById("mobileMenu");
    this.mobileClose = document.getElementById("mobileClose");

    if (!this.burgerBtn || !this.mobileMenu) return;

    this.init();
  }

  init() {
    this.burgerBtn.addEventListener("click", () => {
      this.mobileMenu.classList.add("is-open");
    });

    this.mobileClose.addEventListener("click", () => {
      this.mobileMenu.classList.remove("is-open");
    });

    // Close menu on link click
    this.mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        this.mobileMenu.classList.remove("is-open");
      });
    });
  }

  dispose() {
    // Cleanup
  }
}

// =========================================
// INITIALIZATION & CLEANUP
// =========================================

let systemInstances = {
  cursor: null,
  tilt: null,
  animation: null,
  scroll: null,
  modal: null,
  theme: null,
  preloader: null,
  mobileMenu: null,
};

document.addEventListener("DOMContentLoaded", () => {
  // Initialize all systems in order
  systemInstances.cursor = new CursorSystem();
  systemInstances.tilt = new TiltAndSpotlightSystem();
  systemInstances.animation = new AnimationSystem();
  systemInstances.scroll = new ScrollAndMagneticSystem();
  systemInstances.modal = new ModalFormSystem();
  systemInstances.theme = new ThemeSystem();
  systemInstances.preloader = new ScenePreloaderSystem();
  systemInstances.mobileMenu = new MobileMenuSystem();

  console.log("✓ All UI systems initialized");

  // Cleanup on navigation/unload
  const cleanup = () => {
    if (systemInstances.cursor) systemInstances.cursor.dispose();
    if (systemInstances.tilt) systemInstances.tilt.dispose();
    if (systemInstances.animation) systemInstances.animation.dispose();
    if (systemInstances.scroll) systemInstances.scroll.dispose();
    if (systemInstances.modal) systemInstances.modal.dispose();
    if (systemInstances.theme) systemInstances.theme.dispose();
    if (systemInstances.preloader) systemInstances.preloader.dispose();
    if (systemInstances.mobileMenu) systemInstances.mobileMenu.dispose();
  };

  window.addEventListener("beforeunload", cleanup);
  document.addEventListener("np:pageTransition", cleanup);
});
