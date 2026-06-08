// ============================================================================
// SCENE.JS - NP Web Studio 3D Manager
// ============================================================================
// Manages: Renderer, Camera, EffectComposer with UnrealBloomPass
// Scroll Scrubbing: Camera rotation driven by scroll progress
// Scene Factory: Creates/destroys scenes per page
// Preloader: Async loads next page's scene in background
// ============================================================================

// Global state for 3D scenes
window.NP = window.NP || {};
Object.assign(window.NP, {
  page: null,
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
  colors: { c1: null, c2: null, c3: null },
  scene: null,
  camera: null,
  renderer: null,
  composer: null,
  isVisible: true,
  scenes: {},
  preloadQueue: {},
  rafId: null,
});

// ============================================================================
// RENDERER SETUP
// ============================================================================
const canvas = document.getElementById("gl-canvas");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowShadowMap;

Object.assign(window.NP, { renderer });

// ============================================================================
// CAMERA SETUP
// ============================================================================
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 5);

Object.assign(window.NP, { camera });

// ============================================================================
// THREE.JS SCENE
// ============================================================================
const threeScene = new THREE.Scene();
threeScene.background = new THREE.Color(0x000000);

// ============================================================================
// EFFECT COMPOSER WITH UNREAL BLOOM PASS
// ============================================================================
const composer = new THREE.EffectComposer(renderer);

// Render pass: standard scene rendering
const renderPass = new THREE.RenderPass(threeScene, camera);
composer.addPass(renderPass);

// Unreal bloom pass: cinematic glow effect
const bloomPass = new THREE.UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5, // strength
  0.8, // radius
  0.2  // threshold
);
composer.addPass(bloomPass);

Object.assign(window.NP, { composer, bloomPass });

// ============================================================================
// PAGE & THEME DETECTION
// ============================================================================
window.NP.page =
  document.getElementById("main-content")?.dataset.page || "index";

function readThemeColors() {
  const styles = getComputedStyle(document.body);
  return {
    c1: styles.getPropertyValue("--chrome-1").trim(),
    c2: styles.getPropertyValue("--chrome-2").trim(),
    c3: styles.getPropertyValue("--chrome-3").trim(),
  };
}

window.NP.colors = readThemeColors();

// Bridge theme changes to scene
document.addEventListener("np:themeChange", () => {
  window.NP.colors = readThemeColors();
  if (window.NP.scene && window.NP.scene.updateColors) {
    window.NP.scene.updateColors(
      window.NP.colors.c1,
      window.NP.colors.c2,
      window.NP.colors.c3
    );
  }
});

// ============================================================================
// SCENE FACTORY - CREATE SCENES PER PAGE
// ============================================================================

// Base scene constructor
class SceneBase {
  constructor(name) {
    this.name = name;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.objects = [];
    this.scrollProgress = 0;
    this.isDisposed = false;
  }

  updateColors(c1, c2, c3) {
    // Override in subclasses to update material colors
  }

  updateScrollProgress(progress) {
    this.scrollProgress = progress;
  }

  update() {
    // Override in subclasses for RAF updates
  }

  dispose() {
    if (this.isDisposed) return;

    // Traverse all objects and dispose
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
      if (obj.texture) obj.texture.dispose();
    });

    this.scene.clear();
    this.isDisposed = true;
  }
}

// Particles Scene (Index page)
class ParticlesScene extends SceneBase {
  constructor() {
    super("particles");
    this.particleGroup = null;
    this.particles = null;
    this.init();
  }

  init() {
    // Create particle geometry
    const particleCount = 1000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 20;
      positions[i + 2] = (Math.random() - 0.5) * 20;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color(window.NP.colors.c1),
      size: 0.1,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    this.particles.name = "particles";
    this.scene.add(this.particles);

    // Ambient light for bloom effect
    const light = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(light);
  }

  updateColors(c1, c2, c3) {
    if (this.particles && this.particles.material) {
      this.particles.material.color.setStyle(c1);
    }
  }

  update() {
    // Particles rotate based on scroll progress
    if (this.particles) {
      this.particles.rotation.y += 0.002;
      this.particles.rotation.z = this.scrollProgress * Math.PI;
    }
  }
}

// Torus Scene (Works page)
class TorusScene extends SceneBase {
  constructor() {
    super("torus");
    this.torus = null;
    this.init();
  }

  init() {
    const geometry = new THREE.TorusGeometry(2, 0.7, 16, 100);
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(window.NP.colors.c1),
      emissive: new THREE.Color(window.NP.colors.c2),
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2,
    });

    this.torus = new THREE.Mesh(geometry, material);
    this.torus.castShadow = true;
    this.torus.receiveShadow = true;
    this.scene.add(this.torus);

    // Directional light for shadow
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    light.castShadow = true;
    light.shadow.mapSize.width = 2048;
    light.shadow.mapSize.height = 2048;
    this.scene.add(light);
  }

  updateColors(c1, c2, c3) {
    if (this.torus && this.torus.material) {
      this.torus.material.color.setStyle(c1);
      this.torus.material.emissive.setStyle(c2);
    }
  }

  update() {
    // Torus rotates; speed modulated by scroll
    if (this.torus) {
      const baseSpeed = 0.002;
      const scrollSpeed = this.scrollProgress * 0.01;
      this.torus.rotation.x += baseSpeed + scrollSpeed;
      this.torus.rotation.y += baseSpeed + scrollSpeed;

      // Camera moves forward/back on scroll
      window.NP.camera.position.z = 5 - this.scrollProgress * 2;
    }
  }
}

// Orb Scene (About page)
class OrbScene extends SceneBase {
  constructor() {
    super("orb");
    this.orb = null;
    this.init();
  }

  init() {
    const geometry = new THREE.IcosahedronGeometry(1.5, 4);
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(window.NP.colors.c1),
      emissive: new THREE.Color(window.NP.colors.c2),
      shininess: 100,
      wireframe: false,
    });

    this.orb = new THREE.Mesh(geometry, material);
    this.orb.castShadow = true;
    this.scene.add(this.orb);

    const light = new THREE.PointLight(0xffffff, 1);
    light.position.set(0, 0, 5);
    this.scene.add(light);
  }

  updateColors(c1, c2, c3) {
    if (this.orb && this.orb.material) {
      this.orb.material.color.setStyle(c1);
      this.orb.material.emissive.setStyle(c2);
    }
  }

  update() {
    if (this.orb) {
      this.orb.rotation.x += 0.003;
      this.orb.rotation.y += 0.005 + this.scrollProgress * 0.008;
    }
  }
}

// Ribbon Scene (Works page detail - optional)
class RibbonScene extends SceneBase {
  constructor() {
    super("ribbon");
    this.ribbon = null;
    this.init();
  }

  init() {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5, 0, 0),
      new THREE.Vector3(-2.5, 2, 2),
      new THREE.Vector3(0, 0, 4),
      new THREE.Vector3(2.5, -2, 2),
      new THREE.Vector3(5, 0, 0),
    ]);

    const points = curve.getPoints(50);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(window.NP.colors.c1),
      linewidth: 3,
    });

    this.ribbon = new THREE.Line(geometry, material);
    this.scene.add(this.ribbon);
  }

  updateColors(c1, c2, c3) {
    if (this.ribbon && this.ribbon.material) {
      this.ribbon.material.color.setStyle(c1);
    }
  }

  update() {
    if (this.ribbon) {
      this.ribbon.rotation.y += 0.003 + this.scrollProgress * 0.01;
    }
  }
}

// Scene factory registry
const SCENE_FACTORIES = {
  index: () => new ParticlesScene(),
  works: () => new TorusScene(),
  about: () => new OrbScene(),
  addons: () => new ParticlesScene(),
  info: () => new RibbonScene(),
  prise: () => new TorusScene(),
};

// ============================================================================
// SCENE MANAGER
// ============================================================================

function createSceneForPage(pageName) {
  if (!SCENE_FACTORIES[pageName]) {
    console.warn(`No scene factory for page: ${pageName}, using default`);
    return new ParticlesScene();
  }

  const sceneInstance = SCENE_FACTORIES[pageName]();
  return sceneInstance;
}

function setActiveScene(sceneInstance) {
  // Dispose old scene
  if (window.NP.scene && !window.NP.scene.isDisposed) {
    window.NP.scene.dispose();
  }

  window.NP.scene = sceneInstance;

  // Update colors
  if (window.NP.scene.updateColors) {
    window.NP.scene.updateColors(
      window.NP.colors.c1,
      window.NP.colors.c2,
      window.NP.colors.c3
    );
  }
}

// Initialize scene for current page
const initialScene = createSceneForPage(window.NP.page);
setActiveScene(initialScene);

// ============================================================================
// RAF LOOP WITH SCROLL SCRUBBING
// ============================================================================

function getScrollProgress() {
  const docHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  return docHeight > 0 ? window.scrollY / docHeight : 0;
}

function animate() {
  window.NP.rafId = requestAnimationFrame(animate);

  if (!window.NP.isVisible || !window.NP.scene) {
    return;
  }

  // Update scroll progress and pass to scene
  const scrollProgress = getScrollProgress();
  if (window.NP.scene.updateScrollProgress) {
    window.NP.scene.updateScrollProgress(scrollProgress);
  }

  // Update scene
  if (window.NP.scene.update) {
    window.NP.scene.update();
  }

  // Render with EffectComposer (includes bloom)
  window.NP.composer.render();
}

animate();

// ============================================================================
// SCROLL TRIGGER INTEGRATION
// ============================================================================

if (typeof ScrollTrigger !== "undefined") {
  // Update RAF loop on scroll
  ScrollTrigger.create({
    onUpdate: () => {
      // RAF loop automatically gets new scroll progress
    },
  });
}

// ============================================================================
// PRELOADER SYSTEM
// ============================================================================

document.addEventListener("np:preloadScene", (e) => {
  const pageName = e.detail.page;

  if (window.NP.preloadQueue[pageName]) {
    return; // Already preloaded
  }

  // Async preload scene
  setTimeout(() => {
    const preloadedScene = createSceneForPage(pageName);
    window.NP.preloadQueue[pageName] = preloadedScene;
    console.log(`✓ Preloaded scene: ${pageName}`);
  }, 100);
});

// Use preloaded scene on actual navigation
document.addEventListener("np:pageTransition", () => {
  const nextPage = window.location.pathname
    .split("/")
    .pop()
    .replace(".html", "");

  if (window.NP.preloadQueue[nextPage]) {
    const preloadedScene = window.NP.preloadQueue[nextPage];
    delete window.NP.preloadQueue[nextPage];
    setActiveScene(preloadedScene);
    console.log(`✓ Activated preloaded scene: ${nextPage}`);
  }
});

// ============================================================================
// WINDOW RESIZE
// ============================================================================

window.addEventListener("resize", () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  window.NP.camera.aspect = width / height;
  window.NP.camera.updateProjectionMatrix();

  window.NP.renderer.setSize(width, height);
  window.NP.composer.setSize(width, height);
});

// ============================================================================
// DOCUMENT VISIBILITY (tab switching)
// ============================================================================

document.addEventListener("visibilitychange", () => {
  window.NP.isVisible = !document.hidden;
  if (window.NP.isVisible) {
    console.log("✓ Scene resumed");
  } else {
    console.log("⊘ Scene paused");
  }
});

// ============================================================================
// CLEANUP ON PAGE UNLOAD
// ============================================================================

window.addEventListener("beforeunload", () => {
  if (window.NP.scene) {
    window.NP.scene.dispose();
  }
  if (window.NP.rafId) {
    cancelAnimationFrame(window.NP.rafId);
  }
});

console.log("✓ Scene manager initialized for page:", window.NP.page);
