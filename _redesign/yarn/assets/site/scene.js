/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One strand of wool. It is knitted into everything here, from the name to the last sheep, and it can be pulled out again.
import { whileVisible } from './visible.js';
import { dwell } from './dwell.js';
import { bookmark } from './reader.js';
import { labels } from './labelstrip.js';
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
import { BM, boom, studio, patterns, pattern, MO, darnIt, eatOne, mothy } from './studio.js';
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
const labelsAt = labels(parts);
const { measure } = labelsAt;
const where = () => {
  const y = scrollY;
  let i = 0;
  while (i < LAST && state.tops[i + 1] <= y) i++;
  return i >= LAST ? LAST : labelsAt.page(i, y);
};
const fit = () => {
  const a = cv.clientWidth,
    b = cv.clientHeight;
  if (!a || !b || (a === state.W && b === state.H)) return;
  const old = state.W,
    page = Math.round(state.u);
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
  // Turning the screen needn't undo the whole blanket. Keep its original
  // gauge and row spacing and reframe the loose toys on that same wool.
  if (!old) state.stride = band ? 40 : tall ? Math.max(40, (14.2 / a1) * 1.6) : 47;
  if (!band && a1 < 0.95 !== tall)
    state.D = (tall ? 20.4 / a1 : Math.min(33, Math.max(26, 14.2 / a1))) / 2 / t;
  if (!band) {
    measure();
    if (state.word) lay();
  } else lay();
  if (old && !band && state.ready && !pinned && old !== a) labelsAt.turn(page);
  return true;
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
    }
    const away = o < 0.5 || Math.abs(state.u - m.i) > 0.4;
    if (away !== m.away) {
      m.away = away;
      m.e.style.pointerEvents = away ? 'none' : '';
      m.e.toggleAttribute('data-away', away);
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
    tag.style.pointerEvents = '';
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
  const to = state.pin ?? (band ? 0 : still ? Math.round(where()) : dwell(where(), 0.3)),
    du = to - state.u;
  if (state.seen < -1 || still || Math.abs(du) < 2e-4) state.u = to;
  else state.u += du * Math.min(1, dt * 14);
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
    if (BM.knit?.current) pattern(dt, Math.abs(state.u - 2) < 0.75);
    else if (Math.abs(state.u - 2) < 0.75) studio(dt, 1 - smooth(0.5, 0.7, Math.abs(state.u - 2)));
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
  root.classList.remove('developing');
  root.classList.add('drawn');
};
const tagP = { x: 0, y: 0 };
function tagAt() {
  if (!tag || state.fold || state.u > 0.6) return;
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
  drop = () => {
    if (!mouse.hold) return;
    mouse.hold = false;
    rope.held = false;
    rope.rest = 0;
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
    for (const t of G.tiles) if (near(x, y, t.home, 2.2 * t.s * px)) return BM.knit?.current ? 'bomb' : t;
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
  cv.addEventListener('click', (e) => {
    if (!state.built) return;
    state.idle = 0;
    const k = touch(e.clientX, e.clientY);
    if (k === 'rope') tag.click();
    else if (k) act(k);
  });
  tag.addEventListener('click', () => {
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
  addEventListener('scroll', labelsAt.roll, { passive: true });
  $$('.says li').forEach((l, i) => {
    l.addEventListener('focusin', () => (w.over = i));
    l.addEventListener('focusout', () => (w.over = undefined));
  });
  document.addEventListener('focusin', (e) => {
    const i = parts.findIndex((p) => p.contains(e.target));
    if (
      i >= 0 &&
      state.ready &&
      (state.fold || Math.abs(where() - i) > 0.12) &&
      e.target.matches(':focus-visible')
    )
      labelsAt.go(i, e.target);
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
  drop,
  BM,
  MO,
  now: () => ({ u: state.u, edge: edgeAt(state.u), left: N.value, scale: look.scale }),
});
window.world = w;
let last = 0,
  slow = 0;
const adapt = (raw) => {
  if (still || document.hidden || raw > 1.5 || window.loading?.walking) return;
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
  if (!state.W || (band && scrollY > state.H + 30)) {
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
// No loose thread is settling here. A single picture is enough.
// On software rendering, let the new caption reach the screen before
// submitting the newly knitted pattern. Quick taps share that redraw.
export function showPattern(painted) {
  cancelAnimationFrame(queued);
  clearTimeout(settle);
  if (state.light && !pinned && !painted) queued = requestAnimationFrame(() => tick(0.016));
  else tick(0.016);
}
export const later = () => {
  cancelAnimationFrame(queued);
  clearTimeout(settle);
  if (still) {
    queued = requestAnimationFrame(() => run(mouse.hold ? 0 : 8));
    return;
  }
  queued = requestAnimationFrame(() => tick(0.016));
  settle = setTimeout(() => {
    if (!mouse.hold && !document.hidden) run(12);
  }, 200);
};
const done = () => {
  lay();
  homeOf();
  if (!band) patterns(scene);
  state.built = true;
  state.ready = true;
  if (!band) {
    if (still || pinned) {
      for (let i = 0; i < 19; i++) eatOne();
      BM.er = still ? 0.86 : 0.7;
    }
  }
};
const go = async () => {
  fit();
  const job = make();
  if (still || pinned) {
    cv.style.transition = 'none';
    let from = performance.now();
    while (!job.next().done) {
      // A reader can already scroll the labels and choose a different
      // app while the knots are being threaded.
      if (!pinned && performance.now() - from > 8) {
        await new Promise(requestAnimationFrame);
        from = performance.now();
      }
    }
    if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) await look.warm(scene, cam);
    fit();
    if (!band) measure();
    const restoreReading = bookmark('.part');
    root.classList.add('lit', 'developing');
    measure();
    restoreReading((i, _part, control) => labelsAt.go(i, control));
    done();
    state.seen = -9;
    run(+(q.get('warm') || (still ? (state.light ? 6 : 24) : 40)));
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
    if (!pinned && !band) {
      // The label unrolls on its own. No stitch changes during that scroll.
      const redraw = () => {
        if (Math.round(where()) === state.u) return;
        later();
      };
      addEventListener('scroll', redraw, { passive: true });
    }
    addEventListener('resize', () => {
      if (!fit()) return;
      homeOf();
      run(2);
    });
    return;
  }
  const next = async () => {
    const d = job.next().done;
    if (!d) return setTimeout(next, 0);
    if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) await look.warm(scene, cam);
    fit();
    const restoreReading = bookmark('.part');
    root.classList.add('lit', 'developing');
    if (!band) measure();
    restoreReading((i, _part, control) => labelsAt.go(i, control));
    done();
    if (window.loading?.on && look.r.getContext().getExtension('KHR_parallel_shader_compile'))
      window.loading.wait(look.warm(scene, cam));
    // the last letters are knitted where somebody can see it
    const knit = () => {
      if (band || soft || scrollY >= 40) return;
      N.value = state.word.n * 0.88;
      rope.rest = 0.2;
      state.word.show(N.value);
    };
    knit();
    if (window.loading?.on) window.loading.opened.then(knit);
    last = performance.now();
    whileVisible(frame, {
      target: band ? cv : null,
      resume(time) {
        last = time;
      },
    });
    addEventListener('resize', () => {
      if (fit()) homeOf();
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
