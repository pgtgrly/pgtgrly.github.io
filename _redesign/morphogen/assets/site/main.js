// The page is a stack of coloured walls with an animal at each. One canvas, a little taller than the window, rides along with the
// scroll, so the animals never slip against the words. Every coat is grown by grow.js on the animal's own skin.
import * as T from './kit/three.min.js';
import { clamp, smooth, rng } from './kit/shape.js';
import { studio, paper, lamp, V3 } from './coat.js';
import { Leopard, Zebra, Puffer, Boxfish, Chameleon, Python, touch } from './cast.js';
import { dial, called } from './dial.js';

const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  cv = $('.set'),
  q = new URLSearchParams(location.search),
  pin = q.has('u') ? +q.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || calm,
  held = still || pin != null;
const VIEW = 7,
  FAR = 18,
  OVER = 0.14;
let r,
  W = 0,
  H = 0,
  U = 100,
  dpr = 1,
  top0 = 0,
  small = false;
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw 0;
  r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  root.classList.remove('js');
  console.info('No WebGL here, so the page stays flat.');
}
const px = (v) => v / U; // screen lengths to the units the animals are measured in

/* who stands where. b is the wall in units: w wide, h high, top and foot measured from the middle of the window */
const CAST = {
  leopard: {
    of: Leopard,
    v: 0.12,
    place(b) {
      const s = small ? b.w / 6.75 : Math.min(b.w / 11.9, (b.h * 0.86) / 5.9);
      return { s, x: small ? b.w / 2 - 4.45 * s : 0.72 * s, y: 2.8 * s };
    },
  },
  chameleon: {
    of: Chameleon,
    v: 0.5,
    place(b) {
      const s = small ? b.w / 6.7 : Math.min(b.w / 11.2, b.h / 5.6, 1.45);
      return { s, x: b.w / 2 - (small ? 3.3 : 4.0) * s, y: (small ? 1.95 : 2.3) * s };
    },
  },
  puffer: {
    of: Puffer,
    v: 0.9,
    place(b) {
      const s = small ? b.w * 0.118 : 1.03;
      return { s, x: b.w * (small ? 0.278 : 0.205), y: small ? b.h - px(334) : b.h - 2.47 };
    },
  },
  boxfish: {
    of: Boxfish,
    v: 0.1,
    more: 0,
    place(b, a) {
      const s = small ? b.w / 12.1 : Math.min(b.w * 0.054, 0.92);
      a.half = b.w / 2 / s;
      a.high = b.h / 2 / s;
      a.spots = (i) => [(i - 2) * 2.3, 0];
      a.trio = (i) => [(i - 1) * 2.3, 0];
      return {
        s,
        x: small ? 0 : b.w * 0.15,
        y: small ? b.h - px(66) : Math.max(b.h - 1.16, b.words + s * 0.95),
      };
    },
  },
  zebra: {
    of: Zebra,
    v: 0.5,
    cut: true,
    place(b) {
      const s = small ? 0.56 : Math.min(b.w / 8.4, b.h / 5.4, 1.42);
      return { s, x: b.w / 2 - (small ? 1.35 : 1.75) * s, y: (small ? 2.35 : 3.15) * s };
    },
  },
  python: {
    of: Python,
    v: 0.1,
    place(b, a) {
      const s = small ? 0.56 : Math.min(b.w / 10.4, 1.2),
        end = b.w / 2 / s - (small ? 1.9 : 2.5);
      a.end = end;
      return { s, x: 0, y: (small ? 2.05 : 2.15) * s };
    },
  },
};

if (r) {
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.02;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.setClearColor(0, 0);
  r.localClippingEnabled = true;
  r.info.autoReset = false;
  r.autoClear = false;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(22, 1, 1, 60),
    key = lamp(-5, 7.5, 10, 2.5, 7, 1024, 6),
    wall = paper(1, 1, -2.6, 0.38),
    ray = new T.Raycaster();
  cam.position.z = FAR;
  scene.add(key, key.target, wall);
  const acts = $$('[data-cast]').map((el) => ({
      el,
      k: el.dataset.cast,
      ...CAST[el.dataset.cast],
      ready: 0,
      seen: false,
      a: null,
      look: V3(),
      hot: false,
    })),
    pointer = { x: 0, y: 0, in: false, down: false, vx: 0, vy: 0, id: -1 },
    stars = burst();
  scene.add(stars.m);
  let t = 0,
    last = 0,
    dirty = true,
    alive = true,
    slow = 0,
    n = 0,
    shake = 0,
    now = acts[0],
    sent = 0;

  /* ---------- hire an animal ---------- */
  function hire(c) {
    if (c.w) return;
    c.w = new Worker('/assets/site/grow.js', { type: 'module' });
    const d = dial(c.v);
    c.w.onmessage = ({ data: m }) => {
      if (m.t === 'body') {
        c.a = new c.of(m);
        c.env = studio(r, wallOf(c));
        c.a.group.traverse((o) => {
          if (o.material && 'envMap' in o.material) {
            o.material.envMap = c.env;
            o.material.envMapIntensity = 0.78;
            if (c.cut) o.material.clippingPlanes = [(c.plane = c.plane || new T.Plane(V3(0, 1, 0), 0))];
          }
        });
        if (c.a.b.fur) {
          c.hairs = c.a.b.fur.geometry.instanceCount;
        }
        if (c === pf) stars.m.material.envMap = c.env;
        if (c.k === 'python') c.a.go = still ? 99 : 0;
        scene.add(c.a.group);
        c.ready = 1;
        if (c.k === 'chameleon') c.a.paint(wallOf(c));
        lay();
        if (c.want) c.w.postMessage({ t: 'grow' });
        dirty = true;
        next();
      }
      if (m.t === 'skin') {
        c.a.b.skin(m.a, m.h);
        if (c.ready < 2) {
          c.ready = 2;
          if (c === acts[0]) {
            root.classList.add('grown');
          }
        }
        c.fresh = performance.now();
        dirty = true;
        if (still) {
          for (let i = 0; i < 40; i++) tick(c, 0.05);
        }
      }
    };
    c.w.onerror = (e) => console.info('grow', e.message);
    c.w.postMessage({
      t: 'make',
      name: c.of.form,
      still: held,
      quality: small ? 0.62 : 1,
      mode: { ...d, small },
    });
  }
  const next = () => {
    if (pin != null) return;
    const c = acts.find((c) => !c.w);
    if (c) (window.requestIdleCallback || setTimeout)(() => hire(c), { timeout: 1500 });
  };
  const wallOf = (c) => c.el.dataset.wall || getComputedStyle(c.el).getPropertyValue('--c').trim();

  /* ---------- where everything is ---------- */
  function size() {
    const w = root.clientWidth,
      h = window.innerHeight;
    if (!w || !h) return false;
    const was = small;
    W = w;
    H = h;
    small = w < 700;
    U = h / VIEW;
    const full = h * (1 + OVER * 2),
      max = Math.min(devicePixelRatio || 1, 2);
    r.setPixelRatio(held ? max : max * dpr);
    r.setSize(w, full, false);
    cv.style.height = full + 'px';
    cam.aspect = w / full;
    cam.fov = (2 * Math.atan((VIEW * (1 + OVER * 2)) / 2 / FAR) * 180) / Math.PI;
    cam.updateProjectionMatrix();
    const f = (r.getPixelRatio() * h) / 900;
    for (const c of acts) if (c.a) c.a.H.wide.value = clamp(1.25 / Math.max(0.6, f), 0.85, 1.9);
    lay();
    if (was !== small)
      for (const c of acts) if (c.k === 'leopard') c.w?.postMessage({ t: 'mode', mode: { small } });
    return (dirty = true);
  }
  function lay() {
    const y = scrollY;
    for (const c of acts) {
      const b = c.el.getBoundingClientRect();
      c.top = b.top + y;
      c.high = b.height;
      if (!c.a) continue;
      const h = c.el.querySelector('h2'),
        k = c.el.querySelector('.copy'),
        R = c.place(
          {
            w: px(W),
            h: px(b.height),
            words: k ? px(b.bottom - k.getBoundingClientRect().top) : 0,
            gap:
              h && k
                ? px(b.bottom - (h.getBoundingClientRect().bottom + k.getBoundingClientRect().top) / 2)
                : 0,
          },
          c.a,
        );
      c.at = R;
      c.a.group.scale.setScalar(R.s);
    }
  }
  function stand() {
    const s = scrollY;
    for (const c of acts) {
      c.seen = c.top < s + H * 1.45 && c.top + c.high > s - H * 0.75;
      if (!c.a) continue;
      c.a.group.visible = c.seen;
      if (!c.seen) continue;
      const foot = -px(c.top + c.high - s - H / 2);
      c.a.group.position.set(c.at.x, foot + c.at.y, 0);
      if (c.plane) c.plane.setComponents(0, 1, foot / FAR, -foot);
    }
    const y = s - H * OVER;
    if (y !== top0) {
      top0 = y;
      cv.style.transform = `translate3d(${shake ? Math.sin(t * 60) * shake * 9 : 0}px,${y}px,0)`;
    }
  }

  /* ---------- pointing, stroking, tapping ---------- */
  const at = V3(),
    where = (c, x, y) => {
      const g = c.a.group.position,
        k = c.at.s;
      c.look.set(
        clamp((px(x - W / 2) - g.x - (c.k === 'leopard' ? 3.1 * k : 0)) / (px(W) * 0.5), -1, 1),
        clamp((-px(y - H / 2) - g.y - (c.k === 'leopard' ? 1 * k : 0)) / 3.4, -1, 1),
        0,
      );
    };
  function feel(c, x, y) {
    ray.setFromCamera(at.set((x / W) * 2 - 1, -((y - H / 2) / (H * (1 + OVER * 2))) * 2, 0), cam);
    const g = c.a.group,
      k = c.at.s,
      o = ray.ray.origin.clone().sub(g.position).divideScalar(k);
    return touch(c.a, o, ray.ray.direction);
  }
  const over = (x, y) => {
    let hit = null;
    for (const c of [...acts].reverse()) {
      if (!c.a || !c.seen) continue;
      const p = feel(c, x, y);
      if (p) {
        hit = [c, p];
        break;
      }
    }
    return hit;
  };
  let idle = 0;
  addEventListener(
    'pointermove',
    (e) => {
      const x = e.clientX,
        y = e.clientY;
      pointer.vx = x - pointer.x;
      pointer.vy = y - pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.in = true;
      pointer.moved = true;
      pointer.fine = e.pointerType !== 'touch';
      idle = 0;
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.in = pointer.moved = true;
      pointer.down = !e.target.closest('a,button,input,label');
      pointer.x0 = e.clientX;
      pointer.y0 = e.clientY;
    },
    { passive: true },
  );
  const up = (e) => {
    if (
      pointer.down &&
      Math.hypot(e.clientX - pointer.x0, e.clientY - pointer.y0) < 8 &&
      e.type === 'pointerup'
    ) {
      const h = over(e.clientX, e.clientY);
      if (h) tap(h[0]);
    }
    pointer.down = false;
    if (e.pointerType === 'touch') pointer.in = false;
  };
  addEventListener('pointerup', up, { passive: true });
  addEventListener('pointercancel', up, { passive: true });
  document.addEventListener('mouseleave', () => {
    pointer.in = false;
  });
  document.addEventListener('focusin', (e) => {
    const b = e.target.getBoundingClientRect();
    if (b.width) {
      pointer.x = b.left + b.width / 2;
      pointer.y = b.top + b.height / 2;
      pointer.in = true;
    }
  });
  let brushed = 0;
  function stroke(dt) {
    if (!pointer.moved && !pointer.down) {
      for (const c of acts)
        if (c.a) {
          c.a.H.hand.value.w *= Math.exp(-dt * 2.2);
          if (idle > 0.5) c.hot = false;
        }
      return;
    }
    pointer.moved = false;
    const h = over(pointer.x, pointer.y);
    for (const c of acts) {
      c.hot = !!h && h[0] === c;
      if (c.a && !c.hot) c.a.H.hand.value.w *= Math.exp(-dt * 2.2);
    }
    cv.style.cursor = '';
    document.body.classList.toggle('onfur', !!h);
    if (!h) return;
    const [c, p] = h,
      m = c.a.H,
      v = Math.hypot(pointer.vx, pointer.vy);
    m.hand.value.set(p.x, p.y, p.z, Math.min(1.1, m.hand.value.w + v * 0.05));
    m.push.value.lerp(
      at.set(clamp(pointer.vx * 0.08, -1.2, 1.2), clamp(-pointer.vy * 0.08, -1.2, 1.2), 0),
      0.4,
    );
    if (v > 1 && t - brushed > 0.05 && (pointer.down || pointer.fine)) {
      brushed = t;
      c.w.postMessage({
        t: 'wipe',
        p: [p.x, p.y, p.z],
        r: (pointer.down ? 0.62 : 0.4) / Math.max(0.75, c.at.s),
        soft: !pointer.down,
      });
      if (c.a.flick !== undefined) c.a.flick = 1;
    }
  }
  function tap(c) {
    if (c.k === 'puffer') light();
    else if (c.a.tap) c.a.tap();
    if (c.k === 'zebra') c.a.chew = 1.2;
    if (c.k === 'leopard') c.a.flick = 1.2;
  }

  /* ---------- the dial ---------- */
  const range = $('#dial'),
    knob = $('.knob'),
    say = $('.dial output'),
    turnTo = (v, tell) => {
      range.value = Math.round(v * 100);
      knob.style.setProperty('--a', -135 + 270 * v + 'deg');
      if (say) say.textContent = called(v);
      range.setAttribute('aria-valuetext', called(v));
    };
  const regrow = (c, v) => {
    c.v = v;
    const m = dial(v);
    if (c.a?.U.uRose) c.a.U.uRose.value = v < 0.32 ? 1 : 0;
    if (c.w) {
      c.w.postMessage({ t: 'mode', mode: m, wash: true });
      c.grown = true;
    }
  };
  let wait = 0;
  range.addEventListener('input', () => {
    const v = range.value / 100;
    turnTo(v);
    clearTimeout(wait);
    wait = setTimeout(() => regrow(now, v), still ? 0 : 140);
  });
  $('.wash').addEventListener('click', () => now.w?.postMessage({ t: 'wash' }));
  {
    const w = new Worker('/assets/site/grow.js', { type: 'module' }),
      S = 150;
    w.onmessage = ({ data: m }) => {
      const x = knob.querySelector('canvas').getContext('2d'),
        im = x.createImageData(S, S);
      for (let i = 0; i < S * S; i++) {
        const k = clamp((m.a[i] / 255 - 0.46) * 9);
        im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255 * (1 - k * 0.93);
        im.data[i * 4 + 3] = 255;
      }
      x.putImageData(im, 0, 0);
      if (held) w.terminate();
    };
    w.postMessage({ t: 'flat', id: 'wheel', w: S, h: S, wave: 10, C: { C: 0.1 }, steps: 900, still: held });
  }
  {
    let g = null;
    const ang = (e) => {
      const b = knob.getBoundingClientRect();
      return (
        (Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180) / Math.PI
      );
    };
    knob.addEventListener('pointerdown', (e) => {
      knob.setPointerCapture(e.pointerId);
      g = ang(e);
      e.preventDefault();
      set(e, true);
    });
    const set = (e, first) => {
      const a = clamp((ang(e) + 135) / 270);
      if (Math.abs(ang(e)) > 150 && !first) return;
      range.value = a * 100;
      range.dispatchEvent(new Event('input'));
    };
    knob.addEventListener('pointermove', (e) => {
      if (g != null) set(e);
    });
    knob.addEventListener('pointerup', () => (g = null));
  }

  /* ---------- strange consequences ---------- */
  const pf = acts.find((c) => c.k === 'puffer'),
    out = $('.after'),
    light = () => {
      if (!pf.a) return;
      pf.lit = true;
      if (still) {
        bang();
        return;
      }
      if (pf.a.tap() && out) out.textContent = 'Lit.';
    };
  $('.fuse')?.addEventListener('click', light);
  function bang() {
    shake = still ? 0 : 1;
    top0 = null;
    const g = pf.a.group.position;
    stars.go(g.x, g.y, pf.at.s);
    const R = Math.random;
    for (const c of acts)
      if (c !== pf) {
        const v = [0.1, 0.5, 0.92].filter((v) => Math.abs(v - c.v) > 0.2);
        regrow(c, v[(R() * v.length) | 0]);
      }
    root.classList.add('banged');
    setTimeout(() => root.classList.remove('banged'), 900);
    word(bx.more ? 0 : 1);
    if (out)
      out.textContent = bx.more
        ? 'An E and an R turned up. Every other coat on this page changed too.'
        : 'The E and the R swam off again. Every coat on this page changed.';
  }
  /* ---------- the wall the chameleon copies ---------- */
  const ch = acts.find((c) => c.k === 'chameleon'),
    chips = $$('[data-wall]', ch.el),
    wallTo = (c, by) => {
      if (ch.el.dataset.wall === c) return;
      ch.el.dataset.wall = c;
      ch.el.style.setProperty('--wall', c);
      clearTimeout(ch.later);
      const go = () => {
        if (!ch.a) return;
        ch.a.paint(c);
        if (still) {
          ch.a.U.uWave.value = 1;
          dirty = true;
        }
        const e = studio(r, c),
          old = ch.env;
        ch.env = e;
        ch.a.group.traverse((o) => {
          if (o.material && 'envMap' in o.material) o.material.envMap = e;
        });
        old?.dispose();
      };
      still ? go() : (ch.later = setTimeout(go, 750));
      for (const b of chips) b.setAttribute('aria-pressed', b.dataset.wall === c);
      if (by) ch.mine = t;
    };
  for (const b of chips) b.addEventListener('click', () => wallTo(b.dataset.wall, true));
  /* ---------- CAT, until the bomb goes off next to it ---------- */
  const bx = acts.find((c) => c.k === 'boxfish'),
    word = (m) => {
      bx.more = m;
      if (bx.a) bx.a.tap();
      dirty = true;
      if (still && bx.a) for (let i = 0; i < 60; i++) tick(bx, 0.05);
    };

  /* ---------- a frame ---------- */
  function tick(c, dt) {
    if (!c.a) return;
    if (still && pin == null) c.look.set(0, 0, 0);
    else if (pointer.in) where(c, pointer.x, pointer.y);
    else {
      const a = t * 0.23 + c.top;
      c.look.lerp(at.set(Math.sin(a) * 0.5, Math.sin(a * 1.7) * 0.25, 0), Math.min(1, dt * 2));
    }
    if (c.k === 'boxfish') {
      c.a.update(dt, c.look, c.hot, c.more);
    } else if (c.k === 'puffer') {
      if (c.close && !c.lit && pin == null && (c.time = (c.time || 0) + dt) > 8) light();
      if (c.a.update(dt, c.look, c.hot)) bang();
    } else {
      if (c.k === 'python') {
        const s = clamp((scrollY + H - c.top) / (H * 0.9));
        let lo = 0,
          hi = 60;
        for (let i = 0; i < 18; i++) {
          const m = (lo + hi) / 2;
          m * 0.369 < c.a.end ? (lo = m) : (hi = m);
        }
        c.a.want = still ? lo : lo * (0.35 + 0.65 * smooth(0.25, 0.95, s));
        if (still) c.a.go = lo;
      }
      c.a.update(dt, c.look, c.hot);
    }
  }
  function frame(dt) {
    t += dt;
    idle += dt;
    stand();
    const mid = scrollY + H * 0.5;
    let best = 1e9;
    for (const c of acts) {
      const d = Math.max(0, c.top - mid, mid - c.top - c.high);
      if (d < best) {
        best = d;
        if (now !== c) {
          now = c;
          turnTo(c.v);
        }
      }
      c.close = c.top < scrollY + H * 0.7 && c.top + c.high > scrollY + H * 0.3;
      if (c.close && !c.want) {
        c.want = true;
        if (c.a) c.w.postMessage({ t: 'grow' });
      }
      if (c.seen && !c.w) hire(c);
    }
    if (!held) {
      stroke(dt);
      if (shake) {
        shake = Math.max(0, shake - dt * 1.4);
        top0 = null;
      }
      if (ch.close && t - (ch.mine ?? -9) > 9 && chips.length) {
        ch.mine = t;
        const i = chips.findIndex((b) => b.dataset.wall === ch.el.dataset.wall);
        if (ch.cycled) wallTo(chips[(i + 1) % chips.length].dataset.wall);
        ch.cycled = true;
      }
    }
    for (const c of acts) if (c.seen) tick(c, dt);
    stars.step(dt, -px(H));
    draw();
  }
  // each animal is drawn against its own wall, so no shadow falls on the neighbours. Lowest wall first, because animals hang over the edge below them
  function draw() {
    r.info.reset();
    r.clear();
    const s = scrollY,
      B = (c) => (small && (c === pf || c.k === 'boxfish') ? 0.8 : 2.6);
    for (const c of [...acts].reverse()) {
      if (!c.a || !c.seen) continue;
      const k = (FAR + B(c)) / FAR;
      wall.position.z = -B(c);
      for (const o of acts) if (o.a) o.a.group.visible = o === c;
      stars.m.visible = c === pf;
      wall.scale.set(px(W) * k * 1.02, px(c.high) * k, 1);
      wall.position.y = -px(c.top + c.high / 2 - s - H / 2) * k;
      wall.material.uniforms.uK.value = c.k === 'boxfish' ? 0.16 : c === pf ? 0.2 : 0.36;
      key.position.set(-5 + c.a.group.position.x, (c.k === 'boxfish' ? 3.4 : 7.5) + c.a.group.position.y, 10);
      key.target.position.copy(c.a.group.position);
      r.clearDepth();
      r.render(scene, cam);
    }
    dirty = false;
  }
  function loop(ms) {
    if (!alive) return;
    requestAnimationFrame(loop);
    if (document.hidden) {
      last = ms;
      return;
    }
    const gap = Math.max(0, ms - last);
    last = ms;
    if (!W && !size()) return;
    if (still) {
      if (dirty || scrollY !== loop.s) {
        loop.s = scrollY;
        frame(0);
      }
      return;
    }
    if (gap < 1500 && n++ > 20) {
      slow = slow * 0.92 + (gap > 26 ? 1 : gap > 19 ? 0.4 : -0.12) * 0.08;
      if (slow > 0.55 && dpr > 0.42) {
        dpr = Math.max(0.42, dpr * 0.8);
        slow = 0;
        size();
        hairs();
      } else if (slow < -0.115 && dpr < 1 && !loop.capped) {
        dpr = Math.min(1, dpr * 1.12);
        slow = 0;
        if (++loop.up > 3) loop.capped = true;
        size();
        hairs();
      }
    }
    frame(Math.min(0.05, gap / 1000));
  }
  loop.up = 0;
  const hairs = () => {
    for (const c of acts)
      if (c.hairs) {
        const k = dpr > 0.8 ? 1 : dpr > 0.6 ? 0.75 : 0.5;
        c.a.b.fur.geometry.instanceCount = (c.hairs * k) | 0;
        c.a.H.wide.value *= dpr > 0.8 ? 1 : 1.15;
      }
  };
  cv.addEventListener('webglcontextlost', () => {
    alive = false;
    root.classList.remove('js');
  });

  /* ---------- begin ---------- */
  size();
  addEventListener('resize', () => {
    if (size() && (held || document.hidden)) frame(0);
  });
  new ResizeObserver(() => {
    lay();
    dirty = true;
  }).observe($('main'));
  hire(acts[0]);
  turnTo(acts[0].v);
  if (location.hash && !held) setTimeout(() => $(location.hash)?.scrollIntoView(), 60);
  const settle = async () => {
    frame(0);
    for (let i = 0; i < 1200; i++) {
      stand();
      const near = acts.filter((c) => c.seen);
      near.forEach((c) => {
        c.want = true;
        hire(c);
      });
      if (near.every((c) => c.ready === 2 && performance.now() - c.fresh > 60)) return;
      await new Promise((f) => setTimeout(f, 50));
    }
  };
  if (pin != null) {
    window.world = {
      run: (k) => {
        for (let i = 1; i < k; i++) {
          t += 0.05;
          for (const c of acts)
            if (c.seen) {
              c.close = c.top < scrollY + H * 0.7 && c.top + c.high > scrollY + H * 0.3;
              tick(c, 0.05);
            }
          stroke(0.05);
          stars.step(0.05, -px(H));
        }
        frame(k ? 0.05 : 0);
      },
      acts,
      bang,
      tap,
      light,
    };
    window.photograph = async (u, warm = 20) => {
      const w = $$('.wall'),
        i = Math.min(w.length - 1, Math.floor(u)),
        c = acts.find((a) => a.el === w[i]);
      lay();
      scrollTo({ top: c.top + (u - i) * c.high, behavior: 'instant' });
      await settle();
      world.run(Math.max(1, warm));
      return [r.info.render.triangles, r.info.render.calls];
    };
    photograph(pin, +(q.get('warm') || 20)).then((a) => {
      console.log('tris', a.join());
      root.classList.add('lit', 'grown');
      document.title += ' ready';
    });
  } else {
    requestAnimationFrame(loop);
    if (still)
      settle().then(() => {
        for (const c of acts) if (c.a) tick(c, 0.05);
        draw();
        root.classList.add('lit', 'grown');
        document.title += ' ready';
        acts.forEach(hire);
      });
  }
  requestAnimationFrame(() => root.classList.add('lit'));
}

/* the bang throws out little ivory asterisks */
function burst() {
  const arm = new T.CapsuleGeometry(0.07, 0.4, 3, 8),
    P = [],
    N = [],
    I = [];
  for (let k = 0; k < 3; k++) {
    const g = arm.clone().rotateZ((k * Math.PI) / 3),
      o = P.length / 3;
    P.push(...g.attributes.position.array);
    N.push(...g.attributes.normal.array);
    I.push(...[...g.index.array].map((i) => i + o));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  const n = 70,
    m = new T.InstancedMesh(g, new T.MeshPhysicalMaterial({ color: '#f4f0e6', roughness: 0.4 }), n),
    L = [],
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = V3();
  m.count = 0;
  m.frustumCulled = false;
  m.castShadow = true;
  return {
    m,
    go(x, y, s) {
      const R = rng((7 + performance.now()) | 0);
      L.length = 0;
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283,
          v = (3 + R() * 7) * s;
        L.push({
          p: V3(x + Math.cos(a) * s, y + Math.sin(a) * s, 0.5 + R()),
          v: V3(Math.cos(a) * v, Math.sin(a) * v + 3, (R() - 0.2) * 4),
          a: R() * 6,
          b: R() * 6,
          w: (R() - 0.5) * 14,
          s: (0.4 + R() * 0.8) * s,
        });
      }
    },
    step(dt, low) {
      if (!L.length) {
        m.count = 0;
        return;
      }
      let on = 0;
      for (const q of L) {
        q.v.y -= 11 * dt;
        q.p.addScaledVector(q.v, dt);
        q.a += q.w * dt;
        q.b += q.w * 0.7 * dt;
        if (q.p.y < low) continue;
        m.setMatrixAt(on++, M.compose(q.p, Q.setFromEuler(E.set(q.b, q.a * 0.3, q.a)), S.setScalar(q.s)));
      }
      m.count = on;
      m.instanceMatrix.needsUpdate = true;
      if (!on) L.length = 0;
    },
  };
}
