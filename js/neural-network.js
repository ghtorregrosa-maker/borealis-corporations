import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js";

/*
 * Borealis Render source parity:
 * This is a framework-free mount of components/NeuralNetwork3D.tsx.
 * Geometry, materials, lighting, camera, particle density, orbit speeds and
 * pointer response intentionally match the Render component.
 */
function mountNeuralNetwork(host) {
  if (!host || host.dataset.neuralMounted === "true") return () => {};
  host.dataset.neuralMounted = "true";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compact = window.matchMedia("(max-width: 680px)").matches;
  let frame = 0;
  let disposed = false;
  let pageVisible = !document.hidden;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0, 0, compact ? 7.6 : 6.1);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !compact,
      powerPreference: "low-power",
      stencil: false,
      depth: true
    });
  } catch (error) {
    host.dataset.neuralFallback = "true";
    host.dataset.neuralError = "webgl-unavailable";
    console.warn("[Borealis] WebGL no está disponible; se muestra el recurso visual de respaldo.", error);
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = "neural-webgl-canvas";
  renderer.domElement.setAttribute("aria-label", "Núcleo neuronal tridimensional interactivo");
  renderer.domElement.setAttribute("role", "img");
  host.appendChild(renderer.domElement);

  const root = new THREE.Group();
  scene.add(root);

  const ambient = new THREE.AmbientLight(0x4ab8ff, 1.25);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(0x008cff, 30, 14);
  keyLight.position.set(2.6, 2.1, 3.2);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x286dff, 24, 13);
  rimLight.position.set(-3, -1.2, -2.5);
  scene.add(rimLight);

  const coreGeometry = new THREE.IcosahedronGeometry(0.78, 4);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x071b36,
    metalness: 0.72,
    roughness: 0.19,
    transmission: 0.12,
    thickness: 1.1,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    emissive: 0x003c83,
    emissiveIntensity: 0.85
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  root.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.91, 2),
    new THREE.MeshBasicMaterial({
      color: 0xbfeaff,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    })
  );
  root.add(wire);

  const innerGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0x168fff,
      transparent: true,
      opacity: 0.12
    })
  );
  root.add(innerGlow);

  const rings = [];
  const ringSpecs = [
    { radius: 1.36, tube: 0.009, color: 0x00b7ff, x: 1.05, y: 0.18, z: 0.22, speed: 0.16 },
    { radius: 1.62, tube: 0.006, color: 0x246bff, x: 0.35, y: 1.22, z: -0.35, speed: -0.11 },
    { radius: 1.14, tube: 0.005, color: 0x168dff, x: 1.48, y: 0.72, z: 0.82, speed: 0.22 }
  ];
  ringSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, spec.tube, 8, 180),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.64
      })
    );
    ring.rotation.set(spec.x, spec.y, spec.z);
    ring.userData.speed = spec.speed;
    root.add(ring);
    rings.push(ring);
  });

  const count = compact ? 82 : 156;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const points = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    const point = new THREE.Vector3(
      Math.cos(angle) * radius * 2.05,
      y * 2.05,
      Math.sin(angle) * radius * 1.15
    );
    points.push(point);
    positions.set([point.x, point.y, point.z], i * 3);
    phases[i] = Math.random() * Math.PI * 2;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMaterial = new THREE.PointsMaterial({
    color: 0x00b7ff,
    size: compact ? 0.045 : 0.052,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  root.add(particles);

  const edgeVertices = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (points[i].distanceToSquared(points[j]) < 0.43) {
        edgeVertices.push(
          points[i].x, points[i].y, points[i].z,
          points[j].x, points[j].y, points[j].z
        );
      }
    }
  }

  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(edgeVertices, 3)
  );
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x007bff,
    transparent: true,
    opacity: compact ? 0.15 : 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  root.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(2.18, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0x0057d8,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.035
    })
  );
  root.add(halo);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (event) => {
    pointer.targetX = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.72;
    pointer.targetY = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.5;
  };
  const onPointerLeave = () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("blur", onPointerLeave);

  const resize = new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight) return;
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight, false);
  });
  resize.observe(host);
  camera.aspect = Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight), false);

  const clock = new THREE.Clock();
  const draw = () => {
    if (disposed || !pageVisible) return;
    const delta = Math.min(clock.getDelta(), 0.04);
    const elapsed = clock.elapsedTime;
    pointer.x += (pointer.targetX - pointer.x) * 0.035;
    pointer.y += (pointer.targetY - pointer.y) * 0.035;

    if (!reducedMotion) {
      root.rotation.y += delta * 0.075;
      root.rotation.x += (-pointer.y * 0.2 - root.rotation.x) * 0.025;
      root.rotation.z += (pointer.x * 0.1 - root.rotation.z) * 0.025;
      core.rotation.set(elapsed * 0.08, elapsed * 0.15, elapsed * 0.05);
      wire.rotation.set(-elapsed * 0.07, elapsed * 0.1, -elapsed * 0.045);
      rings.forEach((ring) => {
        ring.rotation.y += delta * Number(ring.userData.speed);
      });
      innerGlow.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.055);
      particles.rotation.y = -root.rotation.y * 0.35;
    }

    keyLight.position.x = 2.6 + pointer.x * 1.2;
    keyLight.position.y = 2.1 + pointer.y;
    renderer.render(scene, camera);

    if (!reducedMotion) frame = window.requestAnimationFrame(draw);
  };

  const onVisibilityChange = () => {
    pageVisible = !document.hidden;
    if (!pageVisible) {
      window.cancelAnimationFrame(frame);
    } else if (!reducedMotion) {
      frame = window.requestAnimationFrame(draw);
    } else {
      draw();
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  draw();
  host.dataset.neuralReady = "true";
  host.dataset.neuralEngine = "three@0.186.1";

  return () => {
    disposed = true;
    window.cancelAnimationFrame(frame);
    resize.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("blur", onPointerLeave);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}

const mounts = [];
function initialise() {
  document.querySelectorAll("[data-neural-network]").forEach((host) => {
    mounts.push(mountNeuralNetwork(host));
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialise, { once: true });
} else {
  initialise();
}
window.addEventListener("pagehide", () => mounts.forEach((dispose) => dispose()), { once: true });
