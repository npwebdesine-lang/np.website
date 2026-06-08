// ========================================================================
// COMPREHENSIVE PLAYWRIGHT TEST SUITE
// ========================================================================
// Run with: npx playwright install && node test-suite.js
// ========================================================================

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:8888';
const PAGES = ['index', 'works', 'about', 'prise', 'info', 'addons'];

const results = {
  passed: [],
  failed: [],
  warnings: [],
  details: {},
};

async function log(message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'pass' ? '✓' : type === 'fail' ? '✗' : type === 'warn' ? '⚠' : 'ℹ';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

async function pass(test) {
  await log(test, 'pass');
  results.passed.push(test);
}

async function fail(test) {
  await log(test, 'fail');
  results.failed.push(test);
}

async function warn(test) {
  await log(test, 'warn');
  results.warnings.push(test);
}

// ========================================================================
// TEST: CORE INITIALIZATION
// ========================================================================
async function testInitialization(page, pageName) {
  await log(`\n=== [${pageName}] CORE INITIALIZATION ===`);

  try {
    // Check for console messages
    const consoleMessages = await page.evaluate(() => {
      return window.__consoleLogs || [];
    });

    // Check for scene manager
    const sceneManager = await page.evaluate(() => {
      return {
        hasNP: typeof window.NP !== 'undefined',
        hasPage: window.NP?.page !== undefined,
        hasRenderer: window.NP?.renderer !== undefined,
        hasUI: typeof systemInstances !== 'undefined',
      };
    });

    if (sceneManager.hasNP) {
      await pass(`${pageName}: Scene manager initialized`);
    } else {
      await fail(`${pageName}: Scene manager NOT initialized`);
    }

    if (sceneManager.hasRenderer) {
      await pass(`${pageName}: Three.js renderer initialized`);
    } else {
      await fail(`${pageName}: Three.js renderer NOT initialized`);
    }

    if (sceneManager.hasUI) {
      await pass(`${pageName}: UI systems initialized`);
    } else {
      await warn(`${pageName}: UI systems NOT found`);
    }
  } catch (e) {
    await fail(`${pageName}: Initialization test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: 3D SCENES RENDERING
// ========================================================================
async function test3DScenes(page, pageName) {
  await log(`\n=== [${pageName}] 3D SCENES ===`);

  try {
    const canvasInfo = await page.evaluate(() => {
      const canvas = document.getElementById('gl-canvas');
      return {
        exists: !!canvas,
        visible: canvas ? canvas.offsetHeight > 0 : false,
        hasContext: canvas ? canvas.getContext('webgl2') || canvas.getContext('webgl') : false,
      };
    });

    if (canvasInfo.exists) {
      await pass(`${pageName}: Canvas element present`);
    } else {
      await fail(`${pageName}: Canvas element missing`);
    }

    if (canvasInfo.hasContext) {
      await pass(`${pageName}: WebGL context initialized`);
    } else {
      await fail(`${pageName}: WebGL context NOT initialized`);
    }

    // Check for 3D objects in scene
    const sceneObjects = await page.evaluate(() => {
      return {
        hasScene: window.NP?.scene !== undefined,
        objectCount: window.NP?.scene?.children?.length || 0,
        hasComposer: window.NP?.composer !== undefined,
      };
    });

    if (sceneObjects.hasComposer) {
      await pass(`${pageName}: EffectComposer initialized (bloom)`);
    } else {
      await warn(`${pageName}: EffectComposer not initialized`);
    }

    if (sceneObjects.objectCount > 0) {
      await pass(`${pageName}: 3D scene has ${sceneObjects.objectCount} objects`);
    } else {
      await warn(`${pageName}: 3D scene appears empty`);
    }
  } catch (e) {
    await fail(`${pageName}: 3D scene test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: CURSOR SYSTEM
// ========================================================================
async function testCursorSystem(page, pageName) {
  await log(`\n=== [${pageName}] CURSOR SYSTEM ===`);

  try {
    const cursorElements = await page.evaluate(() => {
      const dot = document.getElementById('cursor-dot');
      const ring = document.getElementById('cursor-ring');
      return {
        hasDot: !!dot,
        hasRing: !!ring,
        cursorSystemActive: typeof systemInstances !== 'undefined' && systemInstances.cursor !== null,
      };
    });

    if (cursorElements.hasDot) {
      await pass(`${pageName}: Cursor dot element present`);
    } else {
      await fail(`${pageName}: Cursor dot missing`);
    }

    if (cursorElements.hasRing) {
      await pass(`${pageName}: Cursor ring element present`);
    } else {
      await fail(`${pageName}: Cursor ring missing`);
    }

    if (cursorElements.cursorSystemActive) {
      await pass(`${pageName}: CursorSystem initialized and active`);
    } else {
      await warn(`${pageName}: CursorSystem not active`);
    }

    // Test cursor movement
    await page.mouse.move(100, 100);
    await page.waitForTimeout(100);

    const cursorAfterMove = await page.evaluate(() => {
      const dot = document.getElementById('cursor-dot');
      return {
        dotStyle: dot?.style.transform || 'none',
      };
    });

    if (cursorAfterMove.dotStyle !== 'none') {
      await pass(`${pageName}: Cursor responds to movement`);
    } else {
      await warn(`${pageName}: Cursor movement not detected`);
    }
  } catch (e) {
    await fail(`${pageName}: Cursor test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: THEME SYSTEM
// ========================================================================
async function testThemeSystem(page, pageName) {
  await log(`\n=== [${pageName}] THEME SYSTEM ===`);

  try {
    const themeInfo = await page.evaluate(() => {
      const themeBtns = document.querySelectorAll('.theme-btn');
      const savedTheme = localStorage.getItem('np-theme');
      const activeTheme = document.body.className.match(/theme-\w+/)?.[0] || 'none';
      return {
        buttonCount: themeBtns.length,
        savedTheme: savedTheme,
        activeTheme: activeTheme,
        themeSystemActive: typeof systemInstances !== 'undefined' && systemInstances.theme !== null,
      };
    });

    if (themeInfo.buttonCount === 3) {
      await pass(`${pageName}: All 3 theme buttons present`);
    } else {
      await warn(`${pageName}: Expected 3 theme buttons, found ${themeInfo.buttonCount}`);
    }

    if (themeInfo.activeTheme !== 'none') {
      await pass(`${pageName}: Active theme: ${themeInfo.activeTheme}`);
    } else {
      await warn(`${pageName}: No active theme detected`);
    }

    if (themeInfo.themeSystemActive) {
      await pass(`${pageName}: ThemeSystem initialized`);
    } else {
      await warn(`${pageName}: ThemeSystem not active`);
    }

    // Test theme switching
    const themeButtons = await page.locator('.theme-btn');
    const jadeButton = await themeButtons.filter({ has: page.locator('[data-theme="theme-jade"]') }).first();

    if (await jadeButton.isVisible()) {
      await jadeButton.click();
      await page.waitForTimeout(300);

      const newTheme = await page.evaluate(() => {
        return {
          activeTheme: document.body.className.match(/theme-\w+/)?.[0] || 'none',
          savedTheme: localStorage.getItem('np-theme'),
        };
      });

      if (newTheme.activeTheme === 'theme-jade') {
        await pass(`${pageName}: Theme switching works (Jade Dynasty)`);
      } else {
        await fail(`${pageName}: Theme not changed to Jade Dynasty`);
      }
    }
  } catch (e) {
    await fail(`${pageName}: Theme test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: MODAL FORM
// ========================================================================
async function testModalForm(page, pageName) {
  await log(`\n=== [${pageName}] MODAL FORM ===`);

  try {
    const modalInfo = await page.evaluate(() => {
      const modal = document.getElementById('leadModal');
      const openBtns = document.querySelectorAll('.open-modal-btn');
      return {
        exists: !!modal,
        openButtonCount: openBtns.length,
        isHidden: modal ? !modal.classList.contains('is-open') : true,
        modalSystemActive: typeof systemInstances !== 'undefined' && systemInstances.modal !== null,
      };
    });

    if (modalInfo.exists) {
      await pass(`${pageName}: Modal element present`);
    } else {
      await fail(`${pageName}: Modal element missing`);
    }

    if (modalInfo.openButtonCount > 0) {
      await pass(`${pageName}: Found ${modalInfo.openButtonCount} modal trigger buttons`);
    } else {
      await warn(`${pageName}: No modal trigger buttons found`);
    }

    if (modalInfo.modalSystemActive) {
      await pass(`${pageName}: ModalFormSystem initialized`);
    } else {
      await warn(`${pageName}: ModalFormSystem not active`);
    }

    // Test opening modal
    const openBtn = await page.locator('.open-modal-btn').first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      const modalOpen = await page.evaluate(() => {
        const modal = document.getElementById('leadModal');
        const step1 = document.getElementById('step1');
        return {
          isOpen: modal?.classList.contains('is-open'),
          hasStep1: step1?.classList.contains('active'),
        };
      });

      if (modalOpen.isOpen) {
        await pass(`${pageName}: Modal opens correctly`);
      } else {
        await fail(`${pageName}: Modal did not open`);
      }

      if (modalOpen.hasStep1) {
        await pass(`${pageName}: Modal shows step 1 (name input)`);
      } else {
        await fail(`${pageName}: Modal step 1 not displayed`);
      }

      // Close modal
      const closeBtn = await page.locator('#closeLeadModal');
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
        await page.waitForTimeout(200);

        const isClosed = await page.evaluate(() => {
          const modal = document.getElementById('leadModal');
          return !modal?.classList.contains('is-open');
        });

        if (isClosed) {
          await pass(`${pageName}: Modal closes correctly`);
        } else {
          await warn(`${pageName}: Modal did not close`);
        }
      }
    }
  } catch (e) {
    await fail(`${pageName}: Modal test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: MOBILE MENU
// ========================================================================
async function testMobileMenu(page, pageName) {
  await log(`\n=== [${pageName}] MOBILE MENU ===`);

  try {
    const mobileMenuInfo = await page.evaluate(() => {
      const burger = document.getElementById('burgerBtn');
      const menu = document.getElementById('mobileMenu');
      const close = document.getElementById('mobileClose');
      return {
        hasBurger: !!burger,
        hasMenu: !!menu,
        hasClose: !!close,
        menuSystemActive: typeof systemInstances !== 'undefined' && systemInstances.mobileMenu !== null,
      };
    });

    if (mobileMenuInfo.hasBurger) {
      await pass(`${pageName}: Hamburger menu button present`);
    } else {
      await warn(`${pageName}: Hamburger button missing`);
    }

    if (mobileMenuInfo.hasMenu) {
      await pass(`${pageName}: Mobile menu element present`);
    } else {
      await warn(`${pageName}: Mobile menu missing`);
    }

    if (mobileMenuInfo.menuSystemActive) {
      await pass(`${pageName}: MobileMenuSystem initialized`);
    } else {
      await warn(`${pageName}: MobileMenuSystem not active`);
    }
  } catch (e) {
    await fail(`${pageName}: Mobile menu test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: NAVIGATION & LINKS
// ========================================================================
async function testNavigation(page, pageName) {
  await log(`\n=== [${pageName}] NAVIGATION ===`);

  try {
    const navInfo = await page.evaluate(() => {
      const navLinks = document.querySelectorAll('a[href$=".html"]');
      const validLinks = Array.from(navLinks).filter(link => {
        const href = link.getAttribute('href');
        return href && !link.hasAttribute('target');
      });
      return {
        totalLinks: navLinks.length,
        validLinks: validLinks.length,
      };
    });

    if (navInfo.validLinks > 0) {
      await pass(`${pageName}: Found ${navInfo.validLinks} valid navigation links`);
    } else {
      await warn(`${pageName}: No valid navigation links found`);
    }
  } catch (e) {
    await fail(`${pageName}: Navigation test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: SCROLL RESPONSIVENESS
// ========================================================================
async function testScrollResponse(page, pageName) {
  await log(`\n=== [${pageName}] SCROLL RESPONSIVENESS ===`);

  try {
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(300);

    const scrollInfo = await page.evaluate(() => {
      const navbar = document.getElementById('navbar');
      const scrolled = window.scrollY > 0;
      const navScrollClass = navbar?.classList.contains('nav--scrolled') || false;
      return {
        pageScrolled: scrolled,
        navbarResponsive: navScrollClass,
      };
    });

    if (scrollInfo.pageScrolled) {
      await pass(`${pageName}: Page scrolls correctly`);
    } else {
      await fail(`${pageName}: Page did not scroll`);
    }

    if (scrollInfo.navbarResponsive) {
      await pass(`${pageName}: Navbar responds to scroll (nav--scrolled class)`);
    } else {
      await warn(`${pageName}: Navbar scroll state class not detected`);
    }

    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0));
  } catch (e) {
    await fail(`${pageName}: Scroll test error: ${e.message}`);
  }
}

// ========================================================================
// TEST: ANIMATIONS LOADED
// ========================================================================
async function testAnimationLibraries(page, pageName) {
  await log(`\n=== [${pageName}] ANIMATION LIBRARIES ===`);

  try {
    const libs = await page.evaluate(() => {
      return {
        gsap: typeof gsap !== 'undefined',
        scrollTrigger: typeof ScrollTrigger !== 'undefined',
        anime: typeof anime !== 'undefined',
        splitType: typeof SplitType !== 'undefined',
        lenis: typeof Lenis !== 'undefined',
      };
    });

    if (libs.gsap) {
      await pass(`${pageName}: GSAP loaded`);
    } else {
      await fail(`${pageName}: GSAP NOT loaded`);
    }

    if (libs.scrollTrigger) {
      await pass(`${pageName}: ScrollTrigger loaded`);
    } else {
      await fail(`${pageName}: ScrollTrigger NOT loaded`);
    }

    if (libs.anime) {
      await pass(`${pageName}: Anime.js loaded`);
    } else {
      await warn(`${pageName}: Anime.js not loaded`);
    }

    if (libs.splitType) {
      await pass(`${pageName}: SplitType loaded`);
    } else {
      await warn(`${pageName}: SplitType not loaded`);
    }

    if (libs.lenis) {
      await pass(`${pageName}: Lenis loaded (smooth scroll)`);
    } else {
      await warn(`${pageName}: Lenis not loaded`);
    }
  } catch (e) {
    await fail(`${pageName}: Animation library test error: ${e.message}`);
  }
}

// ========================================================================
// MAIN TEST RUNNER
// ========================================================================
async function runTests() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.createContext();
  const page = await context.newPage();

  console.log('\n================================================================================');
  console.log('   NP WEB STUDIO - COMPREHENSIVE VERIFICATION TEST SUITE');
  console.log('================================================================================\n');

  for (const pageName of PAGES) {
    const url = `${BASE_URL}/${pageName}.html`;

    console.log(`\n${'='.repeat(80)}`);
    console.log(`TESTING PAGE: ${pageName.toUpperCase()}`);
    console.log(`URL: ${url}`);
    console.log(`${'='.repeat(80)}`);

    try {
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(2000); // Allow time for all systems to initialize

      results.details[pageName] = {
        url,
        passed: results.passed.length,
        failed: results.failed.length,
      };

      await testInitialization(page, pageName);
      await test3DScenes(page, pageName);
      await testCursorSystem(page, pageName);
      await testThemeSystem(page, pageName);
      await testModalForm(page, pageName);
      await testMobileMenu(page, pageName);
      await testNavigation(page, pageName);
      await testScrollResponse(page, pageName);
      await testAnimationLibraries(page, pageName);

    } catch (e) {
      await fail(`${pageName}: Page load error: ${e.message}`);
    }
  }

  // Print final summary
  console.log(`\n${'='.repeat(80)}`);
  console.log('FINAL SUMMARY');
  console.log(`${'='.repeat(80)}`);
  console.log(`✓ PASSED: ${results.passed.length}`);
  console.log(`✗ FAILED: ${results.failed.length}`);
  console.log(`⚠ WARNINGS: ${results.warnings.length}`);
  console.log(`${'='.repeat(80)}\n`);

  if (results.failed.length > 0) {
    console.log('FAILED TESTS:');
    results.failed.forEach(test => console.log(`  ✗ ${test}`));
    console.log('');
  }

  if (results.warnings.length > 0) {
    console.log('WARNINGS:');
    results.warnings.forEach(test => console.log(`  ⚠ ${test}`));
    console.log('');
  }

  // Save results to file
  const reportPath = path.join(__dirname, 'test-results.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`Results saved to: ${reportPath}`);

  await browser.close();

  process.exit(results.failed.length > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
  console.error('Test suite error:', error);
  process.exit(1);
});
