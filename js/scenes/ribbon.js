// ============================================================================
// NP Web Studio — Flowing Ribbon Scene (info.html)
// Undulating mesh with vertex displacement, shader-based wave animation
// ============================================================================

function initRibbon(threeScene, camera, renderer) {
  // =========================================================================
  // Vertex Shader: Sine wave displacement
  // =========================================================================

  const vertexShader = `
    uniform float uTime;
    uniform float uAmp;
    uniform float uFreq;

    varying vec3 vPosition;
    varying vec3 vNormal;

    void main() {
      vec3 pos = position;

      // Wave displacement in Y
      float wave1 = sin(pos.x * uFreq + uTime) * uAmp;
      float wave2 = sin(pos.z * uFreq * 0.7 + uTime * 1.3) * uAmp * 0.5;
      pos.y += wave1 + wave2;

      vPosition = pos;
      vNormal = normal;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  // =========================================================================
  // Fragment Shader: Color interpolation with time-based blend
  // =========================================================================

  const fragmentShader = `
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uColor3;
    uniform float uOpacity;
    uniform float uTime;

    varying vec3 vPosition;

    void main() {
      // Position-based color interpolation
      float t = (vPosition.x + 6.0) / 12.0;

      // Time-based color shift between color2 and color3
      float timeMix = sin(uTime * 0.5) * 0.5 + 0.5;
      vec3 colorMid = mix(uColor2, uColor3, timeMix);

      // Final color: interpolate from c1 -> mid -> c3 based on position
      vec3 color = mix(uColor1, colorMid, t);

      gl_FragColor = vec4(color, uOpacity * 0.85);
    }
  `;

  // =========================================================================
  // Ribbon Geometry
  // =========================================================================

  const ribbonGeometry = new THREE.PlaneGeometry(12, 6, 120, 60);

  // =========================================================================
  // Shader Material Setup
  // =========================================================================

  const shaderMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0.4 },
      uFreq: { value: 0.5 },
      uOpacity: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColor1: { value: new THREE.Color(0x7c6cfc) },
      uColor2: { value: new THREE.Color(0xa78bfa) },
      uColor3: { value: new THREE.Color(0xc4b5fd) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });

  const ribbon = new THREE.Mesh(ribbonGeometry, shaderMaterial);
  ribbon.rotation.x = -0.3; // Tilt for better perspective

  // =========================================================================
  // Lighting (for subtle shading)
  // =========================================================================

  const light = new THREE.PointLight(0xffffff, 0.5, 100);
  light.position.set(5, 5, 5);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);

  // =========================================================================
  // Hierarchy: ribbonGroup > ribbon + lights
  // =========================================================================

  const ribbonGroup = new THREE.Group();
  ribbonGroup.add(ribbon);
  ribbonGroup.add(light);
  threeScene.add(ribbonGroup);
  threeScene.add(ambientLight);

  // =========================================================================
  // Scene Effect Instance
  // =========================================================================

  return {
    mesh: ribbonGroup,

    gsapTarget: {
      cameraZ: 5,
      opacity: 1,
      amplitude: 0.4,
    },

    tick(elapsed, delta, mouse) {
      // Update shader uniforms
      shaderMaterial.uniforms.uTime.value += delta;
      shaderMaterial.uniforms.uMouse.value.set(mouse.x, mouse.y);
      shaderMaterial.uniforms.uOpacity.value = this.gsapTarget.opacity;

      // Amplitude flattens as user scrolls (opacity goes 1 → 0)
      // Full amplitude when opacity = 1, flattens when opacity = 0
      const baseAmp = 0.4;
      const flatteningAmount = (1 - this.gsapTarget.opacity) * -0.35;
      shaderMaterial.uniforms.uAmp.value = baseAmp + flatteningAmount;

      // Subtle rotation from mouse
      ribbonGroup.rotation.x = -0.3 + mouse.y * 0.1;
      ribbonGroup.rotation.z = mouse.x * 0.05;

      // Apply camera Z
      camera.position.z = this.gsapTarget.cameraZ;
    },

    updateColors(c1, c2, c3) {
      // Update shader color uniforms
      shaderMaterial.uniforms.uColor1.value.set(c1);
      shaderMaterial.uniforms.uColor2.value.set(c2);
      shaderMaterial.uniforms.uColor3.value.set(c3);
    },

    onResize() {
      // Ribbon doesn't need resize handling
    },

    dispose() {
      ribbonGeometry.dispose();
      shaderMaterial.dispose();
    },
  };
}

// Register scene factory
window.NP = window.NP || {};
window.NP.scenes = window.NP.scenes || {};
window.NP.scenes.initRibbon = initRibbon;
