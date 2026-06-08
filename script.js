// =========================================
// SCRIPT.JS - NP Web Studio (Consolidated)
// =========================================
// Modular architecture with 7 systems communicating via custom events
// Systems: Cursor, 3D Tilt, Animations, Scroll, Modal, Theme, Preloader
// =========================================

// =========================================
// 1. CURSOR SYSTEM
// =========================================
class CursorSystem {
  constructor() {
    this.cursorDot = document.getElementById("cursor-dot");
    this.cursorRing = document.getElementById("cursor-ring");
    this.isSupported = window.matchMedia("(pointer: fine)").matches;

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
    // Track mouse position
    window.addEventListener("mousemove", (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      gsap.set(this.cursorDot, { x: this.mouseX, y: this.mouseY });
    });

    // Animate ring with lag via GSAP ticker
    gsap.ticker.add(() => {
      this.ringX += (this.mouseX - this.ringX) * 0.15;
      this.ringY += (this.mouseY - this.ringY) * 0.15;
      gsap.set(this.cursorRing, { x: this.ringX, y: this.ringY });
    });

    // Scale cursor on hover of interactive elements
    document
      .querySelectorAll("a, button, .glass-card, .theme-btn, .service-option")
      .forEach((el) => {
        el.addEventListener("mouseenter", () => {
          document.body.classList.add("cursor-hover");
        });
        el.addEventListener("mouseleave", () => {
          document.body.classList.remove("cursor-hover");
        });
      });
  }

  dispose() {
    gsap.ticker.remove((time) => {
      // Cursor animation removal handled by GSAP internally
    });
  }
}

// =========================================
// 2. 3D TILT & SPOTLIGHT SYSTEM
// =========================================
class TiltAndSpotlightSystem {
  constructor() {
    this.cards = document.querySelectorAll(".glass-card:not(.modal-content)");
    this.isSupported = window.matchMedia("(hover: hover)").matches;
    if (typeof gsap === "undefined") return;

    this.init();
  }

  init() {
    this.cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => this.onCardHover(card, e));
      card.addEventListener("mouseleave", (e) => this.onCardLeave(card));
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
      card.removeEventListener("mousemove", (e) => this.onCardHover(card, e));
      card.removeEventListener("mouseleave", (e) => this.onCardLeave(card));
    });
  }
}

// =========================================
// 3. ANIMATION SYSTEM (GSAP + Anime.js)
// =========================================
class AnimationSystem {
  constructor() {
    if (
      typeof gsap === "undefined" ||
      typeof ScrollTrigger === "undefined"
    ) {
      return;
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
    // ScrollTrigger instances are cleaned up by GSAP internally
  }
}

// =========================================
// ADDITIONAL SYSTEMS (from existing code)
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  // Initialize core systems
  const cursorSystem = new CursorSystem();
  const tiltSystem = new TiltAndSpotlightSystem();
  const animationSystem = new AnimationSystem();

  // 4. Navbar Scrolled State & Mobile Menu
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) navbar.classList.add("nav--scrolled");
    else navbar.classList.remove("nav--scrolled");
  });

  const burgerBtn = document.getElementById("burgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileClose = document.getElementById("mobileClose");
  if (burgerBtn && mobileMenu && mobileClose) {
    burgerBtn.addEventListener("click", () =>
      mobileMenu.classList.add("is-open"),
    );
    mobileClose.addEventListener("click", () =>
      mobileMenu.classList.remove("is-open"),
    );
  }

  // 5. Premium Magnetic Buttons
  if (typeof gsap !== "undefined") {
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
        if (inner)
          gsap.to(inner, {
            x: x * 0.15,
            y: y * 0.15,
            duration: 0.6,
            ease: "power2.out",
          });
      });

      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.3)" });
        const inner = el.querySelector(".btn-inner");
        if (inner)
          gsap.to(inner, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.3)",
          });
      });
    });
  }

  // 6. THEME SWITCHER
  const themeBtns = document.querySelectorAll(".theme-btn");
  function applyTheme(themeName) {
    document.body.classList.remove(
      "theme-indigo",
      "theme-jade",
      "theme-copper",
    );
    document.body.classList.add(themeName);
    localStorage.setItem("np-theme", themeName);
    themeBtns.forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.theme === themeName),
    );
  }

  const savedTheme = localStorage.getItem("np-theme") || "theme-indigo";
  applyTheme(savedTheme);
  themeBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      applyTheme(btn.dataset.theme);
    });
  });

  // ==========================================
  // 7. Multi-Step Lead Form (WhatsApp)
  // ==========================================
  const waNumber = "972547492977";
  const leadModal = document.getElementById("leadModal");
  if (leadModal) {
    const btnsOpen = document.querySelectorAll(".open-modal-btn, .float-wa");
    const step1 = document.getElementById("step1");
    const step2 = document.getElementById("step2");
    const step3 = document.getElementById("step3");
    const progressBar = document.getElementById("progressBar");
    const leadNameInput = document.getElementById("leadName");

    btnsOpen.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        leadModal.classList.add("is-open");
        step1.classList.add("active");
        step2.classList.remove("active");
        step3.classList.remove("active");
        progressBar.style.width = "33%";
      });
    });

    document
      .getElementById("closeLeadModal")
      .addEventListener("click", () => leadModal.classList.remove("is-open"));

    document.getElementById("btnNext1").addEventListener("click", () => {
      if (leadNameInput.value.trim() !== "") {
        step1.classList.remove("active");
        step2.classList.add("active");
        progressBar.style.width = "66%";
      } else {
        leadNameInput.style.borderColor = "#ff4757";
      }
    });

    let selectedService = "פרויקט חדש";
    document.querySelectorAll(".service-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        document
          .querySelectorAll(".service-option")
          .forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        selectedService = opt.dataset.value;
        document.getElementById("btnNext2").removeAttribute("disabled");
      });
    });

    document.getElementById("btnNext2").addEventListener("click", () => {
      step2.classList.remove("active");
      step3.classList.add("active");
      progressBar.style.width = "100%";

      const clientName = leadNameInput.value.trim();
      const bizName = document.getElementById("leadBusiness").value.trim();

      let pageName = window.location.pathname.split("/").pop().split(".")[0];
      if (!pageName || pageName === "index") pageName = "בית";

      let message = `היי נתיב, קוראים לי ${clientName}.\n`;
      if (bizName) message += `מבית העסק: ${bizName}.\n`;
      message += `\nהגעתי מעמוד ה-${pageName} באתר שלך, ואני מתעניין ב${selectedService}. אשמח לשמוע פרטים.`;

      setTimeout(() => {
        window.open(
          `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,
          "_blank",
        );
        leadModal.classList.remove("is-open");
      }, 2000);
    });
  }
});
