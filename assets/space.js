// The space the page travels through: glossy shapes, dust and the Boolean Axis cube,
// with the camera's depth tied to the scroll position. three.js r170 (MIT, assets/vendor).
import * as THREE from './vendor/three.module.min.js';

const STEP = 30;                       // world units between two stops
const BRAND = [0xb026ff, 0x22d8f0, 0xff2a7a, 0xffc94d, 0xff7a59, 0x6a5cff, 0xf4f1ff];

export function createSpace(canvas, stops) {
  const small = innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0d0828, 0.028);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);

  // --- an environment for reflections, built from a small studio scene (no addons needed) ---
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  const skyGeo = new THREE.SphereGeometry(50, 32, 16);
  const cols = [];
  const pos = skyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;                         // -1 bottom .. 1 top
    const c = new THREE.Color().lerpColors(new THREE.Color(0x120a30), new THREE.Color(0x3a2a7a), (y + 1) / 2);
    cols.push(c.r, c.g, c.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  studio.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (color, x, y, z, w, h, k = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(0xffffff, 0, 40, 0, 40, 40, 2.2);               // soft top light
  panel(0xffffff, -38, 10, 20, 14, 30, 1.4);            // key strip
  panel(0x22d8f0, 40, 0, -10, 18, 26, 1.6);
  panel(0xff2a7a, -30, -8, -30, 20, 20, 1.4);
  panel(0xb026ff, 20, -20, 35, 24, 16, 1.4);
  scene.environment = pmrem.fromScene(studio, 0.035).texture;

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 10, 8); scene.add(key);
  scene.add(new THREE.AmbientLight(0x6a5cff, 0.25));

  // --- glossy shapes along the tunnel, kept clear of the centre where the content travels ---
  const geos = [
    new THREE.SphereGeometry(1, 48, 32),
    new THREE.TorusGeometry(0.9, 0.34, 32, 96),
    new THREE.CapsuleGeometry(0.55, 1.1, 10, 28),
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.BoxGeometry(1.4, 1.4, 1.4, 1, 1, 1),
    new THREE.TorusKnotGeometry(0.7, 0.24, 160, 24),
    new THREE.OctahedronGeometry(1, 0),
  ];
  const mats = BRAND.map(c => new THREE.MeshPhysicalMaterial({
    color: c, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.25,
  }));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transmission: small ? 0 : 0.9,
    thickness: 1.2, ior: 1.35, transparent: small, opacity: small ? 0.35 : 1, envMapIntensity: 1.4 });
  const rand = mulberry32(20261204);
  const shapes = [];
  const zEnd = -(stops - 1) * STEP - 70;
  const count = small ? 70 : 110;
  for (let i = 0; i < count; i++) {
    const g = geos[(rand() * geos.length) | 0];
    const m = rand() < 0.12 ? glass : mats[(rand() * mats.length) | 0];
    const mesh = new THREE.Mesh(g, m);
    const ang = rand() * Math.PI * 2;
    const r = 6.5 + Math.pow(rand(), 0.7) * 18;
    mesh.position.set(Math.cos(ang) * r * 1.35, Math.sin(ang) * r * 0.8, 14 + rand() * (zEnd - 14));
    const s = 0.35 + rand() * 1.4;
    mesh.scale.setScalar(s);
    mesh.rotation.set(rand() * 6, rand() * 6, rand() * 6);
    mesh.userData = { spin: new THREE.Vector3((rand() - .5) * .5, (rand() - .5) * .5, (rand() - .5) * .3),
                      bob: rand() * 6.28, base: mesh.position.y };
    scene.add(mesh); shapes.push(mesh);
  }

  // --- dust: a long field of soft points ---
  const dustN = small ? 1800 : 3600;
  const dp = new Float32Array(dustN * 3), dc = new Float32Array(dustN * 3);
  const tint = [new THREE.Color(0xffffff), new THREE.Color(0xc48bff), new THREE.Color(0x7ef3ff), new THREE.Color(0xff9fc6)];
  for (let i = 0; i < dustN; i++) {
    const ang = rand() * Math.PI * 2, r = 1.5 + rand() * 45;
    dp[i * 3] = Math.cos(ang) * r; dp[i * 3 + 1] = Math.sin(ang) * r * 0.7; dp[i * 3 + 2] = 20 + rand() * (zEnd - 40);
    const c = tint[(rand() * tint.length) | 0]; dc[i * 3] = c.r; dc[i * 3 + 1] = c.g; dc[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dc, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.11, map: dotTexture(), vertexColors: true, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  scene.add(dust);

  // --- the Boolean Axis cube, waiting at the start of the journey ---
  const cube = brandCube();
  cube.position.set(0, small ? 2.6 : 2.1, 0);
  cube.scale.setScalar(small ? 1.05 : 1.25);
  scene.add(cube);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(0xb026ff), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }));
  halo.scale.setScalar(9); halo.position.copy(cube.position).add(new THREE.Vector3(0, 0, -2)); scene.add(halo);

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  });

  const clock = new THREE.Clock();
  let lastT = 0;
  return {
    render(t, pos, mx, my) {
      const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
      const vel = (t - lastT) / Math.max(dt, 1e-3); lastT = t;
      // The camera glides on the raw scroll (so motion never stalls) along a gentle curve.
      const z = 12 - t * STEP;
      camera.position.set(Math.sin(t * 0.8) * 1.4 + mx * 2.2, Math.cos(t * 0.6) * 0.6 - my * 1.4, z);
      camera.lookAt(Math.sin((t + .3) * 0.8) * 1.4 + mx * 0.8, Math.cos((t + .3) * 0.6) * 0.6 - my * 0.5, z - 20);
      camera.fov = 55 + Math.min(14, Math.abs(vel) * 6);     // a little warp when travelling fast
      camera.updateProjectionMatrix();

      for (const s of shapes) {
        const u = s.userData;
        s.rotation.x += u.spin.x * dt; s.rotation.y += u.spin.y * dt; s.rotation.z += u.spin.z * dt;
        s.position.y = u.base + Math.sin(time * .6 + u.bob) * .35;
      }
      dust.rotation.z = time * 0.01;
      const k = cube.userData.spin;
      k.rotation.y = -Math.PI / 4 + Math.sin(time * .5) * .32 + mx * .5;
      cube.rotation.x = 0.58 + my * .25 + Math.sin(time * .4) * .05;
      // The cube rides ahead of the camera at first, then drifts up and back like the hero text.
      const lead = Math.min(t, 1.6);
      cube.position.set(-lead * lead * 4.5, (small ? 2.6 : 2.1) + Math.sin(time * .9) * .12 + lead * 3.2, z - 12 - lead * 14);
      halo.position.set(cube.position.x, cube.position.y, cube.position.z - 2);
      const fade = Math.max(0, 1 - lead / 1.4);
      cube.visible = fade > 0.01;
      for (const m of cube.userData.mats) { m.opacity = fade; }
      halo.material.opacity = (.45 + Math.sin(time * 1.3) * .1) * fade;
      renderer.render(scene, camera);
    },
  };
}

// A cube with the 0 (cyan) and 1 (pink) faces toward the viewer and violet on top.
function brandCube() {
  const face = (top, bottom, glyph) => {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 506);
    if (glyph === '0') { g.strokeStyle = '#fff'; g.lineWidth = 42; roundRect(g, 196, 120, 120, 272, 60); g.stroke(); }
    if (glyph === '1') { g.strokeStyle = '#fff'; g.lineWidth = 42; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(206, 180); g.lineTo(276, 128); g.lineTo(276, 392); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
  };
  const mat = map => new THREE.MeshPhysicalMaterial({ map, transparent: true, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .32,
    roughness: .18, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.2 });
  const pink = face('#ff7ab0', '#c4004a', '1'), cyan = face('#6ff2ff', '#0070d0', '0'), violet = face('#d9a6ff', '#7a1fe0', '');
  const plainP = face('#ff7ab0', '#c4004a', ''), plainC = face('#6ff2ff', '#0070d0', '');
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z
  const mats = [mat(pink), mat(plainP), mat(violet), mat(violet), mat(cyan), mat(plainC)];
  const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mats);
  const group = new THREE.Group(); group.add(box);
  group.userData.spin = box; group.userData.mats = mats;
  return group;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function dotTexture(color = 0xffffff) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const col = new THREE.Color(color);
  const rgb = `${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0}`;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.35, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
