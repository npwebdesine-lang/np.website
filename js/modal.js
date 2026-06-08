// ============================================================================
// NP Web Studio — Lead Modal (3-step WhatsApp Form)
// Migrated from script.js section 8
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  const waNumber = '972547492977';

  const leadModal = document.getElementById('leadModal');
  const closeLeadModal = document.getElementById('closeLeadModal');
  const btnNext1 = document.getElementById('btnNext1');
  const btnPrev1 = document.getElementById('btnPrev1');
  const btnNext2 = document.getElementById('btnNext2');

  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const step3 = document.getElementById('step3');
  const progressBar = document.getElementById('progressBar');

  const leadNameInput = document.getElementById('leadName');
  const leadBusinessInput = document.getElementById('leadBusiness');
  const nameError = document.getElementById('nameError');
  const serviceOptions = document.querySelectorAll('.service-option');

  let selectedService = '';

  // Detect current page for message context
  function getCurrentPageName() {
    const path = window.location.pathname;
    const page = path.split('/').pop().toLowerCase();
    if (page.includes('info')) return 'בעמוד המידע';
    if (page.includes('prise') || page.includes('pricing')) return 'בעמוד המחירון';
    if (page.includes('works')) return 'בתיק העבודות';
    if (page.includes('about')) return 'בעמוד תהליך העבודה';
    if (page.includes('addons')) return 'בעמוד התוספים';
    return 'בעמוד הבית';
  }

  if (leadModal) {
    // Open modal on button clicks
    document.querySelectorAll('.open-modal-btn, .float-wa').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        leadModal.classList.add('is-open');
        step1.classList.add('active');
        step2.classList.remove('active');
        step3.classList.remove('active');
        progressBar.style.width = '33%';
        leadNameInput.value = '';
        leadBusinessInput.value = '';
        nameError.style.display = 'none';
        serviceOptions.forEach((opt) => opt.classList.remove('selected'));
        btnNext2.setAttribute('disabled', 'true');
      });
    });

    // Close modal
    closeLeadModal.addEventListener('click', () => {
      leadModal.classList.remove('is-open');
    });

    // Close on overlay click
    window.addEventListener('click', (e) => {
      if (e.target === leadModal) {
        leadModal.classList.remove('is-open');
      }
    });

    // Step 1 → Step 2
    btnNext1.addEventListener('click', () => {
      if (leadNameInput.value.trim() === '') {
        nameError.style.display = 'block';
        leadNameInput.style.borderColor = '#ff4757';
      } else {
        nameError.style.display = 'none';
        leadNameInput.style.borderColor = 'rgba(255,255,255,0.1)';
        step1.classList.remove('active');
        step2.classList.add('active');
        progressBar.style.width = '66%';
      }
    });

    // Step 2 → Step 1 (back)
    btnPrev1.addEventListener('click', () => {
      step2.classList.remove('active');
      step1.classList.add('active');
      progressBar.style.width = '33%';
    });

    // Service selection
    serviceOptions.forEach((option) => {
      option.addEventListener('click', () => {
        serviceOptions.forEach((opt) => opt.classList.remove('selected'));
        option.classList.add('selected');
        selectedService = option.getAttribute('data-value');
        btnNext2.removeAttribute('disabled');
      });
    });

    // Step 2 → Step 3 (open WhatsApp)
    btnNext2.addEventListener('click', () => {
      step2.classList.remove('active');
      step3.classList.add('active');
      progressBar.style.width = '100%';

      const clientName = leadNameInput.value.trim();
      const bizName = leadBusinessInput.value.trim();
      const pageName = getCurrentPageName();

      let message = `היי נתיב, קוראים לי ${clientName}.\n`;
      if (bizName) message += `מבית העסק: ${bizName}.\n`;
      message += `\nהגעתי מ${pageName} באתר שלך, ואני מתעניין ב${selectedService}. אשמח לשמוע פרטים.`;

      const finalUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

      setTimeout(() => {
        window.open(finalUrl, '_blank');
        leadModal.classList.remove('is-open');
      }, 3000);
    });
  }
});
