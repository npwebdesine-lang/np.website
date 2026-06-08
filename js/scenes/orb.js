// ============================================================================
// NP Web Studio — Glass Orb Scene (prise.html)
// Translucent glass sphere with refraction, floating animation, glow effect
// ============================================================================

function initOrb(threeScene, camera, renderer) {
  const IS_MOBILE = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

  // =========================================================================
  // Orb Geometry
  // =========================================================================

  const orbGeometry = new THREE.SphereGeometry(2.2, 128, 128);

  // =========================================================================
  // Orb Material: Physical (desktop) or Standard (mobile fallback)
  // =========================================================================

  let orbMaterial;

  if (!IS_MOBILE && renderer.capabilities.isWebGL2) {
    // Desktop: High-quality glass material
    orbMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xa78bfa,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.96,
      thickness: 2.5,
      ior: 1.45,
      transparent: true,
      opacity: 0.92,
      side: THREE.FrontSide,
    });
  } else {
    // Mobile or fallback: Simpler, high-metalness material
    orbMaterial = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.92,
    });
  }

  const orb = new THREE.Mesh(orbGeometry, orbMaterial);

  // =========================================================================
  // Inner Glow Sphere (slightly smaller, subtle glow)
  // =========================================================================

  const glowGeometry = new THREE.SphereGeometry(2.0, 64, 64);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x7c6cfc,
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide,
  });
  const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);

  // =========================================================================
  // Lighting
  // =========================================================================

  const pointLight = new THREE.PointLight(0xa78bfa, 1.2, 100);
  pointLight.position.set(4, 4, 4);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);

  // =========================================================================
  // Hierarchy: mouseWrapper > orbWrapper > [orb, glowSphere] + lights
  // =========================================================================

  const mouseWrapper = new THREE.Group();
  const orbWrapper = new THREE.Group();

  orbWrapper.add(orb);
  orbWrapper.add(glowSphere);
  orbWrapper.add(pointLight);
  mouseWrapper.add(orbWrapper);
  threeScene.add(mouseWrapper);
  threeScene.add(ambientLight);

  // =========================================================================
  // Scene Effect Instance
  // =========================================================================

  return {
    mesh: mouseWrapper,

    gsapTarget: {
      cameraZ: 5,
      opacity: 1,
      scale: 1,
    },

    tick(elapsed, delta, mouse) {
      // Ambient rotation (slow)
      orbWrapper.rotation.y += 0.002 * delta * 60;

      // Floating animation (vertical bobbing)
      orbWrapper.position.y = Math.sin(elapsed * 0.8) * 0.15;

      // Mouse parallax on wrapper (subtle, responsive)
      const targetRotX = mouse.y * 0.2;
      const targetRotY = mouse.x * 0.2;

      mouseWrapper.rotation.x += (targetRotX - mouseWrapper.rotation.x) * 0.04;
      mouseWrapper.rotation.y += (targetRotY - mouseWrapper.rotation.y) * 0.04;

      // Apply camera Z from scroll
      camera.position.z = this.gsapTarget.cameraZ;

      // Opacity from scroll (fade-out effect on prise page)
      orbMaterial.opacity = this.gsapTarget.opacity * 0.92;
      glowMaterial.opacity = this.gsapTarget.opacity * 0.08;

      // Scale from scroll (shrink slightly)
      orbWrapper.scale.setScalar(this.gsapTarget.scale);
    },

    updateColors(c1, c2, c3) {
      // Update orb color (use chrome-2)
      orbMaterial.color.set(c2);

      // Update glow color (use chrome-1)
      glowMaterial.color.set(c1);

      // Update light color
      pointLight.color.set(c2);
    },

    onResize() {
      // Orb doesn't need resize handling
    },

    dispose() {
      orbGeometry.dispose();
      glowGeometry.dispose();
      orbMaterial.dispose();
      glowMaterial.dispose();
    },
  };
}

// Register scene factory
window.NP = window.NP || {};
window.NP.scenes = window.NP.scenes || {};
window.NP.scenes.initOrb = initOrb;
