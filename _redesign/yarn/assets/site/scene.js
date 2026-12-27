/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One strand of wool. It is knitted into everything here, from the name to the last sheep, and it can be pulled out again.
import { bookmark } from './reader.js';
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { U } from './wool.js';
import {
  root,
  cv,
  band,
  q,
  reduced,
  still,
  pinned,
  phone,
  $$,
  look,
  scene,
  FOV,
  cam,
  rest,
  gl,
  soft,
  snd,
  r,
  parts,
  plots,
  LAST,
  tall,
  Z,
  LEAN,
  w,
  lin,
  A,
  mouse,
  dir,
  sun,
  aim,
  bars,
  fill,
  stand,
  under,
  toScreen,
  m3,
  G,
  N,
  floor,
  ground,
} from './stage.js';
import { make, lay } from './knits.js';
import { RN, rope, tag, lastAt, pullOn, ballOff, ballP } from './strand.js';
import { BM, boom, studio, MO, darnIt, eatOne, mothy } from './studio.js';
import { needles, hatty, things, rolling, K9, cat } from './kitten.js';

/* the way the ball goes. Between two places it draws something with its thread */
export const PIX = [
  [
    [-1.5, 0.6],
    [-0.9, 0.95],
    [-1.02, 0.3],
    [-1.05, -0.2],
    [-1.05, -0.95],
    [-0.52, -0.55],
    [0, -0.62],
    [0.52, -0.55],
    [1.05, -0.95],
    [1.05, -0.2],
    [1.0, 0.35],
    [0.62, 0.82],
    [0, 0.98],
    [-0.55, 0.85],
    [-0.3, 0.45],
    [-0.02, 0.3],
    [0.05, 0.42],
    [-0.1, 0.45],
    [0.25, 0.62],
    [1.4, 0.55],
  ],
  [
    [-1.6, 0.3],
    [-1.35, -0.55],
    [-0.75, -0.02],
    [-0.2, 0.5],
    [0.45, 0.52],
    [1.1, 0.02],
    [0.45, -0.5],
    [-0.2, -0.48],
    [-0.75, 0.05],
    [-1.35, 0.62],
    [-1.2, 0.05],
    [-0.4, 0.9],
    [1.6, 0.75],
  ],
  [
    [-1.4, 0.8],
    [-0.62, 0.8],
    [-0.7, -0.4],
    [-0.72, -0.62],
    [0.62, -0.62],
    [0.62, -0.35],
    [1.08, -0.32],
    [1.08, 0.28],
    [0.6, 0.32],
    [0.5, 0.8],
    [-0.3, 0.85],
    [0.2, 1.02],
    [1.5, 0.85],
  ],
  [
    [-1.5, 0.7],
    [-0.62, 0.82],
    [-0.02, -0.95],
    [0.62, 0.85],
    [-0.95, -0.18],
    [0.98, -0.2],
    [-0.55, 0.95],
    [0.2, 1.1],
    [1.5, 0.8],
  ],
  [
    [-1.4, 0.9],
    [-0.1, 0.98],
    [-0.98, 0.1],
    [-1.02, -0.5],
    [-0.55, -0.86],
    [-0.08, -0.42],
    [0.42, -0.86],
    [1.0, -0.52],
    [0.92, 0.1],
    [0.02, 0.98],
    [0.6, 1.1],
    [1.4, 0.8],
  ],
];

/* page and camera */
const measure = () => {
    state.tops = parts.map((p) => p.offsetTop);
  },
  where = () => {
    const y = scrollY;
    let i = 0;
    while (i < LAST && state.tops[i + 1] <= y) i++;
    return i >= LAST ? LAST : i + clamp((y - state.tops[i]) / (state.tops[i + 1] - state.tops[i]));
  };
const fit = () => {
  const a = cv.clientWidth,
    b = cv.clientHeight;
  if (!a || !b || (a === state.W && b === state.H)) return;
  const old = state.W;
  state.W = a;
  state.H = b;
  look.size(state.W, state.H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = rest.aspect = state.W / state.H;
  cam.updateProjectionMatrix();
  rest.updateProjectionMatrix();
  const t = Math.tan((FOV * Math.PI) / 360),
    a1 = state.W / state.H;
  state.D = band
    ? 15 / 2 / t
    : tall
      ? Math.max(14.2 / 2 / t / a1, 24 / 2 / t)
      : Math.max(40 / 2 / t / a1, 21 / 2 / t);
  state.stride = band ? 40 : tall ? Math.max(40, (14.2 / a1) * 1.6) : 47;
  if (!band) {
    measure();
    if (state.word) lay();
  } else lay();
  if (old && !band && innerWidth < innerHeight * 0.95 !== tall) startOver();
};
export const ease = (f) => smooth(0.05, 0.95, f),
  edgeAt = (v) => {
    const k = Math.min(LAST, Math.floor(v)),
      f = v - k;
    return k >= LAST ? state.zb[LAST] + 4 : mix(state.zb[k] + 4, state.zb[k + 1] + 4, smooth(0.24, 0.99, f));
  };
function shoot(dt) {
  const k = Math.floor(state.u),
    f = ease(state.u - k),
    a = band ? 0 : (k + f) * state.stride,
    l = band ? LEAN[0] : mix(LEAN[k], LEAN[Math.min(LAST, k + 1)], f),
    e = still || pinned ? 1 : Math.min(1, dt * 3);
  mouse.sx += ((still ? 0 : mouse.px) - mouse.sx) * e;
  mouse.sy += ((still ? 0 : mouse.py) - mouse.sy) * e;
  if (!still) {
    if (Math.abs(mouse.px - mouse.sx) < 0.003) mouse.sx = mouse.px;
    if (Math.abs(mouse.py - mouse.sy) < 0.003) mouse.sy = mouse.py;
  }
  state.shake = state.shake > 0.002 ? state.shake * Math.exp(-dt * 4) : 0;
  const j = reduced ? 0 : state.shake;
  stand(
    cam,
    a,
    l + mouse.sy * 1.6,
    mouse.sx * 1.6 * Z + Math.sin(w.t * 60) * j * 0.3,
    Math.sin(w.t * 71) * j * 0.3,
  );
  w.zc = a;
  w.lean = l;
  look.lens.focus = state.D - 1 - 4.5 * Z * smooth(36, 47, l);
  fill.intensity = 0.7 + 1.7 * smooth(34, 47, l);
  fill.position.set(a * 0 + 12, 26, 40);
  look.lens.blur = mix(1.05, 0.62, smooth(34, 46, l)) * (tall ? mix(1, 0.55, smooth(26, 34, l)) : 1);
  const R =
      (tall ? Math.max(14.2, 14.2 / (state.W / state.H)) * 0.56 : 40 * 0.56) * (1 + smooth(34, 50, l) * 0.2),
    c = sun.shadow.camera;
  aim.position.set(0, 0, a - smooth(30, 50, l) * 3);
  sun.position.copy(dir).multiplyScalar(60).add(aim.position);
  bars.position.copy(dir).multiplyScalar(48).add(aim.position);
  bars.lookAt(aim.position);
  bars.scale.setScalar(tall ? 0.55 : 1);
  if (Math.abs(c.right - R) > 0.4) {
    Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 130 });
    c.updateProjectionMatrix();
  }
}

export const all = () =>
  band ? [] : [G.jumper, G.bomb, ...G.tiles.filter((t) => !t.late), G.crew, ...G.socks, G.swatch, ...G.sheep];
function words3d() {
  for (const m of state.movers) {
    const near = 1 - smooth(0.46, 0.6, Math.abs(state.u - m.i)),
      o = m.i === 0 ? near : near * clamp((edgeAt(state.u) - m.c.z - m.d / 2 + 2) / 3);
    m.g.visible = o > 0.01;
    if (Math.abs(o - m.o) > 0.004 || o < 0.01 !== m.o < 0.01) {
      m.o = o;
      m.e.style.setProperty('--o', o.toFixed(3));
      m.e.style.pointerEvents = o < 0.5 || Math.abs(state.u - m.i) > 0.4 ? 'none' : '';
    }
    if (o > 0.01) {
      const t = m3(m.e, m.qd, m.w0, m.h0);
      if (t !== m.was) {
        m.was = t;

        m.e.style.transform = `translate(${-m.x0}px, ${-m.y0}px) ` + t;
      }
    }
  }
}
const homeOf = () => {
  for (const m of state.movers) {
    m.e.style.transform = 'none';
    const b = m.e.getBoundingClientRect();
    m.x0 = b.left;
    m.y0 = b.top;
    m.was = '';
  }
  if (tag) {
    tag.style.transform = 'none';
  }
};

/* one moment */
function tick(dt, blind) {
  w.t += dt;
  look.time += dt;
  U.uTime.value = w.t;
  if (scrollY !== state.sY) {
    state.sY = scrollY;
    state.idle = 0;
  } else state.idle += dt;
  const to = state.pin ?? (band ? 0 : where()),
    du = to - state.u;
  if (state.seen < -1 || still || Math.abs(du) < 2e-4) state.u = to;
  else
    state.u += clamp(
      du * Math.min(1, dt * 5),
      -Math.max(1.3, Math.abs(du) * 1.5) * dt,
      Math.max(1.3, Math.abs(du) * 1.5) * dt,
    );
  state.seen = state.u;
  shoot(dt);
  if (!state.built && !band) {
    if (!blind) draw();
    return;
  }
  const edge = band ? 1e9 : edgeAt(state.u);
  if (ground.show) ground.show(edge, cam);
  floor.position.z = w.zc + 10;
  floor.visible = !band;
  if (!band) {
    needles(edge, dt);
    things(edge, dt);
    if (state.word) {
      state.word.g.visible = G.hat.g.visible = rope.strand.mesh.visible = state.u < 0.95;
      pullOn(dt);
      hatty(dt);
    }
    if (Math.abs(state.u - 2) < 0.75) studio(dt, 1 - smooth(0.5, 0.7, Math.abs(state.u - 2)));
    else {
      G.hook.visible = false;
      if (Math.abs(state.u - 2) > 0.9) {
        BM.v = [];
        G.poms.count = G.beaks.count = 0;
      }
    }
    mothy(dt, Math.abs(state.u - 4) < 0.6 && edge > G.swatch.home.z + 6);
  }
  rolling(dt);
  cat(dt);
  const p = mouse.at;
  U.uPoke.value.w +=
    ((mouse.on && !rope.held && !still ? 0.55 * Z : 0) - U.uPoke.value.w) * Math.min(1, dt * 9);
  if (mouse.on) {
    under(cam, mouse.x, mouse.y, 0, p);
    U.uPoke.value.x += (p.x - U.uPoke.value.x) * Math.min(1, dt * 14);
    U.uPoke.value.z += (p.z - U.uPoke.value.z) * Math.min(1, dt * 14);
  }
  if (!blind) draw();
}
function draw() {
  U.uSunV.value.copy(dir).transformDirection(cam.matrixWorldInverse);
  scene.updateMatrixWorld();
  if (!band) {
    words3d();
    tagAt();

    plots.forEach((p, i) => {
      const on = Math.abs(state.u - i) < 0.62;
      if (p._on !== on) {
        p._on = on;
        p.classList.toggle('on', on);
      }
    });
  }
  look.render(scene, cam);
  if (!root.classList.contains('drawn')) firstLight();
}
let shown = false;
const firstLight = () => {
  if (shown) return;
  shown = true;
  root.classList.add('drawn');
};
const tagP = { x: 0, y: 0 };
function tagAt() {
  if (!tag || state.u > 0.6) return;
  const k = rope.peg * 3;
  A.set(rope.p[k], rope.p[k + 1] + 0.2, rope.p[k + 2]);
  toScreen(A, tagP);
  const wd = tag.offsetWidth,
    x = clamp(tagP.x - 14, 8, state.W - wd - 8),
    y = Math.min(tagP.y - tag.offsetHeight / 2, state.H - tag.offsetHeight - 8);
  tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rope.held ? -4 : 2}deg)`;
  tag.style.pointerEvents = state.u < 0.3 ? '' : 'none';
}

/* hands */
const near = (x, y, p, rad) => {
    toScreen(p, tagP);
    return Math.hypot(tagP.x - x, tagP.y - y) < rad;
  },
  hold = (x, y) => {
    rope.held = mouse.hold = true;
    K9.pull = 0;
    state.idle = 0;
    state.start = 0;
    if (N.value > 9e8 && state.start > 0) N.value = state.word.n;
    cv.classList.add('held');
    drag(x, y);
  },
  drag = (x, y) => {
    under(cam, x, y, 1.1 * Z, rope.to);
    state.idle = 0;
    if (still) later();
  },
  drop = () => {
    if (!mouse.hold) return;
    mouse.hold = false;
    rope.held = false;
    rope.rest = 0;
    cv.classList.remove('held');
    if (still) {
      N.value = 1e9;
      rope.a = rope.a0;
      rope.out = 0;
      later();
    }
  };
function touch(x, y) {
  if (state.u < 0.4 && !band) {
    let best = 1e9;
    for (let i = 2; i < RN - 2; i += 2) {
      A.set(rope.p[i * 3], rope.p[i * 3 + 1], rope.p[i * 3 + 2]);
      toScreen(A, tagP);
      best = Math.min(best, Math.hypot(tagP.x - x, tagP.y - y));
    }
    lastAt(A);
    if (best < 30 || near(x, y, A, 46)) return 'rope';
  }
  A.copy(G.cat.g.position);
  A.y += 1.2 * G.cat.g.scale.x;
  if (near(x, y, A, 62 * (tall ? 0.8 : 1.1))) return 'cat';
  if (near(x, y, ballP, 56)) return 'ball';
  if (band) return '';
  const px = state.H / 2 / Math.tan((FOV * Math.PI) / 360) / state.D;
  if (Math.abs(state.u - 1) < 0.4 && near(x, y, G.jumper.home, 8 * G.jumper.s * px)) return 'jumper';
  if (Math.abs(state.u - 2) < 0.4) {
    A.copy(G.bomb.home);
    A.y += 3 * G.bomb.s;
    if (near(x, y, A, 4.4 * G.bomb.s * px)) return 'bomb';
    for (const t of G.tiles) if (near(x, y, t.home, 2.2 * t.s * px)) return t;
    A.copy(G.crew.home);
    A.y += 2 * G.crew.s;
    if (near(x, y, A, 2.2 * G.crew.s * px)) return 'crew';
  }
  if (Math.abs(state.u - 3) < 0.4)
    for (const [, s] of G.socks.entries()) {
      A.copy(s.home);
      A.y += 4 * s.s;
      if (near(x, y, A, 3 * s.s * px)) return s;
    }
  if (Math.abs(state.u - 4) < 0.4 && near(x, y, G.moth.g.position, 60)) return 'moth';
  if (Math.abs(state.u - LAST) < 0.4)
    for (const s of G.sheep) {
      A.copy(s.home);
      A.y += 2 * s.g.scale.x;
      if (near(x, y, A, 2.4 * s.g.scale.x * px)) return s;
    }
  return '';
}
let PAT = 0;
function act(k) {
  if (still) {
    if (k === 'bomb') boom();
    return;
  }
  if (k === 'cat') {
    K9.vj = 13 * Z;
    K9.purr = 3;
    K9.free = !K9.free;
    snd.mew();
  }
  if (k === 'ball') {
    const a = r() * TAU;
    ballOff.x += Math.cos(a) * 3 * Z;
    ballOff.z += Math.sin(a) * 2 * Z;
    snd.boing();
    K9.vj = 8 * Z;
  }
  if (k === 'jumper') {
    PAT = (PAT + 1) % 4;
    const a = lin(['#23407c', '#1f7a5c', '#7a2a6a', '#c3281a'][PAT]),
      n = lin('#23407c'),
      now = new T.Color();
    for (const p of G.jumper.parts)
      for (let i = 0; i < p.K.n; i++) {
        now.setRGB(p.K.C[i * 3], p.K.C[i * 3 + 1], p.K.C[i * 3 + 2]);
        if (Math.abs(now.r - n.r) + Math.abs(now.g - n.g) + Math.abs(now.b - n.b) < 0.02) p.K.tint(i, a);
      }
    G.jumper.S.hold = 4;
    G.jumper.parts.forEach((p) => {});
    snd.boing();
  }
  if (k === 'bomb') boom();
  if (k === 'crew') {
    G.crew.vy = 11 * G.crew.s;
    G.crew.S.flap = 1;
    G.fhat.g.visible = false;
    setTimeout(() => (G.crew.S.flap = 0), 900);
    snd.boing();
  }
  if (k === 'moth') {
    MO.mode = 'off';
    MO.t = 0;
  }
  if (k?.g) {
    if (G.tiles.includes(k)) {
      k.hop = 1;
      snd.boing();
    } else if (G.sheep.includes(k)) {
      k.vy = 11;
      snd.baa();
    } else {
      w.talker = G.socks.indexOf(k);
      state.tipT = 3;
    }
  }
}
if (!band) {
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.px = (e.clientX / state.W) * 2 - 1;
      mouse.py = (e.clientY / state.H) * 2 - 1;
      mouse.on = e.pointerType === 'mouse';
      if (!state.built) return;
      if (mouse.hold) drag(e.clientX, e.clientY);
      else if (mouse.on && e.target === cv) cv.classList.toggle('near', !!touch(e.clientX, e.clientY));
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    mouse.on = false;
  });
  cv.addEventListener('pointerdown', (e) => {
    if (!state.built || e.button) return;
    state.idle = 0;
    const k = touch(e.clientX, e.clientY);
    if (k === 'rope') {
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
      hold(e.clientX, e.clientY);
    } else if (k) act(k);
  });
  cv.addEventListener(
    'touchstart',
    (e) => {
      if (
        state.built &&
        e.touches.length === 1 &&
        touch(e.touches[0].clientX, e.touches[0].clientY) === 'rope'
      )
        e.preventDefault();
    },
    { passive: false },
  );
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, drop, { passive: true });
  let moved = 0;
  tag.addEventListener('pointerdown', (e) => {
    if (!state.built || e.button) return;
    moved = 0;
    tag.setPointerCapture(e.pointerId);
    hold(e.clientX, e.clientY);
  });
  tag.addEventListener('pointermove', (e) => {
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
  });
  tag.addEventListener('click', (e) => {
    if (moved > 8) {
      moved = 0;
      return;
    }
    if (!state.built || state.auto) return;
    if (still) {
      state.word.n && (N.value = state.word.n * 0.62);
      state.word.show(N.value);
      later();
      return;
    }
    state.auto = 1;
    const k = rope.peg * 3,
      a = V(rope.p[k], 1, rope.p[k + 2]),
      t0 = w.t;
    rope.held = mouse.hold = true;
    const go = () => {
      const t = w.t - t0;
      state.idle = 0;
      rope.to.set(
        a.x - (tall ? 5 : 21) * smooth(0, 1.5, t),
        1.3 * Z,
        a.z + (tall ? 5 * Math.sin(t * 2.1) : -5.5 * smooth(0, 0.5, t) + 2 * Math.sin(t * 2.1)),
      );
      if (t < 1.7) requestAnimationFrame(go);
      else {
        state.auto = 0;
        drop();
      }
    };
    go();
  });
  $$('[data-boom]').forEach((b) => (b.onclick = boom));
  $$('[data-darn]').forEach((b) => (b.onclick = darnIt));
  $$('[data-sound]').forEach(
    (b) =>
      (b.onclick = () => {
        const on = snd.toggle();
        b.setAttribute('aria-pressed', on);
        b.textContent = on ? 'Sound off' : 'Sound on';
      }),
  );
  $$('.says li').forEach((l, i) => {
    for (const k of ['pointerenter', 'focusin']) l.addEventListener(k, () => (w.over = i));
    for (const k of ['pointerleave', 'focusout']) l.addEventListener(k, () => (w.over = undefined));
  });
  document.addEventListener('focusin', (e) => {
    const i = parts.findIndex((p) => p.contains(e.target));
    if (i >= 0 && state.ready && Math.abs(where() - i) > 0.12 && e.target.matches(':focus-visible'))
      scrollTo({ top: state.tops[i], behavior: 'instant' });
  });
}

/* running it */
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, true);
  tick(0.016);
};
Object.assign(w, {
  run,
  tick,
  boom,
  darnIt,
  G,
  N,
  rope,
  act,
  hold,
  drag,
  drop,
  BM,
  MO,
  now: () => ({ u: state.u, edge: edgeAt(state.u), left: N.value, scale: look.scale }),
});
window.world = w;
let last = 0,
  slow = 0;
const adapt = (raw) => {
  if (still || document.hidden || raw > 1.5) return;
  slow = raw > 1 / 36 ? slow + Math.min(raw, 0.5) : Math.max(0, slow - raw * 0.5);
  if (slow > 1.4 && look.scale > 0.4) {
    slow = -1;
    look.scale = Math.max(0.4, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    look.size(state.W, state.H, look.dpr);
  }
};
const fences = [];
const clear = () => {
  while (fences.length) {
    const s = gl.getSyncParameter(fences[0], gl.SYNC_STATUS);
    if (s !== gl.SIGNALED) break;
    gl.deleteSync(fences.shift());
  }
  return fences.length < 2;
};
const frame = (now) => {
  requestAnimationFrame(frame);
  if (document.hidden || !state.W || (band && scrollY > state.H + 30)) {
    last = now;
    return;
  }
  if (!clear()) return;
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  adapt(raw); // before the picture: a new size empties the canvas
  tick(Math.min(0.05, Math.max(0.001, raw)));
  fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
  gl.flush();
};
let queued = 0,
  settle = 0;
export const later = () => {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(() => tick(0.016));
  clearTimeout(settle);
  settle = setTimeout(() => {
    if (!mouse.hold) run(12);
  }, 200);
};
const done = () => {
  lay();
  homeOf();
  state.built = true;
  state.ready = true;
  if (!band) {
    if (still || pinned) {
      for (let i = 0; i < 19; i++) eatOne();
      BM.er = still ? 0.86 : 0.7;
    }
  }
};
const go = () => {
  fit();
  const job = make();
  if (still || pinned) {
    cv.style.transition = 'none';
    while (!job.next().done);
    if (!band) measure();
    const restoreReading = bookmark('.part');
    root.classList.add('lit');
    measure();
    restoreReading((i) => scrollTo({ top: state.tops[i], behavior: 'instant' }));
    done();
    state.seen = -9;
    run(+(q.get('warm') || (still ? 24 : 40)));
    console.info('tris', look.tris, 'calls', look.calls);
    document.title += ' ready';
    window.photograph = (at, warm = 20) => {
      state.pin = state.u = at;
      state.seen = -9;
      G.cat.set = false;
      scrollTo({ top: state.tops[Math.round(at)] ?? 0, behavior: 'instant' });
      run(warm);
      return [look.tris, look.calls];
    };
    if (!pinned) addEventListener('scroll', later, { passive: true });
    addEventListener('resize', () => {
      fit();
      homeOf();
      run(2);
    });
    return;
  }
  const next = () => {
    const d = job.next().done;
    if (!d) return setTimeout(next, 0);
    const restoreReading = bookmark('.part');
    root.classList.add('lit');
    if (!band) measure();
    restoreReading((i) => scrollTo({ top: state.tops[i], behavior: 'instant' }));
    done();
    if (!band && !soft && scrollY < 40) {
      N.value = state.word.n * 0.88;
      rope.rest = 0.2;
      state.word.show(N.value);
    }
    last = performance.now();
    requestAnimationFrame(frame);
    addEventListener('resize', () => {
      fit();
      homeOf();
    });
  };
  next();
};
if (cv.clientWidth && cv.clientHeight) go();
else {
  const o = new ResizeObserver(() => {
    if (cv.clientWidth && cv.clientHeight) {
      o.disconnect();
      go();
    }
  });
  o.observe(cv);
}
