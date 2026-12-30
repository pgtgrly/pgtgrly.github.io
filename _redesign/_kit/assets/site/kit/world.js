/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tour. Scrolling moves one camera through one world; the world goes on whether or not you are looking.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng } from './shape.js';
import { Look } from './look.js';
import { paced } from '../surface.js';
import { frameBudget } from '../visible.js';
import { afterTurn, bookmark, fitLabels, holdApp, leaveScene } from '../reader.js';

const BASE = {
  sun: [215, 38],
  sunC: [1, 0.91, 0.78],
  sunI: 4.2,
  zen: [0.12, 0.28, 0.6],
  hor: [0.7, 0.8, 0.9],
  low: [0.2, 0.18, 0.15],
  disc: [12, 11, 9],
  glow: [0.5, 0.4, 0.25],
  cloud: [0.45, 1, 0.004, 1],
  cloudC: [1, 1, 1],
  cloudD: [0.5, 0.55, 0.62],
  stars: 0,
  moon: [0, 0, 0],
  moonD: [-0.4, 0.5, -0.75],
  env: 0.8,
  fog: [0.6, 0.7, 0.8, 0],
  fogBase: 0,
  fogFall: 0.05,
  fogSun: 0.5,
  fogSky: 400,
  sunFog: [1, 0.85, 0.65],
  ao: [1, 1, 80],
  rays: 0,
  sat: 1.07,
  warm: 0,
  vignette: 1,
  bloom: 1,
  lift: 0,
  shade: [1, 1, 1],
  tint: [1, 1, 1],
  grain: 0.03,
};
const q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function lane(keys) {
  // smooth through every key, without overshooting. A key is [stop, ...numbers]
  const n = keys.length,
    U = keys.map((k) => k[0]),
    flat = keys.map((k) => k[1]),
    m = flat.map((f, i) =>
      f.map((v, j) => {
        if (!i || i === n - 1) return 0;
        const a = (v - flat[i - 1][j]) / (U[i] - U[i - 1]),
          b = (flat[i + 1][j] - v) / (U[i + 1] - U[i]);
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
      }),
    );
  return (u, out) => {
    if (n === 1) {
      for (let j = 0; j < flat[0].length; j++) out[j] = flat[0][j];
      return out;
    }
    let i = 0;
    while (i < n - 2 && u > U[i + 1]) i++;
    const h = U[i + 1] - U[i],
      t = clamp((u - U[i]) / h),
      t2 = t * t,
      t3 = t2 * t,
      a = 2 * t3 - 3 * t2 + 1,
      b = t3 - 2 * t2 + t,
      c = 1 - a,
      d = t3 - t2;
    for (let j = 0; j < flat[i].length; j++)
      out[j] = flat[i][j] * a + m[i][j] * h * b + flat[i + 1][j] * c + m[i + 1][j] * h * d;
    return out;
  };
}
const blend = (a, b, k) =>
  Array.isArray(a)
    ? a.map((v, i) => mix(v, b[i], k))
    : typeof a === 'number'
      ? mix(a, b, k)
      : k < 0.5
        ? a
        : b;

/* start(plan): plan is
   routes: [{ from, to, up?, keys: [[stop, [stand], [look at], lens angle, blur, exposure, shadow reach], ...] }]  the camera cuts between routes, hidden by haze if haze: true
   light:  [[stop, { any of BASE }], ...]       each hour builds on the one before
   *build(w)                                     yield 'open' when the first view is ready, yield a number when everything up to that stop is
   tick(w, dt, u), tap(w, ray, u), log(w, u) -> [text, text], band: { u, word, pos, look, fov }                                                       */
export async function start(plan) {
  const root = document.documentElement,
    canvas = document.querySelector('.world'),
    band = canvas.dataset.world === 'band',
    word = canvas.dataset.word || '',
    still = q.has('still') || reduced,
    pinned = q.has('u'),
    phone = Math.min(innerWidth, innerHeight) < 560;
  let pin = pinned ? +q.get('u') : null,
    W = 0,
    H = 0,
    u = 0,
    seen = -9,
    tops = [],
    shift = 0,
    lift = 0,
    ready = false,
    built = false,
    upTo = 0;
  const look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1, plan.near || 0.06, plan.far || 900);
  look.lens = { ...look.lens, ...plan.lens };
  const controller = new AbortController(),
    { signal } = controller;
  const gl = look.r.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    ); // no graphics card: start small
  // A quiet page still has to redraw when the reader scrolls or changes
  // apps. Keep the text at native resolution and cap the software canvas.
  const software = soft && !q.has('still') && !q.has('fine');
  if (software && !pinned) {
    if (reduced) look.pixels = 560000;
    else look.scale = 0.42;
  }
  look.samples = software ? 0 : phone ? 2 : 4;
  if (plan.sky !== false) scene.add(look.sky(plan.sky || {}));
  else look.sky({});
  const sun = new T.DirectionalLight('#fff', 4),
    aim = new T.Object3D(),
    SM = Math.min(look.low ? 768 : software ? 1024 : Infinity, phone ? 1024 : plan.shadow || 2048);
  sun.castShadow = plan.shadows !== false;
  sun.shadow.mapSize.set(SM, SM);
  sun.shadow.bias = -0.0004;
  sun.target = aim;
  scene.add(sun, aim);
  const w = {
    T,
    signal,
    plan,
    look,
    scene,
    cam,
    sun,
    canvas,
    still,
    phone,
    soft,
    band,
    word,
    narrow: innerWidth < innerHeight * 0.9,
    u: 0,
    t: 0,
    at: 0,
    light: { ...BASE },
    wind: { value: 0 },
    time: { value: 0 },
    rand: rng(plan.seed || 7),
    parts: [],
    pre: [],
    mouse: { x: 0, y: 0, px: 0, py: 0, on: false, idle: 9 },
    stage: scene,
    detail: phone ? 0.55 : 1, // a rough measure of how much to make
    part(p) {
      p = { from: -9, to: 99, group: new T.Group(), ...p };
      p.group.visible = false;
      (p.into || scene).add(p.group);
      w.parts.push(p);
      return p;
    }, // something that only exists for part of the route
    every(f) {
      w.parts.push({ from: -9, to: 99, update: f });
    },
    ray: (x = w.mouse.x, y = w.mouse.y) => {
      ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
      caster.setFromCamera(ndc, cam);
      return caster.ray;
    },
    hit(objs, ray = w.ray()) {
      caster.ray.copy(ray);
      return caster.intersectObjects([].concat(objs), true)[0];
    },
    floor(ray, y = 0, out = new T.Vector3()) {
      flat.constant = -y;
      return ray.intersectPlane(flat, out);
    },
    pointing: () => w.mouse.on && w.mouse.idle < 2.5,
    shake: 0,
    goto: null,
  };
  const caster = new T.Raycaster(),
    ndc = new T.Vector2(),
    flat = new T.Plane(new T.Vector3(0, 1, 0), 0);

  /* where are we */
  const stops = [...document.querySelectorAll('.stop')],
    side = stops.map((s) => (s.dataset.side === 'left' ? 1 : s.dataset.side === 'right' ? -1 : 0)),
    names = stops.map((s) => s.dataset.stop);
  w.stops = names;
  w.stop = (n) => names.indexOf(n);
  const measure = () => {
    if (signal.aborted) return;
    const y = scrollY;
    tops = stops.map((s) => s.getBoundingClientRect().top + y);
    if (stops.length) tops.push(tops.at(-1) + stops.at(-1).offsetHeight);
    fitLabels();
  };
  // A scene that changes a section's height on rotation can refresh
  // the stop offsets as soon as it has measured its new sign.
  w.measure = measure;
  const where = () => {
      const y = scrollY;
      if (!stops.length) return clamp(y / Math.max(1, root.scrollHeight - innerHeight));
      let i = 0;
      while (i < stops.length - 1 && y >= tops[i + 1]) i++;
      return i + clamp((y - tops[i]) / (tops[i + 1] - tops[i] || 1));
    },
    TURN = 0.3,
    along = (p) => (p < 1 ? p * (1 - TURN) : p - TURN); // a label is centred at about .3 of the way through its stop
  const pageY = (v) => {
    if (!stops.length) return plan.scrollFor ? plan.scrollFor(v) : v * (root.scrollHeight - innerHeight);
    const p = v < 1 - TURN ? v / (1 - TURN) : v + TURN,
      i = Math.min(stops.length - 1, Math.floor(p));
    return tops[i] + (tops[i + 1] - tops[i]) * (p - i);
  };
  w.scrollFor = (v) => pageY(plan.page ? plan.page(v) : v);
  let reading;
  const place = () => {
    if (band) return plan.band?.u ?? 0;
    const v = pin ?? (plan.place ? plan.place(w) : stops.length ? along(where()) : where());
    if (pin == null) reading = plan.place ? along(where()) : v;
    const s =
      reduced && pin == null
        ? plan.place || !stops.length
          ? v
          : Math.min(Math.round(v), stops.length - 1)
        : v;
    // A long sign may still need to scroll within a stationary stop.
    return pin == null && plan.at ? plan.at(s, v) : s;
  }; // with reduced motion the camera cuts from stop to stop
  const fit = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    // Keep the fractional place in the page. After a turn the old scroll
    // offset can already be clamped to the end of the shorter document.
    const turning = ready && !pinned && !band && stops.length && w.W !== W;
    const changed = w.W !== W || w.H !== H;
    w.W = W;
    w.H = H;
    look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    cam.aspect = W / H;
    measure();
    // A still camera takes a single picture after rotation. Refit any
    // scenery that depends on the new page before choosing that view.
    if (changed) {
      const next = w.onSize?.(turning ? reading : undefined);
      if (turning && reading != null) {
        const target = pageY(next ?? reading);
        const section = stops[Math.round(reading)];
        const top = next == null ? afterTurn(target, section, undefined, plan.bounds) : target;
        scrollTo({ top, behavior: 'instant' });
      }
    }
  };
  for (const r of plan.routes)
    r.go = lane(
      r.keys.map((k) => [k[0], [...k[1], ...k[2], k[3] ?? 32, k[4] ?? 0.4, k[5] ?? 1, k[6] ?? 30]]),
    );

  /* the hour */
  let prior = {};
  const hours = plan.light.map(([at, o]) => [at, (prior = { ...BASE, ...prior, ...o })]),
    S = look.skyU,
    dir = (w.dir = new T.Vector3());
  function hour(u) {
    let i = 0;
    while (i < hours.length - 2 && u > hours[i + 1][0]) i++;
    const a = hours[i],
      b = hours[Math.min(i + 1, hours.length - 1)],
      k = a === b ? 0 : smooth(a[0], b[0], u),
      L = w.light,
      cut = b[1].cut ? (u < b[0] ? 0 : 1) : k;
    for (const n in b[1]) L[n] = blend(a[1][n], b[1][n], cut);
    const az = (L.sun[0] * Math.PI) / 180,
      el = (L.sun[1] * Math.PI) / 180;
    dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    S.uSun.value.copy(dir);
    for (const [n, v] of [
      ['uZen', 'zen'],
      ['uHor', 'hor'],
      ['uLow', 'low'],
      ['uDisc', 'disc'],
      ['uGlow', 'glow'],
      ['uCloud', 'cloud'],
      ['uCloudC', 'cloudC'],
      ['uCloudD', 'cloudD'],
      ['uMoon', 'moon'],
      ['uMoonD', 'moonD'],
    ])
      S[n].value.set(...L[v]);
    S.uStars.value = L.stars;
    S.uTime.value = w.t;
    const e = Math.round(cut * 3) / 3,
      key = i + ':' + e.toFixed(2);
    if (scene.environment !== look.envs.get(key)?.texture || !scene.environment) {
      scene.environment = look.envFor(key);
    }
    scene.environmentIntensity = L.env;
    const l = look.lens;
    for (const [n, v] of [
      ['fog', 'fog'],
      ['fogBase', 'fogBase'],
      ['fogFall', 'fogFall'],
      ['fogSun', 'fogSun'],
      ['fogSky', 'fogSky'],
      ['ao', 'ao'],
      ['rays', 'rays'],
      ['sat', 'sat'],
      ['warm', 'warm'],
      ['vignette', 'vignette'],
      ['glow', 'bloom'],
      ['lift', 'lift'],
      ['low', 'shade'],
      ['high', 'tint'],
      ['grain', 'grain'],
    ])
      l[n] = L[v];
    look.U.uSunD.value.copy(dir);
    look.U.uSunC.value.set(...L.sunFog);
    sun.color.setRGB(...L.sunC);
    sun.intensity = L.sunI;
    sun.visible = L.sunI > 0.001;
  }

  // Which programs the card needs depends on the light. A scene that sets its first hour early can send them off early too.
  w.hour = () => hour(place());

  const pose = new Array(10).fill(0),
    P = (w.P = new T.Vector3()),
    A = (w.A = new T.Vector3());
  function shoot(u, dt) {
    const r = plan.routes.find((r) => u >= (r.from ?? -99) && u < (r.to ?? 99)) || plan.routes.at(-1);
    r.go(u, pose);
    P.set(pose[0], pose[1], pose[2]);
    A.set(pose[3], pose[4], pose[5]);
    let fov = pose[6];
    const tall = W / H < 0.9 && !band;
    w.route = r;
    if (band && plan.band) {
      if (plan.band.pos) P.set(...plan.band.pos);
      if (plan.band.look) A.set(...plan.band.look);
      if (plan.band.fov) fov = plan.band.fov;
    }
    if (tall)
      fov = Math.min(
        72,
        (2 *
          Math.atan(Math.tan((fov * Math.PI) / 360) * mix(u < 0.5 ? 1 : 1.2, 1.7, smooth(0.55, 0.9, u))) *
          180) /
          Math.PI,
      );
    if (plan.title && u < 0.6) {
      const b = plan.title(w),
        t = Math.tan((fov * Math.PI) / 360),
        d = P.distanceTo(A),
        k = Math.max((b.w * 1.12) / 2 / ((t * W) / H), (b.h * 1.5 * 0.5) / t) / d;
      if (k > 1 || word)
        P.sub(A)
          .multiplyScalar(mix(k, 1, smooth(0.1, 0.6, u)))
          .add(A);
    } // stand far enough back to read the name
    plan.camera?.(w, P, A, u, dt, pose);
    fov = plan.fov?.(w, fov, u) ?? fov;
    const sway = still ? 0 : (plan.sway ?? 1),
      d = P.distanceTo(A),
      t = w.t,
      j = still ? 0 : w.shake;
    w.shake *= Math.exp(-dt * 3);
    P.x += d * (sway * 0.004 * Math.sin(t * 0.43) + j * 0.02 * Math.sin(t * 47));
    P.y += d * (sway * 0.004 * Math.sin(t * 0.57 + 1) + j * 0.02 * Math.sin(t * 53 + 1));
    if (plan.above) P.y = Math.max(P.y, plan.above(P.x, P.z, u));
    cam.position.copy(P);
    cam.up.set(0, 1, 0);
    cam.lookAt(A);
    cam.rotateZ(sway * 0.003 * Math.sin(t * 0.31) + (w.roll || 0));
    cam.fov = fov;
    w.dist = d;
    const k = Math.round(u),
      near = clamp(1.25 - Math.abs(u - k - 0.08) * 2.6),
      want = near * (side[clamp(k, 0, side.length - 1)] || 0),
      labelled = k > 0 && !band ? near : 0,
      e = still || seen < -1 ? 1 : Math.min(1, dt * 3);
    shift += ((tall ? 0 : want * (plan.shift ?? 0.15)) - shift) * e;
    lift += ((tall ? labelled * 0.17 : 0) - lift) * e;
    {
      const o = plan.offset?.(w, u, tall, shift, lift) || [0, 0]; // added to how far the subject already stands to the side, and up
      cam.setViewOffset(W, H, (-shift - o[0]) * W, (lift + o[1]) * H, W, H);
    }
    cam.updateMatrixWorld(); // move the subject out from behind the label
    const rad = pose[9],
      c = sun.shadow.camera,
      far = plan.sunFar || Math.max(120, rad * 3.4);
    aim.position.copy(A);
    sun.position
      .copy(dir)
      .multiplyScalar(far * 0.5)
      .add(A);
    if (c.right !== rad) {
      Object.assign(c, { left: -rad, right: rad, top: rad, bottom: -rad, near: 1, far });
      c.updateProjectionMatrix();
    }
    sun.shadow.normalBias = rad * 0.0012;
    look.lens.focus = plan.focus ? (plan.focus(w, u, d) ?? d) : d;
    look.lens.blur = pose[7];
    look.lens.exposure = pose[8];
    let hz = 0;
    for (const r of plan.routes)
      if (r.haze && r.from != null)
        hz = Math.max(hz, smooth(r.from - 0.14, r.from - 0.01, u) * smooth(r.from + 0.14, r.from + 0.02, u));
    look.lens.haze = hz;
  }

  /* A tap can get a reaction. The browser owns the entire gesture until then. */
  const m = w.mouse;
  addEventListener(
    'click',
    (e) => {
      if (!ready || e.target.closest?.('a, button, summary, .label')) return;
      m.x = e.clientX;
      m.y = e.clientY + (band ? scrollY : 0);
      m.px = (m.x / W) * 2 - 1;
      m.py = clamp((m.y / H) * 2 - 1, -1, 1);
      m.on = true;
      m.idle = 0;
      tap(e.clientX, e.clientY);
      if (still && pin == null) run(12);
    },
    { signal },
  );
  const tap = (x, y) => {
    const r = w.ray(x, y);
    for (const p of w.parts) if (p.tap && u >= p.from && u < p.to && p.tap(r, u) === true) return;
    plan.tap?.(w, r, u);
  };

  /* every frame */
  let last = 0,
    slow = 0,
    logged = -1;
  const log = document.querySelector('.log'),
    a1 = document.querySelector('[data-age]'),
    a2 = document.querySelector('[data-count]'),
    waiting = (u) => !built && !band && u > upTo + 0.55;
  function tick(dt, blind, elapsed = dt) {
    const target = place();
    // Follow the scroll over the time that actually elapsed. The smaller
    // step used by water and cloth keeps their solvers stable under load.
    u = seen < -1 || still ? target : u + (target - u) * (1 - Math.exp(-7.5 * elapsed));
    if (Math.abs(target - u) > 1.6) u = target;
    w.u = u;
    look.time += dt;
    w.t += dt;
    w.wind.value = w.time.value = w.t;
    m.idle += dt;
    if (m.idle >= 2.5) m.on = false;
    hour(u);
    shoot(u, dt);
    seen = u;
    for (const p of w.parts) {
      const on = u >= p.from && u < p.to;
      if (p.group) p.group.visible = on;
      if (on || p.always) p.update?.(dt, u, w.t);
    }
    plan.tick?.(w, dt, u);
    // Behind the loader nobody sees the picture, and the time is better spent on what is still being made
    if (blind || (!still && window.loading?.busy)) return;
    scene.updateMatrixWorld();
    for (const f of w.pre) f(dt);
    canvas.classList.toggle('wait', waiting(u));
    look.render(scene, cam);
    if (log && plan.log && w.t - logged > 0.3) {
      logged = w.t;
      const [x, y] = plan.log(w, u);
      a1.textContent = x || '';
      a2.textContent = y || '';
      log.classList.toggle('on', u > 0.25 && !!(x || y));
    }
  }
  function adapt(raw) {
    if (still || document.hidden || window.loading?.busy || (!built && raw < 0.12)) return;
    raw = Math.min(raw, 0.5);
    if (raw > (look.low ? 1 / 24 : 1 / 38)) {
      slow += raw;
    } else {
      slow = Math.max(0, slow - raw * 0.5);
    }
    if (slow > 1.3 && look.scale > 0.42) {
      slow = -1;
      look.scale = Math.max(0.42, look.scale * 0.8);
      if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
      fit();
    }
  }
  let active = null,
    queued = null,
    building = null,
    timer = null;
  const budget = !still && !pinned ? frameBudget() : null;
  const visible = () => !signal.aborted && !document.hidden && !(band && scrollY > H + 40);
  const wake = () => {
    if (!visible()) {
      if (active !== null) cancelAnimationFrame(active);
      paint.cancel();
      active = null;
    } else if (ready && !still && active === null) {
      last = performance.now();
      active = requestAnimationFrame((now) => frame(now, true));
    }
  };
  const paint = paced(gl, (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    adapt(raw);
    tick(Math.min(0.05, raw), false, raw);
    if (canvas.style.opacity) canvas.style.opacity = '';
    if (root.classList.contains('developing')) root.classList.replace('developing', 'drawn');
  });
  function frame(now, first = false) {
    active = null;
    if (!visible()) return;
    if (!budget || budget.due(now, first || !built ? null : last)) paint(now);
    active = requestAnimationFrame(frame);
  }

  /* making it, a slice at a time */
  let whole;
  const all = new Promise((go) => (whole = go)); // the page isn't let go before every stop is made
  signal.addEventListener('abort', () => whole(), { once: true });
  const work = plan.build(w),
    slice = (ms) => {
      const end = performance.now() + ms;
      do {
        const r = work.next();
        if (r.done) {
          built = true;
          upTo = 99;
          return;
        }
        if (typeof r.value === 'number') {
          upTo = r.value;
          if (ready) window.loading?.to(0.3 + (0.6 * upTo) / (stops.length || upTo || 1));
        }
        if (r.value != null) return r.value;
      } while (performance.now() < end);
    };
  const show = () => {
      // Switch from plain text to positioned signs only once the renderer
      // is ready. The old reading position maps to the newly measured stops.
      const restore = plan.unfold?.(w);
      const readingHere = !band && !pinned && !plan.unfold && stops.length && !plan.place ? bookmark() : null;
      const app = readingHere && holdApp();
      root.classList.add('lit');
      measure();
      restore?.();
      readingHere?.((i, stop, control) => {
        // Longer landings can move a chosen app down several screens.
        // Leave the very first view alone, including its opening scroll.
        if (!i && !control) return;
        scrollTo({ top: app?.() ?? afterTurn(pageY(i), stop, undefined, plan.bounds), behavior: 'instant' });
      });
      plan.opened?.(w);
      /* the page is often laid out anew once it is lit */ ready = true;
    },
    run = (n) => {
      if (signal.aborted) return;
      for (let i = 0; i < n; i++) tick(0.05, true);
      tick(0.016);
    },
    settled = new Set();
  fit();
  addEventListener('resize', fit, { signal });
  document.fonts?.ready.then(measure);
  let tall = 0;
  const observer = new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - tall) > 1) {
      tall = h;
      measure();
    }
  });
  observer.observe(document.body);
  // The surrounding page owns a restart when the card recovers. Until
  // then keep the selected app and its links in the plain document.
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      const back = !band ? leaveScene() : null;
      controller.abort();
      ready = false;
      budget?.release();
      observer.disconnect();
      wake();
      if (queued !== null) cancelAnimationFrame(queued);
      if (building !== null) cancelAnimationFrame(building);
      if (timer !== null) clearTimeout(timer);
      canvas.classList.add('wait');
      root.classList.remove('js', 'lit', 'drawn', 'developing');
      back?.();
    },
    { once: true },
  );
  if (still) canvas.style.transition = 'none';
  w.run = run;
  window.world = w;
  if (pinned) {
    while (!built && !(band && upTo >= 0 && ready)) {
      if (signal.aborted) return w;
      const r = slice(1e4);
      if (r?.then) await r;
      else if (r === 'open') {
        show();
        if (band) break;
      }
    }
    if (signal.aborted) return w;
    if (!ready) show();
    u = pin;
    if (!band && !q.has('bare')) scrollTo({ top: w.scrollFor(pin), behavior: 'instant' });
    run(+(q.get('warm') || 40));
    console.info('tris', look.tris, 'calls', look.calls, 'made in', Math.round(performance.now()));
    document.title += ' ready';
    window.photograph = (at, warm = 20) => {
      pin = at; // null: from here on the page's own scrolling counts again
      if (at == null) return run(warm);
      u = at;
      seen = -9;
      if (!band && !q.has('bare')) {
        measure();
        scrollTo({ top: w.scrollFor(at), behavior: 'instant' });
      }
      run(warm);
      return [look.tris, look.calls];
    };
    return w;
  }
  // a still page is drawn when it opens, when it's scrolled, and when a scene it was waiting for is finished
  let was = -9;
  const draw = () => {
    if (!ready || !visible()) return;
    const at = place(),
      k = Math.round(at),
      fresh = !settled.has(k) && !waiting(at);
    if (at === was && !fresh) return;
    was = at;
    if (fresh) settled.add(k);
    run(fresh ? (plan.settle ?? 40) : reduced ? 0 : 6);
  };
  const later = () => {
    if (queued !== null) cancelAnimationFrame(queued);
    queued = null;
    if (visible())
      queued = requestAnimationFrame(() => {
        queued = null;
        draw();
      });
  };
  // Focus can move to a link on a different sign in one keypress. Move the
  // camera and its label offset together on the next paint, with no glide.
  w.jump = (v) => {
    if (!ready || signal.aborted || band) return;
    seen = -9;
    scrollTo({ top: w.scrollFor(v), behavior: 'instant' });
    if (still) {
      was = -9;
      later();
    }
  };
  // How many lamps are lit is part of every program, and that changes on the way. Behind the loader the things of each stop
  // get their programs for the lamps that burn there.
  const lamps = async () => {
    const known = new Set();
    for (
      let v = 0;
      v < side.length && window.loading?.spare() && !soft && !look.low && !signal.aborted;
      v += 0.25
    ) {
      hour(v);
      for (const p of w.parts) if (p.group) p.group.visible = v >= p.from && v < p.to;
      let lit = '';
      scene.traverseVisible((o) => {
        if (o.isLight) lit += o.type + +o.castShadow;
      });
      const here = scene.children.filter((o) => o.visible && !known.has(lit + o.id));
      for (const o of here) known.add(lit + o.id);
      if (here.length) await look.link(here, scene, cam);
    }
    hour(place());
  };
  const make = async () => {
    timer = building = null;
    if (signal.aborted) return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', make, { once: true, signal });
      return;
    }
    const held = window.loading?.on; // nobody scrolls yet, so there is more time for it
    const r = slice(
      held ? 24 : look.low ? (!ready || waiting(u) ? 8 : 4) : !ready ? 14 : waiting(u) ? 16 : 7,
    );
    // A painter can wait for a readback without blocking input, animation
    // or the browser. Its next step still observes visibility and time limits.
    if (r?.then) {
      await r;
      return make();
    }
    if (r === 'open') {
      root.classList.add('developing');
      if (!still) canvas.style.opacity = '0';
      // Program selection depends on the lights and the environment map.
      hour(place());
      await look.warm(scene, cam);
      if (signal.aborted) return;
      show();
      if (still) {
        draw();
        root.classList.replace('developing', 'drawn');
      } else {
        wake();
      }
      if (band && !plan.band?.all) return;
    } else if (still && (r != null || built)) later();
    if (r !== 'open' && (r != null || built)) {
      const warm = look.warm(scene, cam);
      if (built) warm.then(lamps).then(whole, whole);
    }
    if (built && r === 'open') lamps().then(whole, whole);
    if (!built) {
      if (ready) timer = setTimeout(make, held || waiting(u) ? 0 : 9);
      else building = requestAnimationFrame(make);
    }
  };
  if (still) {
    addEventListener('scroll', later, { passive: true, signal });
    addEventListener(
      'resize',
      () => {
        was = -9;
        later();
      },
      { signal },
    );
  }
  document.addEventListener('visibilitychange', still ? later : wake, { signal });
  if (band && !still) {
    addEventListener('scroll', wake, { passive: true, signal });
    addEventListener('resize', wake, { signal });
  }
  if (!band) window.loading?.wait(all);
  make();
  return w;
}
