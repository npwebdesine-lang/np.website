// ============================================================================
// NP Web Studio — Particle Constellation Scene (index.html)
// 2000+ glowing particles with connecting lines, reacts to mouse and scroll
// ============================================================================

function initParticles(threeScene, camera, renderer) {
  const IS_MOBILE = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  const PARTICLE_COUNT = IS_MOBILE ? 400 : 2000;

  // Pre-allocate vectors for performance
  const vec3Temp = new THREE.Vector3();
  const color = new THREE.Color();

  // =========================================================================
  // Particle Geometry Setup
  // =========================================================================

  const particlesGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;

    // Random position in a sphere
    const r = Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);

    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);

    // Random velocity
    velocities[i3] = (Math.random() - 0.5) * 0.02;
    velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

    // Color gradient from chrome-2 to chrome-1 based on position
    const t = i / PARTICLE_COUNT;
    colors[i3] = 0.7 + Math.random() * 0.3;
    colors[i3 + 1] = 0.4 + Math.random() * 0.4;
    colors[i3 + 2] = 0.9 + Math.random() * 0.1;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // =========================================================================
  // Points Material (glowing particles with additive blending)
  // =========================================================================

  const pointsMaterial = new THREE.PointsMaterial({
    vertexColors: true,
    size: 0.15,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(particlesGeometry, pointsMaterial);

  // =========================================================================
  // Hierarchy: mouseWrapper > pointsGroup > points
  // =========================================================================

  const mouseWrapper = new THREE.Group();
  const pointsGroup = new THREE.Group();

  mouseWrapper.add(pointsGroup);
  pointsGroup.add(points);
  threeScene.add(mouseWrapper);

  // =========================================================================
  // Line Segments for Particle Connections
  // =========================================================================

  let linesGeometry = new THREE.BufferGeometry();
  let linesMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    linewidth: 1,
  });
  let lines = new THREE.LineSegments(linesGeometry, linesMaterial);
  pointsGroup.add(lines);

  function rebuildConnections() {
    linesGeometry.dispose();
    linesGeometry = new THREE.BufferGeometry();

    const connectionPositions = [];
    const connectionColors = [];
    let connectionCount = 0;
    const maxConnections = 1200;
    const distanceThreshold = 1.5;

    const pos = particlesGeometry.getAttribute('position').array;
    const col = particlesGeometry.getAttribute('color').array;

    // Build connections: check each particle against nearest neighbors
    for (let i = 0; i < PARTICLE_COUNT && connectionCount < maxConnections; i++) {
      const i3 = i * 3;
      const x1 = pos[i3];
      const y1 = pos[i3 + 1];
      const z1 = pos[i3 + 2];

      // Check next 50 particles only (spatial optimization)
      for (let j = i + 1; j < Math.min(i + 50, PARTICLE_COUNT) && connectionCount < maxConnections; j++) {
        const j3 = j * 3;
        const x2 = pos[j3];
        const y2 = pos[j3 + 1];
        const z2 = pos[j3 + 2];

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dz = z2 - z1;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < distanceThreshold) {
          // Fade line based on distance
          const opacity = (1 - dist / distanceThreshold) * 0.6;

          // Add line segment
          connectionPositions.push(x1, y1, z1);
          connectionPositions.push(x2, y2, z2);

          // Line color: interpolate between particle colors
          const c1r = col[i3];
          const c1g = col[i3 + 1];
          const c1b = col[i3 + 2];
          const c2r = col[j3];
          const c2g = col[j3 + 1];
          const c2b = col[j3 + 2];

          connectionColors.push(c1r, c1g, c1b);
          connectionColors.push(c2r, c2g, c2b);

          connectionCount++;
        }
      }
    }

    if (connectionPositions.length > 0) {
      linesGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(connectionPositions), 3));
      linesGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(connectionColors), 3));
    }
  }

  // Initial connection build
  rebuildConnections();

  // =========================================================================
  // Scene Effect Instance (returned object)
  // =========================================================================

  let frameCount = 0;

  return {
    mesh: mouseWrapper,

    gsapTarget: {
      cameraZ: 5,
      rotationBoost: 0,
      opacity: 1,
    },

    tick(elapsed, delta, mouse) {
      frameCount++;

      // Update particle positions (breathing, orbiting)
      const pos = particlesGeometry.getAttribute('position').array;
      const baseRadius = 8;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        pos[i3] += velocities[i3];
        pos[i3 + 1] += velocities[i3 + 1];
        pos[i3 + 2] += velocities[i3 + 2];

        // Wrap particles at bounding sphere
        const x = pos[i3];
        const y = pos[i3 + 1];
        const z = pos[i3 + 2];
        const dist = Math.sqrt(x * x + y * y + z * z);

        if (dist > baseRadius) {
          const scale = baseRadius / dist;
          pos[i3] *= scale;
          pos[i3 + 1] *= scale;
          pos[i3 + 2] *= scale;
        }
      }

      // Breathing oscillation (subtle)
      const breatheScale = 1 + Math.sin(elapsed * 0.4) * 0.01;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        pos[i3] *= breatheScale;
        pos[i3 + 1] *= breatheScale;
        pos[i3 + 2] *= breatheScale;
      }

      particlesGeometry.getAttribute('position').needsUpdate = true;

      // Rebuild connections every 2 frames
      if (frameCount % 2 === 0) {
        rebuildConnections();
      }

      // Ambient rotation accumulates
      pointsGroup.rotation.x += 0.0002;
      pointsGroup.rotation.y += 0.0005;

      // Add rotation boost from scroll
      pointsGroup.rotation.y += this.gsapTarget.rotationBoost * 0.001;

      // Mouse parallax on wrapper
      mouseWrapper.rotation.x += (mouse.y * 0.3 - mouseWrapper.rotation.x) * 0.05;
      mouseWrapper.rotation.y += (mouse.x * 0.3 - mouseWrapper.rotation.y) * 0.05;

      // Apply camera Z from scroll
      camera.position.z = this.gsapTarget.cameraZ;

      // Opacity control
      pointsMaterial.opacity = this.gsapTarget.opacity;
    },

    updateColors(c1, c2, c3) {
      // Rebuild color buffer with new theme colors
      color.set(c1);
      const r1 = color.r;
      const g1 = color.g;
      const b1 = color.b;

      color.set(c2);
      const r2 = color.r;
      const g2 = color.g;
      const b2 = color.b;

      color.set(c3);
      const r3 = color.r;
      const g3 = color.g;
      const b3 = color.b;

      const colorArray = particlesGeometry.getAttribute('color').array;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const t = i / PARTICLE_COUNT;
        const i3 = i * 3;

        // Interpolate between theme colors
        const mix1 = 0.5 + Math.sin(t * Math.PI) * 0.3;
        const mix2 = 0.5 - Math.sin(t * Math.PI) * 0.3;

        colorArray[i3] = r1 * mix1 + r2 * mix2;
        colorArray[i3 + 1] = g1 * mix1 + g2 * mix2;
        colorArray[i3 + 2] = b1 * mix1 + b2 * mix2;
      }

      particlesGeometry.getAttribute('color').needsUpdate = true;
    },

    onResize() {
      // Particle system doesn't need resize handling
    },

    dispose() {
      particlesGeometry.dispose();
      pointsMaterial.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
    },
  };
}

// Register scene factory
window.NP = window.NP || {};
window.NP.scenes = window.NP.scenes || {};
window.NP.scenes.initParticles = initParticles;
