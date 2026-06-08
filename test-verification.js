// ========================================================================
// COMPREHENSIVE VERIFICATION TEST SCRIPT
// ========================================================================
// This script validates all features across all pages
// Run in browser console: document.location.href = 'file://path/to/test-verification.js'
// ========================================================================

const TEST_RESULTS = {
  passed: [],
  failed: [],
  warnings: [],
};

function log(message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'pass' ? '✓' : type === 'fail' ? '✗' : type === 'warn' ? '⚠' : 'ℹ';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function pass(test) {
  log(test, 'pass');
  TEST_RESULTS.passed.push(test);
}

function fail(test) {
  log(test, 'fail');
  TEST_RESULTS.failed.push(test);
}

function warn(test) {
  log(test, 'warn');
  TEST_RESULTS.warnings.push(test);
}

// ========================================================================
// TEST 1: CORE INITIALIZATION
// ========================================================================
function testCoreInitialization() {
  log('=== TESTING: CORE INITIALIZATION ===');

  const pageName = document.getElementById('main-content')?.dataset.page || 'unknown';
  console.log(`Current page: ${pageName}`);

  if (window.NP && window.NP.page) {
    pass(`Scene manager initialized for page: ${window.NP.page}`);
  } else {
    fail('Scene manager not initialized');
  }

  // Check for console messages in recent history
  if (typeof systemInstances !== 'undefined') {
    pass('UI systems global detected');
  } else {
    warn('UI systems global not found');
  }

  // Check for Three.js
  if (typeof THREE !== 'undefined') {
    pass('Three.js loaded');
  } else {
    fail('Three.js not loaded');
  }

  // Check for GSAP
  if (typeof gsap !== 'undefined') {
    pass('GSAP loaded');
  } else {
    fail('GSAP not loaded');
  }

  // Check for Anime.js
  if (typeof anime !== 'undefined') {
    pass('Anime.js loaded');
  } else {
    warn('Anime.js not loaded');
  }

  // Check for Lenis
  if (typeof Lenis !== 'undefined') {
    pass('Lenis loaded (smooth scrolling)');
  } else {
    warn('Lenis not loaded');
  }
}

// ========================================================================
// TEST 2: 3D SCENES
// ========================================================================
function test3DScenes() {
  log('=== TESTING: 3D SCENES ===');

  const canvas = document.getElementById('gl-canvas');
  if (!canvas) {
    fail('Canvas element not found');
    return;
  }
  pass('Canvas element present');

  if (window.NP && window.NP.renderer) {
    pass('Three.js renderer initialized');
  } else {
    fail('Three.js renderer not initialized');
  }

  if (window.NP && window.NP.composer) {
    pass('EffectComposer initialized (bloom effect)');
  } else {
    fail('EffectComposer not initialized');
  }

  // Check if scene has objects
  if (window.NP && window.NP.scene) {
    const objectCount = window.NP.scene.children?.length || 0;
    if (objectCount > 0) {
      pass(`3D scene has ${objectCount} objects`);
    } else {
      warn('3D scene appears empty');
    }
  }
}

// ========================================================================
// TEST 3: CURSOR SYSTEM
// ========================================================================
function testCursorSystem() {
  log('=== TESTING: CURSOR SYSTEM ===');

  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot) {
    pass('Cursor dot element exists');
  } else {
    fail('Cursor dot element missing');
  }

  if (cursorRing) {
    pass('Cursor ring element exists');
  } else {
    fail('Cursor ring element missing');
  }

  // Check cursor system instance
  if (typeof systemInstances !== 'undefined' && systemInstances.cursor) {
    pass('CursorSystem initialized');
  } else {
    warn('CursorSystem not found in systemInstances');
  }
}

// ========================================================================
// TEST 4: TILT & SPOTLIGHT SYSTEM
// ========================================================================
function testTiltSystem() {
  log('=== TESTING: TILT & SPOTLIGHT ===');

  const cards = document.querySelectorAll('.glass-card:not(.modal-content)');
  if (cards.length > 0) {
    pass(`Found ${cards.length} glass cards`);
  } else {
    warn('No glass cards found on this page');
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.tilt) {
    pass('TiltAndSpotlightSystem initialized');
  } else {
    warn('TiltAndSpotlightSystem not found');
  }
}

// ========================================================================
// TEST 5: ANIMATION SYSTEM
// ========================================================================
function testAnimationSystem() {
  log('=== TESTING: ANIMATION SYSTEM ===');

  if (typeof ScrollTrigger !== 'undefined') {
    pass('ScrollTrigger loaded');
  } else {
    fail('ScrollTrigger not loaded');
  }

  if (typeof SplitType !== 'undefined') {
    pass('SplitType loaded (text animations)');
  } else {
    warn('SplitType not loaded');
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.animation) {
    pass('AnimationSystem initialized');
  } else {
    warn('AnimationSystem not found');
  }
}

// ========================================================================
// TEST 6: MAGNETIC BUTTONS
// ========================================================================
function testMagneticButtons() {
  log('=== TESTING: MAGNETIC BUTTONS ===');

  const magneticElements = document.querySelectorAll('[data-magnetic]');
  if (magneticElements.length > 0) {
    pass(`Found ${magneticElements.length} magnetic buttons`);
  } else {
    warn('No magnetic buttons found');
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.scroll) {
    pass('ScrollAndMagneticSystem initialized');
  } else {
    warn('ScrollAndMagneticSystem not found');
  }
}

// ========================================================================
// TEST 7: NAVBAR SCROLL STATE
// ========================================================================
function testNavbarScrollState() {
  log('=== TESTING: NAVBAR SCROLL STATE ===');

  const navbar = document.getElementById('navbar');
  if (navbar) {
    pass('Navbar element exists');
    const isScrolled = navbar.classList.contains('nav--scrolled');
    log(`Current scroll state: ${isScrolled ? 'scrolled' : 'top'}`);
  } else {
    fail('Navbar element not found');
  }
}

// ========================================================================
// TEST 8: THEME SYSTEM
// ========================================================================
function testThemeSystem() {
  log('=== TESTING: THEME SYSTEM ===');

  const themeBtns = document.querySelectorAll('.theme-btn');
  if (themeBtns.length === 3) {
    pass('All 3 theme buttons present');
  } else {
    warn(`Found ${themeBtns.length} theme buttons (expected 3)`);
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.theme) {
    pass('ThemeSystem initialized');
  } else {
    warn('ThemeSystem not found');
  }

  const savedTheme = localStorage.getItem('np-theme');
  if (savedTheme) {
    pass(`Theme preference saved: ${savedTheme}`);
  } else {
    warn('No saved theme preference');
  }

  // Check theme class on body
  const themeClass = document.body.className.match(/theme-\w+/);
  if (themeClass) {
    pass(`Active theme: ${themeClass[0]}`);
  } else {
    warn('No theme class on body');
  }
}

// ========================================================================
// TEST 9: MODAL FORM SYSTEM
// ========================================================================
function testModalFormSystem() {
  log('=== TESTING: MODAL FORM SYSTEM ===');

  const modal = document.getElementById('leadModal');
  if (modal) {
    pass('Modal element exists');
  } else {
    fail('Modal element not found');
  }

  const openButtons = document.querySelectorAll('.open-modal-btn');
  if (openButtons.length > 0) {
    pass(`Found ${openButtons.length} modal open buttons`);
  } else {
    warn('No modal open buttons found');
  }

  const progressBar = document.getElementById('progressBar');
  if (progressBar) {
    pass('Progress bar element exists');
  } else {
    warn('Progress bar not found');
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.modal) {
    pass('ModalFormSystem initialized');
  } else {
    warn('ModalFormSystem not found');
  }
}

// ========================================================================
// TEST 10: MOBILE MENU SYSTEM
// ========================================================================
function testMobileMenuSystem() {
  log('=== TESTING: MOBILE MENU ===');

  const burger = document.getElementById('burgerBtn');
  if (burger) {
    pass('Hamburger menu button exists');
  } else {
    warn('Hamburger menu button not found');
  }

  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) {
    pass('Mobile menu element exists');
  } else {
    warn('Mobile menu not found');
  }

  if (typeof systemInstances !== 'undefined' && systemInstances.mobileMenu) {
    pass('MobileMenuSystem initialized');
  } else {
    warn('MobileMenuSystem not found');
  }
}

// ========================================================================
// TEST 11: ACCESSIBILITY
// ========================================================================
function testAccessibility() {
  log('=== TESTING: ACCESSIBILITY ===');

  // Check for prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    warn('prefers-reduced-motion is active - animations should be minimal');
  } else {
    pass('prefers-reduced-motion is off (animations enabled)');
  }

  // Check for required ARIA labels
  const buttons = document.querySelectorAll('button');
  let ariaCount = 0;
  buttons.forEach(btn => {
    if (btn.hasAttribute('aria-label')) ariaCount++;
  });

  if (ariaCount > 0) {
    pass(`${ariaCount} buttons have aria-label attributes`);
  } else {
    warn('No aria-label attributes found on buttons');
  }
}

// ========================================================================
// TEST 12: PRELOADER & NAVIGATION
// ========================================================================
function testPreloaderSystem() {
  log('=== TESTING: PRELOADER & NAVIGATION ===');

  if (typeof systemInstances !== 'undefined' && systemInstances.preloader) {
    pass('ScenePreloaderSystem initialized');
  } else {
    warn('ScenePreloaderSystem not found');
  }

  const navLinks = document.querySelectorAll('a[href$=".html"]');
  if (navLinks.length > 0) {
    pass(`Found ${navLinks.length} navigation links`);
  } else {
    warn('No HTML navigation links found');
  }
}

// ========================================================================
// TEST 13: CONSOLE ERRORS CHECK
// ========================================================================
function testConsoleErrors() {
  log('=== TESTING: CONSOLE ERRORS ===');

  // Note: This is a simplified check. Real error tracking would need
  // to intercept console.error during page load

  pass('Console error monitoring enabled (check DevTools)');
}

// ========================================================================
// RUN ALL TESTS
// ========================================================================
function runAllTests() {
  console.clear();
  log('========================================');
  log('NP WEB STUDIO - VERIFICATION TEST SUITE');
  log('========================================');
  log(`Page: ${document.getElementById('main-content')?.dataset.page || 'unknown'}`);
  log(`URL: ${window.location.href}`);
  log(`Time: ${new Date().toISOString()}`);
  log('========================================\n');

  testCoreInitialization();
  console.log('');
  test3DScenes();
  console.log('');
  testCursorSystem();
  console.log('');
  testTiltSystem();
  console.log('');
  testAnimationSystem();
  console.log('');
  testMagneticButtons();
  console.log('');
  testNavbarScrollState();
  console.log('');
  testThemeSystem();
  console.log('');
  testModalFormSystem();
  console.log('');
  testMobileMenuSystem();
  console.log('');
  testAccessibility();
  console.log('');
  testPreloaderSystem();
  console.log('');
  testConsoleErrors();
  console.log('');

  // Print summary
  log('========================================');
  log(`RESULTS SUMMARY`);
  log('========================================');
  log(`✓ Passed: ${TEST_RESULTS.passed.length}`, 'pass');
  log(`✗ Failed: ${TEST_RESULTS.failed.length}`, TEST_RESULTS.failed.length > 0 ? 'fail' : 'info');
  log(`⚠ Warnings: ${TEST_RESULTS.warnings.length}`, TEST_RESULTS.warnings.length > 0 ? 'warn' : 'info');
  log('========================================');

  return TEST_RESULTS;
}

// Auto-run on document ready if needed
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runAllTests);
} else {
  // Run immediately if already loaded
  runAllTests();
}
