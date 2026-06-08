# Manual Browser Testing Guide - NP Web Studio

## Quick Start

1. **Start local server** (if not already running):
   ```bash
   python -m http.server 8888
   ```

2. **Open in browser**:
   - Chrome: http://localhost:8888/index.html
   - Firefox: http://localhost:8888/index.html

3. **Open DevTools**: Press `F12` or right-click → Inspect

4. **Go to Console tab** and run:
   ```javascript
   // Copy from test-verification.js and paste into console
   runAllTests();
   ```

---

## Testing Checklist

### TEST 1: Load index.html
- [ ] Page loads without hanging/freezing
- [ ] Console shows: `✓ Scene manager initialized for page: index`
- [ ] Console shows: `✓ All UI systems initialized`
- [ ] No red errors in console (warnings OK)
- [ ] Canvas visible in center with glowing particles

### TEST 2: Check 3D Scenes
**For each page (index, works, about, prise, info, addons):**
- [ ] Canvas element visible
- [ ] 3D object renders in center of screen
- [ ] Object has glow/bloom effect (cinematic)
- [ ] Verify correct scene per page:
  - index: Particles (glowing dots)
  - works: Torus (spinning ring)
  - about: Orb (icosahedron)
  - prise: Torus
  - info: Ribbon (curved line)
  - addons: Particles

### TEST 3: Scroll Scrubbing
**For each page:**
- [ ] Slowly scroll down page
- [ ] 3D object visibly reacts to scroll
- [ ] index: Particles rotate on Z-axis
- [ ] works: Torus spins faster + camera moves forward
- [ ] other pages: Similar scroll responsiveness

### TEST 4: Custom Cursor
- [ ] Move mouse over page
- [ ] See small white dot (cursor-dot)
- [ ] See larger circle around it (cursor-ring)
- [ ] Ring lags behind slightly (smooth follow)
- [ ] Move over button: cursor scales larger
- [ ] Move over glass card: cursor scales larger

### TEST 5: Glass Card Tilt & Spotlight
**For pages with cards (index has 3 process cards):**
- [ ] Hover over card
- [ ] Card tilts toward cursor (visibly rotates in 3D)
- [ ] Inner content scales up slightly
- [ ] Radial gradient follows cursor (spotlight effect)
- [ ] Mouse leave: card bounces back with elastic spring
- [ ] On mobile emulation: NO tilt effect (stays flat)

### TEST 6: Theme Switcher
- [ ] Look at top-right corner: 3 colored dots
- [ ] Click "Night Indigo" (indigo dot) - page colors change
- [ ] Click "Jade Dynasty" (green dot) - colors change
- [ ] Click "Burnished Copper" (orange dot) - colors change
- [ ] Refresh page: theme persists
- [ ] Open DevTools → Application → Local Storage → check `np-theme` value

### TEST 7: Navbar Scroll State
- [ ] At top of page: navbar transparent/minimal
- [ ] Scroll down 50px: navbar gets dark background
- [ ] Scroll back up to top: navbar returns to minimal
- [ ] Check DevTools: navbar should have `nav--scrolled` class when scrolled

### TEST 8: Magnetic Buttons
**For any button with glowing effect (CTA buttons):**
- [ ] Hover over "תיק עבודות" button (works link)
- [ ] Button moves toward cursor
- [ ] Mouse leave: button bounces back
- [ ] Text inside also moves with elastic effect
- [ ] Try on "דבר איתי" (Talk to Me) button

### TEST 9: Modal Form - Complete Flow
1. **Click "דבר איתי" button:**
   - [ ] Modal opens with overlay
   - [ ] Step 1 visible: "בואו נכיר" (Let's get to know you)
   - [ ] Progress bar shows 33%
   - [ ] Name input field focused

2. **Step 1 - Name Input:**
   - [ ] Try clicking "Next" without entering name
   - [ ] Input should show red border (error state)
   - [ ] Enter name (e.g., "דניאל")
   - [ ] Click "Next" button
   - [ ] Move to Step 2

3. **Step 2 - Service Selection:**
   - [ ] Progress bar shows 66%
   - [ ] 3 service options visible (🚀 דף נחיתה, 💻 אתר תדמית, 💡 ייעוץ דיגיטלי)
   - [ ] Click a service option
   - [ ] Option should highlight with "selected" class
   - [ ] "בואו נדבר!" button should become enabled (not gray)
   - [ ] Click "בואו נדבר!"
   - [ ] Move to Step 3

4. **Step 3 - Confirmation:**
   - [ ] Progress bar shows 100%
   - [ ] Loader animation visible
   - [ ] Message: "מעולה! מעבירים אותך עכשיו לשיחה בוואטסאפ..."
   - [ ] Wait 2 seconds
   - [ ] WhatsApp opens in new tab
   - [ ] Check message contains: name, page, service
   - [ ] Modal closes automatically

### TEST 10: Modal Close Options
- [ ] Open modal again
- [ ] Click X button (top-right): modal closes
- [ ] Open modal again
- [ ] Click on dark background (outside modal): modal closes

### TEST 11: Animations on Scroll
- [ ] Page loads: logo pulses once (1.5 seconds)
- [ ] Nav links fade in with stagger
- [ ] Hero title animates in with word stagger
- [ ] Scroll down: grid items slide up and fade in
- [ ] Items have staggered timing (not all at once)

### TEST 12: Mobile Menu
1. **Test on mobile emulation (DevTools → Toggle device toolbar):**
   - [ ] Select iPhone 12 or similar device
   - [ ] Hamburger menu (≡) visible (not desktop nav)
   - [ ] Click hamburger: menu slides in from side
   - [ ] Click X button: menu closes
   - [ ] Click a navigation link: menu closes AND navigates
   - [ ] All 6 links work: בית, תהליך עבודה, פרויקטים, חבילות, מידע, תוספים

### TEST 13: Accessibility (prefers-reduced-motion)
- [ ] DevTools → Rendering → Emulate CSS media feature prefers-reduced-motion: reduce
- [ ] Reload page
- [ ] Animations should be instant/minimal
- [ ] Hero title still visible but no animation
- [ ] Scroll items appear instantly
- [ ] Disable emulation and refresh: animations return

### TEST 14: Page Transitions
1. **Navigate from index to works:**
   - [ ] Click "תיק עבודות" link
   - [ ] Page loads
   - [ ] Console shows: `✓ All UI systems initialized`
   - [ ] 3D scene changes from particles to torus
   - [ ] All features work on new page

2. **Test preloading (if visible in console):**
   - [ ] Hover over navigation link
   - [ ] Console may show preload message
   - [ ] Click link: scene already ready

### TEST 15: Smooth Scrolling
- [ ] Scroll page: motion should be smooth/eased
- [ ] Not abrupt or snappy
- [ ] Lenis smooth scroll active

### TEST 16: Network & Performance
1. **Check Network Tab:**
   - [ ] No 404 errors
   - [ ] All .html files load successfully
   - [ ] All .js, .css files load successfully
   - [ ] Google Fonts load (network tab shows requests to fonts.googleapis.com)

2. **Check Performance:**
   - [ ] No major frame drops (60 FPS target)
   - [ ] No continuous memory growth (check Memory tab)
   - [ ] Smooth interactions (buttons respond immediately)

### TEST 17: Error Handling
1. **Simulate missing scene.js (optional test):**
   - [ ] Open DevTools
   - [ ] Go to Network tab
   - [ ] Filter by "scene.js"
   - [ ] Right-click → Block request
   - [ ] Refresh page
   - [ ] Page should still load without crashing
   - [ ] Console warning appears but site usable
   - [ ] Unblock and refresh

### TEST 18: All Pages Test
**Repeat tests 1-7 for each page:**
- [ ] index.html
- [ ] works.html
- [ ] about.html
- [ ] prise.html
- [ ] info.html
- [ ] addons.html

---

## DevTools Checklist

**Console Tab:**
- [ ] No red errors (only blue info logs OK)
- [ ] Check for initialization messages
- [ ] Check for scene preload messages

**Elements/Inspector Tab:**
- [ ] Find `#cursor-dot` and `#cursor-ring` elements
- [ ] Find `.theme-btn` buttons
- [ ] Verify modal structure with step divs
- [ ] Check data-page attribute on main element

**Network Tab:**
- [ ] Filter by "XHR" or "Fetch": should be empty (no API calls)
- [ ] Filter by "document": all .html loads should be 200 OK
- [ ] Filter by "stylesheet": style.css should load
- [ ] Check for any 404 errors

**Performance Tab:**
- [ ] Click Record
- [ ] Scroll for 5 seconds
- [ ] Stop Recording
- [ ] Check FPS graph: should be near 60
- [ ] Look for red "jank" bars: should be minimal

**Application Tab:**
- [ ] Go to Local Storage → http://localhost:8888
- [ ] Find key: `np-theme`
- [ ] Value should match active theme (theme-indigo, theme-jade, or theme-copper)

---

## Expected Values Summary

| Feature | Expected |
|---------|----------|
| Particle rotation Z-axis | Scroll-driven |
| Torus rotation | baseSpeed + scrollSpeed |
| Camera depth | 5 - (scrollProgress * 2) |
| Card tilt angle | ±6 degrees |
| Card scale on hover | 1.02 |
| Magnetic button offset | x * 0.3, y * 0.3 |
| Navbar scroll threshold | 50px |
| Modal steps | 3 (name, service, confirm) |
| Progress bar: Step 1 | 33% |
| Progress bar: Step 2 | 66% |
| Progress bar: Step 3 | 100% |
| WhatsApp wait time | 2000ms |
| Cursor support | Desktop only (pointer: fine) |
| Tilt effect | Desktop only (hover: hover) |

---

## Troubleshooting

### 3D Scene not showing
- [ ] Check canvas element exists: `document.getElementById('gl-canvas')`
- [ ] Check window.NP.renderer exists
- [ ] Check WebGL support: most browsers show warning if not supported
- [ ] Try different browser (Chrome, Firefox, Safari)

### Cursor not visible
- [ ] Check cursor-dot and cursor-ring divs exist
- [ ] Check mouse is over the page (may be hidden on tab focus loss)
- [ ] Try moving mouse over button (should scale)

### Theme not switching
- [ ] Check localStorage enabled in browser
- [ ] Check DevTools → Application → Cookies → see if localStorage allowed
- [ ] Try different theme button
- [ ] Check browser console for errors

### Modal not opening
- [ ] Check button click registers (try console: `document.querySelector('.open-modal-btn').click()`)
- [ ] Check modal element exists: `document.getElementById('leadModal')`
- [ ] Try closing popup first (X button)

### Animations not playing
- [ ] Check if prefers-reduced-motion is enabled (disable it)
- [ ] Check GSAP loaded: `typeof gsap` should be 'function'
- [ ] Check Anime.js loaded: `typeof anime` should be 'function'
- [ ] Scroll page (animations trigger on scroll)

---

## Final Verification Signature

Once all tests pass, run:
```javascript
console.log('✓ FULL VERIFICATION PASSED - All tests completed successfully');
```

Save this log or take screenshot as proof of testing completion.

---
