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
// INITIALIZATION & CLEANUP
// =========================================

let systemInstances = {
  cursor: null,
  tilt: null,
  animation: null,
};

document.addEventListener("DOMContentLoaded", () => {
  // Initialize all systems in order
  systemInstances.cursor = new CursorSystem();
  systemInstances.tilt = new TiltAndSpotlightSystem();
  systemInstances.animation = new AnimationSystem();

  console.log("✓ All UI systems initialized");

  // Cleanup on navigation/unload
  const cleanup = () => {
    if (systemInstances.cursor) systemInstances.cursor.dispose();
    if (systemInstances.tilt) systemInstances.tilt.dispose();
    if (systemInstances.animation) systemInstances.animation.dispose();
  };

  window.addEventListener("beforeunload", cleanup);
  document.addEventListener("np:pageTransition", cleanup);
});
