// ============================================================================
// NP Web Studio — Geometric Torus Scene (works.html)
// Elegant rotating torus with wireframe overlay, dual material technique
// ============================================================================

function initTorus(threeScene, camera, renderer) {
  // =========================================================================
  // Torus Geometry (shared between solid and wireframe meshes)
  // =========================================================================

  const torusGeometry = new THREE.TorusGeometry(2.2, 0.65, 80, 100);

  // =========================================================================
  // Material 1: Solid Torus (MeshStandardMaterial)
  // =========================================================================

  const solidMaterial = new THREE.MeshStandardMaterial({
    color: 0x7c6cfc,
    metalness: 0.3,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });

  const solidMesh = new THREE.Mesh(torusGeometry, solidMaterial);
  solidMesh.renderOrder = 1;

  // =========================================================================
  // Material 2: Wireframe Torus (MeshBasicMaterial)
  // =========================================================================

  const wireMaterial = new THREE.MeshBasicMaterial({
    wireframe: true,
    color: 0xa78bfa,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });

  const wireMesh = new THREE.Mesh(torusGeometry, wireMaterial);
  wireMesh.renderOrder = 2;
  wireMesh.position.z = 0.001; // Slight offset to prevent z-fighting

  // =========================================================================
  // Lighting
  // =========================================================================

  const light = new THREE.PointLight(0x7c6cfc, 1, 100);
  light.position.set(3, 3, 3);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);

  // =========================================================================
  // Hierarchy: mouseWrapper > torusGroup > [solidMesh, wireMesh] + light
  // =========================================================================

  const mouseWrapper = new THREE.Group();
  const torusGroup = new THREE.Group();

  torusGroup.add(solidMesh);
  torusGroup.add(wireMesh);
  torusGroup.add(light);
  mouseWrapper.add(torusGroup);
  threeScene.add(mouseWrapper);
  threeScene.add(ambientLight);

  // =========================================================================
  // Scene Effect Instance
  // =========================================================================

  let rotationXAccum = 0;
  let rotationYAccum = 0;

  return {
    mesh: mouseWrapper,

    gsapTarget: {
      cameraZ: 5,
      rotationBoost: 0,
      opacity: 1,
    },

    tick(elapsed, delta, mouse) {
      // Ambient rotation accumulates
      const baseSpeedX = 0.003;
      const baseSpeedY = 0.005;
      const boostMultiplier = 0.02;

      rotationXAccum += (baseSpeedX + this.gsapTarget.rotationBoost * boostMultiplier) * delta * 60;
      rotationYAccum += (baseSpeedY + this.gsapTarget.rotationBoost * boostMultiplier) * delta * 60;

      torusGroup.rotation.x = rotationXAccum;
      torusGroup.rotation.y = rotationYAccum;

      // Mouse parallax on wrapper (smooth approach)
      const targetRotX = mouse.y * 0.35;
      const targetRotY = mouse.x * 0.35;

      mouseWrapper.rotation.x += (targetRotX - mouseWrapper.rotation.x) * 0.05;
      mouseWrapper.rotation.y += (targetRotY - mouseWrapper.rotation.y) * 0.05;

      // Apply camera Z from scroll
      camera.position.z = this.gsapTarget.cameraZ;

      // Opacity control
      solidMaterial.opacity = this.gsapTarget.opacity;
      wireMaterial.opacity = this.gsapTarget.opacity * 0.25;
    },

    updateColors(c1, c2, c3) {
      // Update solid material color
      solidMaterial.color.set(c1);

      // Update wireframe color
      wireMaterial.color.set(c2);

      // Update light color
      light.color.set(c1);
    },

    onResize() {
      // Torus doesn't need resize handling
    },

    dispose() {
      torusGeometry.dispose();
      solidMaterial.dispose();
      wireMaterial.dispose();
    },
  };
}

// Register scene factory
window.NP = window.NP || {};
window.NP.scenes = window.NP.scenes || {};
window.NP.scenes.initTorus = initTorus;
