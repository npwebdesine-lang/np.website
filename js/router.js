// ============================================================================
// NP Web Studio — Page Transitions Router
// Handles page transition overlay animation on internal link clicks
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  const transitionEl = document.querySelector('.page-transition');

  if (transitionEl) {
    // Show page on load (remove black overlay after 100ms)
    setTimeout(() => transitionEl.classList.add('loaded'), 100);

    // Handle internal link clicks
    document.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', function (e) {
        const target = this.getAttribute('href');

        // Skip: external links, anchors, modal triggers
        if (
          target.startsWith('#') ||
          target.startsWith('http') ||
          this.classList.contains('open-modal-btn')
        ) {
          return;
        }

        // Trigger transition before navigation
        e.preventDefault();
        transitionEl.classList.remove('loaded');
        setTimeout(() => {
          window.location.href = target;
        }, 400);
      });
    });
  }
});
