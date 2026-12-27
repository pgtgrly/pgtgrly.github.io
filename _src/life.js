/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The home page's background: Conway's Game of Life in three dimensions.
// The top layer is the current generation; every older generation sinks one step below it,
// so gliders leave staircases and oscillators grow pillars. A tap or pointer movement plants cells.
//
// Source of assets/site/life.js. Rebuild after editing:
//   npx esbuild _src/life.js --bundle --minify --format=esm --outfile=assets/site/life.js
// (with the `three` package available to esbuild).
import {
  Scene, PerspectiveCamera, WebGLRenderer, InstancedMesh, BoxGeometry, MeshLambertMaterial,
  Color, Object3D, Fog, AmbientLight, DirectionalLight, Raycaster, Plane, Vector2, Vector3, Group,
} from 'three';

const canvas = document.querySelector('[data-life]');
const toggle = document.querySelector('[data-life-toggle]');
if (canvas && document.body.classList.contains('has-life')) start();

function start() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const N = small ? 40 : 60;            // cells along each side
  const LAYERS = small ? 12 : 20;       // generations kept on screen
  const H = 0.55;                        // height of one generation
  const TICK = 520;                      // ms per generation
  const BG = new Color('#0f141c');

  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' }); }
  catch { document.body.classList.remove('has-life'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(BG, 1);

  const scene = new Scene();
  scene.fog = new Fog(BG, 40, 92);
  const camera = new PerspectiveCamera(38, 1, 0.1, 200);
  scene.add(new AmbientLight(0xffffff, 0.75));
  const sun = new DirectionalLight(0xfff1e0, 1.8); sun.position.set(-12, 30, 18); scene.add(sun);

  // The life itself
  let cur = new Uint8Array(N * N), nxt = new Uint8Array(N * N);
  const history = [];                    // newest first
  const idx = (x, y) => ((y + N) % N) * N + ((x + N) % N);
  const seed = (density) => { for (let i = 0; i < N * N; i++) cur[i] = Math.random() < density ? 1 : 0; };
  const step = () => {
    let alive = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += cur[idx(x + dx, y + dy)];
      const a = cur[y * N + x];
      const v = (a && (n === 2 || n === 3)) || (!a && n === 3) ? 1 : 0;
      nxt[y * N + x] = v; alive += v;
    }
    [cur, nxt] = [nxt, cur];
    return alive;
  };
  const PATTERNS = [
    [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],              // glider
    [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],              // R-pentomino
    [[0, 1], [1, 1], [2, 1], [1, 0], [3, 0], [0, 2]],      // a small spark
    [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2]],              // glider, other way
  ];
  const plant = (cx, cy) => {
    const p = PATTERNS[(Math.random() * PATTERNS.length) | 0], flip = Math.random() < 0.5;
    for (const [dx, dy] of p) cur[idx(cx + (flip ? -dx : dx), cy + dy)] = 1;
  };

  // Geometry: one mesh for the settled history, one for the newborn top layer that grows in.
  const box = new BoxGeometry(0.86, H * 0.92, 0.86);
  const histMat = new MeshLambertMaterial({ vertexColors: false });
  const topMat = new MeshLambertMaterial();
  const cap = Math.ceil(N * N * LAYERS * 0.42);
  const hist = new InstancedMesh(box, histMat, cap); hist.count = 0;
  const top = new InstancedMesh(box, topMat, N * N); top.count = 0;
  const world = new Group(); world.add(hist); world.add(top); scene.add(world);
  const o = new Object3D(), c = new Color();
  const NEW = new Color('#ff6a2b'), MID = new Color('#4f8a7c'), OLD = new Color('#17262e');
  const ageColor = (L, out) => {
    const t = L / (LAYERS - 1);
    if (t < 0.12) return out.copy(NEW).lerp(MID, t / 0.12);
    return out.copy(MID).lerp(OLD, Math.min(1, (t - 0.12) / 0.5));
  };
  const half = (N - 1) / 2;
  const rebuild = () => {
    let k = 0;
    for (let L = 1; L < history.length && L < LAYERS; L++) {
      const g = history[L]; ageColor(L, c);
      const s = 1 - L * 0.018;
      for (let i = 0; i < N * N; i++) if (g[i]) {
        if (k >= cap) break;
        o.position.set((i % N) - half, -L * H, ((i / N) | 0) - half); o.scale.set(s, 1, s); o.updateMatrix();
        hist.setMatrixAt(k, o.matrix); hist.setColorAt(k, c); k++;
      }
    }
    hist.count = k; hist.instanceMatrix.needsUpdate = true; if (hist.instanceColor) hist.instanceColor.needsUpdate = true;
    let t = 0; const g0 = history[0];
    for (let i = 0; i < N * N; i++) if (g0[i]) { top.setColorAt(t, NEW); t++; }
    top.count = t; if (top.instanceColor) top.instanceColor.needsUpdate = true;
  };
  const placeTop = (grow) => {
    const g0 = history[0]; let t = 0; const s = 0.35 + 0.65 * grow;
    for (let i = 0; i < N * N; i++) if (g0[i]) {
      o.position.set((i % N) - half, 0, ((i / N) | 0) - half); o.scale.set(s, s, s); o.updateMatrix();
      top.setMatrixAt(t, o.matrix); t++;
    }
    top.instanceMatrix.needsUpdate = true;
  };
  const tick = () => {
    const alive = step();
    if (alive < N * N * 0.05) for (let i = 0; i < 3; i++) plant((Math.random() * N) | 0, (Math.random() * N) | 0);
    history.unshift(cur.slice()); if (history.length > LAYERS) history.length = LAYERS;
    rebuild();
  };
  seed(0.24);
  for (let i = 0; i < LAYERS; i++) tick();

  // Camera: a slow orbit, nudged by the pointer.
  const aim = new Vector2(), look = new Vector2();
  let width, height;
  let angle = 0.7;
  const place = () => {
    const r = small ? 50 : 54;
    const a = angle + look.x * 0.25;
    camera.position.set(Math.cos(a) * r, 30 + look.y * 4, Math.sin(a) * r);
    camera.lookAt(0, -LAYERS * H * 0.35, 0);
    // keep the towers to the right of the text on wide screens
    const wide = width > 900;
    camera.setViewOffset(width, height, wide ? -width * 0.24 : 0, wide ? 0 : height * 0.24, width, height);
  };
  const size = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    place();
  };
  size();

  // Wait for a click on touch screens so that a scroll never plants cells.
  const ray = new Raycaster(), plane = new Plane(new Vector3(0, 1, 0), 0), hit = new Vector3(), ndc = new Vector2();
  let lastPlant = 0;
  const plantAt = (e) => {
    if (e.target.closest('a, button')) return;
    const moving = e.type === 'pointermove';
    if (moving && (paused || e.pointerType !== 'mouse')) return;
    const { left, top } = canvas.getBoundingClientRect();
    ndc.set((e.clientX - left) / width * 2 - 1, 1 - (e.clientY - top) / height * 2);
    if (moving) aim.set(ndc.x, -ndc.y);
    const now = performance.now();
    if (moving && now - lastPlant < 140) return;
    ray.setFromCamera(ndc, camera);
    plane.constant = -world.position.y;
    if (!ray.ray.intersectPlane(plane, hit)) return;
    const gx = Math.round(hit.x + half), gy = Math.round(hit.z + half);
    if (gx < -2 || gx >= N + 2 || gy < -2 || gy >= N + 2) return;
    plant(gx, gy);
    lastPlant = now;
    if (!moving) {
      // A tap has an immediate result, even on a still page.
      history[0].set(cur);
      rebuild();
      placeTop(1);
      renderer.render(scene, camera);
    }
  };
  addEventListener('pointermove', plantAt, { passive: true });
  addEventListener('click', plantAt);

  let paused = still, visible = true, last = performance.now(), acc = 0, raf = 0;
  const frame = now => {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    if (!paused) {
      acc += dt;
      if (acc >= TICK) { acc %= TICK; tick(); }
      const p = acc / TICK;
      world.position.y = -p * H;             // the stack sinks as the next generation forms
      placeTop(1 - Math.pow(1 - Math.min(1, p * 2.2), 3));
      angle += dt * 0.00005;
    }
    look.lerp(aim, 0.04); place();
    renderer.render(scene, camera);
    if (!paused && visible) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  placeTop(1); renderer.render(scene, camera);
  if (!paused) run();
  new ResizeObserver(() => {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    size();
    if (paused) renderer.render(scene, camera);
  }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !paused) run(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !paused) run(); });

  if (toggle) {
    const label = () => { toggle.textContent = paused ? 'Play life' : 'Pause life'; };
    label();
    toggle.parentElement.hidden = false;
    toggle.addEventListener('click', () => { paused = !paused; label(); if (!paused) run(); });
  }
}
