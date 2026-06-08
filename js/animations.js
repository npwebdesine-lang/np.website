// ============================================================================
// NP Web Studio — GSAP Animations & Scroll Triggers
// ScrollTrigger timelines, scroll reveals, theme switcher, mobile menu
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. Footer Year
  // =========================================================================

  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // =========================================================================
  // 2. Mobile Menu
  // =========================================================================

  const burgerBtn = document.querySelector('.burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileCloseBtn = document.getElementById('mobileClose');

  if (burgerBtn && mobileMenu && mobileCloseBtn) {
    burgerBtn.addEventListener('click', () => {
      mobileMenu.classList.add('is-open');
    });

    mobileCloseBtn.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
    });
  }

  // =========================================================================
  // 3. Theme Switcher (with event dispatch to Three.js layer)
  // =========================================================================

  const themeBtns = document.querySelectorAll('.theme-btn');

  function applyTheme(themeName) {
    document.body.classList.remove('theme-indigo', 'theme-jade', 'theme-copper');
    document.body.classList.add(themeName);
    localStorage.setItem('np-theme', themeName);

    // Update button UI
    themeBtns.forEach((btn) => {
      btn.classList.toggle(
        'active',
        btn.getAttribute('data-theme') === themeName
      );
    });

    // Notify Three.js layer to update material colors
    document.dispatchEvent(new CustomEvent('np:themeChange'));
  }

  // Load saved theme or default to indigo
  const savedTheme = localStorage.getItem('np-theme') || 'theme-indigo';
  applyTheme(savedTheme);

  // Listen for theme button clicks
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const selectedTheme = btn.getAttribute('data-theme');
      applyTheme(selectedTheme);
    });
  });

  // =========================================================================
  // 4. GSAP ScrollTrigger Setup
  // =========================================================================

  function initScrollAnimations(sceneEffect) {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    const gt = sceneEffect.gsapTarget;
    const page = window.NP.page;

    // =====================================================================
    // Scroll Response: index + works (Pronounced)
    // =====================================================================

    if (page === 'index' || page === 'works') {
      // Camera drifts back (cameraZ: 5 → 9)
      // Rotation speed increases then eases (rotationBoost: 0 → 2.5 → 0.5)
      gsap.timeline({
        scrollTrigger: {
          trigger: '#main-content',
          start: 'top top',
          end: '+=200%',
          scrub: 1.5,
        },
      })
        .to(gt, { cameraZ: 9, duration: 1 }, 0)
        .to(gt, { rotationBoost: 2.5, duration: 0.6 }, 0)
        .to(gt, { rotationBoost: 0.5, duration: 0.4 }, 0.6);
    }

    // =====================================================================
    // Scroll Response: prise + info (Fade-out)
    // =====================================================================

    if (page === 'prise' || page === 'info') {
      // Opacity and scale fade as user scrolls past hero
      gsap.to(gt, {
        opacity: 0,
        scale: 0.85,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: '+=80%',
          scrub: true,
        },
      });
    }

    // =====================================================================
    // Scroll Reveal for .reveal Elements
    // =====================================================================

    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }

  // Expose initScrollAnimations globally so scene.js can call it
  window.initScrollAnimations = initScrollAnimations;
});
