// ============================================================================
// NP Web Studio — Custom Cursor & Glass Card Tilt
// Handles custom cursor tracking, glass card 3D tilt, mouse state writes
// ============================================================================

const IS_TOUCH = window.matchMedia('(pointer: coarse)').matches;

if (!IS_TOUCH) {
  // =========================================================================
  // Custom Cursor Tracking
  // =========================================================================

  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing) {
    document.addEventListener('mousemove', (e) => {
      // Position custom cursor dot
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';

      // Position and update ring with lerp effect
      cursorRing.style.left = e.clientX + 'px';
      cursorRing.style.top = e.clientY + 'px';

      // Write normalized mouse coords to shared state for Three.js
      // Range: -1 to +1 from center of screen
      window.NP.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      window.NP.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Hover states on interactive elements
    const hoverElements = document.querySelectorAll(
      'a, button, .glass-card, .service-option, .theme-btn'
    );
    hoverElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
      });
    });
  }

  // =========================================================================
  // Glass Card 3D Tilt Effect & Spotlight
  // =========================================================================

  const glassCards = document.querySelectorAll('.glass-card:not(.modal-content)');

  glassCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Update spotlight position (CSS custom property for radial gradient)
      const xPercent = (x / rect.width) * 100;
      const yPercent = (y / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${xPercent}%`);
      card.style.setProperty('--mouse-y', `${yPercent}%`);

      // Calculate tilt rotation based on mouse position
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      // Apply transform immediately (no transition during mouse move)
      card.style.transition = 'none';
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      // Smooth return to neutral position
      card.style.transition = 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
      card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
    });
  });
}
