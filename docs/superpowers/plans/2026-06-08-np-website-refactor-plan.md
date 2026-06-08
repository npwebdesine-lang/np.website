# NP Web Studio Complete Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consolidate fragmented JavaScript into modular systems, implement EffectComposer with scroll scrubbing, add 3D spotlight lighting, optimize CSS performance, and ensure proper script tag ordering for all pages.

**Architecture:** Single consolidated `script.js` with 7 loosely-coupled systems (Cursor, 3D Tilt, Animations, Scroll, Modal, Theme, Preloader) communicating via custom events. Separate `scene.js` manages Three.js, EffectComposer, camera control, and scene preloading. CSS refactored for GPU acceleration and dynamic spotlight effects. All libraries loaded via CDN in strict dependency order.

**Tech Stack:** Vanilla ES6+ JS, Three.js (+ PostProcessing), GSAP/ScrollTrigger, Anime.js, SplitType, Lenis, RTL Hebrew content

---

## File Structure

```
np.website/
├── script.js           (REFACTOR - 750 lines, modular systems)
├── js/scene.js         (REFACTOR - 600 lines, 3D manager + preloader)
├── style.css           (REFACTOR - add spotlights, optimize performance)
├── index.html          (MODIFY - script tag ordering)
├── works.html          (MODIFY - script tag ordering)
├── prise.html          (MODIFY - script tag ordering)
├── about.html          (MODIFY - script tag ordering)
├── info.html           (MODIFY - script tag ordering)
└── addons.html         (MODIFY - script tag ordering)
```

---

## Tasks

### Task 1: Create Consolidated script.js - Core Systems (Cursor, 3D Tilt, Animations)

**Files:**
- Replace: `script.js` (lines 1-347)
- Related: `index.html` (will update script tags in Task 4)

**Context:** This task creates the consolidated `script.js` with the first 3 systems: Cursor System, 3D Tilt & Spotlight System, and Animation System. The file will grow to ~750 lines total, but we're starting with the foundation here.

- [ ] **Step 1: Create new script.js with Cursor System and 3D Tilt System**

Replace the entire contents of `script.js` with the code provided in the detailed task instructions.

- [ ] **Step 2: Test Cursor & Tilt systems in browser**

Open `index.html` in a browser and verify:
- Custom cursor dot and ring appear and follow mouse
- Cursor scales larger on hover of buttons/links
- Glass cards tilt when you move mouse over them
- Inner visuals scale on tilt hover

Expected: Cursor tracks smoothly, no console errors.

- [ ] **Step 3: Commit progress**

```bash
git add script.js
git commit -m "feat: consolidate cursor, tilt, and animation systems into script.js"
```

---

### Task 2: Add Scroll, Modal, Theme, and Preloader Systems to script.js

**Files:**
- Modify: `script.js` (append after line ~380 from Task 1)

- [ ] **Step 1: Add remaining systems to script.js**

Append to the end of `script.js` (after the AnimationSystem class) the ScrollAndMagneticSystem, ModalFormSystem, ThemeSystem, ScenePreloaderSystem, and MobileMenuSystem classes, plus the DOMContentLoaded initialization code.

- [ ] **Step 2: Test all systems in the browser**

Open `index.html` and verify:
- Navbar changes style on scroll
- Buttons have magnetic effect
- Modal opens/closes properly
- Theme switcher works (saves to localStorage)
- Mobile menu opens/closes
- No console errors

Expected: All systems working smoothly without conflicts.

- [ ] **Step 3: Commit**

```bash
git add script.js
git commit -m "feat: add scroll, modal, theme, and preloader systems to script.js"
```

---

### Task 3: Refactor scene.js with EffectComposer, Scroll Scrubbing, and Preloader

**Files:**
- Replace: `js/scene.js` (entire file)
- Dependencies: Three.js, EffectComposer, UnrealBloomPass (loaded before this script)

- [ ] **Step 1: Create new scene.js with 3D infrastructure**

Replace entire contents of `js/scene.js` with the complete scene manager code including Renderer setup, Camera, EffectComposer with UnrealBloomPass, Scene classes (Particles, Torus, Orb, Ribbon), Scene Factory, RAF loop with scroll scrubbing, Preloader system, and resize/visibility handlers.

- [ ] **Step 2: Test 3D scenes and scroll scrubbing**

Open `index.html` in browser and verify:
- Particles scene renders (glowing effect visible)
- Particles rotate as you scroll down (scroll scrubbing)
- Camera doesn't error when scene updates
- No memory warnings in console

Then visit `works.html`:
- Torus scene renders and rotates
- Camera moves forward/back as you scroll
- Bloom effect visible on torus

Expected: Smooth 3D rendering with scroll-driven animations, no errors.

- [ ] **Step 3: Commit**

```bash
git add js/scene.js
git commit -m "feat: refactor scene.js with EffectComposer, scroll scrubbing, and preloader"
```

---

### Task 4: Update style.css for Performance and Spotlight Effects

**Files:**
- Modify: `style.css` (add new sections)

- [ ] **Step 1: Add spotlight and performance optimizations to style.css**

Add new CSS sections for performance optimizations, 3D tilt spotlight effect, animations, cursor styles, 3D transform support, reduced motion accessibility, theme transitions, button effects, and modal improvements.

- [ ] **Step 2: Test CSS changes in browser**

Open `index.html` and verify:
- Hover over glass cards: spotlight effect follows cursor (desktop only)
- Mobile: cards show subtle background, no tilt
- Animations are smooth (check for jank with DevTools FPS meter)
- Cursor scales on hover
- No layout shift when cards tilt

Expected: Smooth, GPU-accelerated animations with visual spotlight effects.

- [ ] **Step 3: Commit**

```bash
git add style.css
git commit -m "feat: add spotlight effects and performance optimizations to CSS"
```

---

### Task 5: Update All HTML Files with Correct Script Tag Ordering

**Files:**
- Modify: `index.html`, `works.html`, `prise.html`, `about.html`, `info.html`, `addons.html`

- [ ] **Step 1-6: Update script tags in all HTML files**

In each HTML file (index, works, prise, about, info, addons), find the closing `</body>` tag and replace all `<script>` tags with the correct dependency ordering:
1. THREE.js core
2. Post-Processing (EffectComposer, RenderPass, UnrealBloomPass)
3. Animation libraries (GSAP, ScrollTrigger, Anime.js)
4. Text animation (SplitType)
5. Smooth scrolling (Lenis)
6. Scene manager (js/scene.js)
7. Main logic (script.js)

- [ ] **Step 7: Test all pages load correctly**

Load each HTML page in browser and verify 3D scenes render, no 404 errors, no script execution errors.

- [ ] **Step 8: Commit all HTML changes**

```bash
git add index.html works.html prise.html about.html info.html addons.html
git commit -m "feat: update all HTML files with correct script tag ordering"
```

---

### Task 6: Manual Testing and Verification

**Testing Checklist:**

- [ ] **3D Rendering** - Verify no THREE.js errors, scenes render
- [ ] **Scroll Scrubbing** - Verify particles/torus respond to scroll
- [ ] **Spotlight Effect** - Verify radial gradient on desktop, not on mobile
- [ ] **3D Tilt** - Verify card tilt and inner element scaling
- [ ] **Cursor System** - Verify custom cursor and scaling
- [ ] **Theme Switcher** - Verify theme persistence and color updates
- [ ] **Modal Form** - Verify all steps and WhatsApp link
- [ ] **Animations** - Verify logo pulse and title/grid animations
- [ ] **Performance** - Verify 60 FPS, no memory warnings
- [ ] **Mobile** - Verify touch, no cursor, simplified animations
- [ ] **Commit final verification**

```bash
git add -A
git commit -m "test: verify all refactored systems working across all pages"
```

---

**End of Plan**
