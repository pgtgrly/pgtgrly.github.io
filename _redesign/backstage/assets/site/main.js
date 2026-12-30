/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stage manager. Reads the page you see, builds what holds it up, and turns it round when you scroll.
import { early } from './linking.js';
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { House } from './house.js';
import { Crew } from './crew.js';
import { Hero } from './hero.js';
import { caught, poked, lounging } from './cast.js';
import { Room } from './room.js';
import { Bits, ease } from './board.js';
import { Studio } from './studio.js';
import { apps } from './apps.js';
import { bookmark, readingApp } from './reader.js';
import { measure, onStage, position as stopAt, where } from './track.js';
import { Talks } from './talks.js';
import { Tower } from './tower.js';
import { Bow } from './bow.js';
import { dim } from './wood.js';
import { pulse, loop } from './moves.js';
import { play, toggle } from './sound.js';
const root = document.documentElement,
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u') ? +q.get('u') : null,
  still = q.has('still') || calm,
  $ = (s) => document.querySelector(s),
  FOV = 34,
  PI = Math.PI;
const canvas = $('.set canvas'),
  house = new House(canvas, { still, fine: q.has('still') || q.has('fine'), pinned: pin != null }),
  scene = house.scene,
  cam = new T.PerspectiveCamera(FOV, 1, 0.3, 160),
  crew = new Crew(120);
scene.add(crew.group);
const S = {
  spin: 0,
  way: 0,
  rest: 9,
  ajar: 0,
  th: 0,
  busy: 0,
  rush: 0,
  eye: [0, 3, 12],
  over(f, t) {
    if (S.idle != null) lounging(f, t, S);
    if (S.caught != null && f.home === hero.g) caught(f, t, S);
    if (f.poke) poked(f, t);
    if (S.night && !f.gl) {
      const y = pulse(loop(t + f.seed * 40, 21), 1, 1.6, 2.6, 3.1);
      if (y > 0.02) {
        f.t[18] = Math.max(f.t[18], y);
        f.lid = Math.max(f.lid, 0.9 * y);
      }
    }
  },
};
const ctx = { FOV, house, scene, crew, still, S, flash: 0, shake: 0, sound: play },
  hero = (ctx.hero = new Hero(ctx)),
  room = new Room(ctx);
ctx.bits = new Bits(scene);
const FACES = [...document.querySelectorAll('.face')],
  acts = [Studio, Talks, Tower, Bow].map((A, i) => new A(ctx, FACES[i + 1], i + 2));
let W = 0,
  H = 0,
  U = 100,
  t = 0,
  v = 0,
  th = 0,
  vth = 0;
// ---- reading the page: where every letter and line of type is, in the crew's own measure (one em of the name is four of theirs)
function read() {
  const f = $('.hero'),
    h1 = $('.name'),
    cs = getComputedStyle(h1),
    em = parseFloat(cs.fontSize);
  U = em / 4;
  const w = W / U,
    h = H / U,
    X = (x) => (x - W / 2) / U,
    Y = (y) => h - y / U,
    name = [],
    r = document.createRange(),
    top = f.getBoundingClientRect();
  [...h1.children].forEach((s, line) => {
    const i = document.createElement('i');
    i.style.cssText = 'display:inline-block;width:0;height:0';
    s.append(i);
    const base = i.getBoundingClientRect().bottom - top.top;
    i.remove();
    const n = s.firstChild;
    [...n.data].forEach((ch, k) => {
      r.setStart(n, k);
      r.setEnd(n, k + 1);
      name.push({ ch, x: X(r.getBoundingClientRect().left - top.left), y: Y(base), em: 4, line });
    });
  });
  const lines = [],
    box = (el, link) => {
      const b = el.getBoundingClientRect();
      lines.push({
        el,
        link,
        x0: X(b.left - top.left),
        x1: X(b.right - top.left),
        y0: Y(b.bottom - top.top),
        y1: Y(b.top - top.top),
      });
    };
  document.querySelectorAll('.hero .top a').forEach((a) => box(a, true));
  split($('.hero .bio'));
  document.querySelectorAll('.hero .bio .ln').forEach((a) => box(a));
  return {
    W: w,
    H: h,
    name,
    lines,
    face: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
  };
}
// a paragraph into its lines, so that each one can be let go on its own
function split(p) {
  const text = (p.dataset.text ||= p.textContent);
  p.textContent = text;
  const n = p.firstChild,
    r = document.createRange(),
    out = [];
  let y = null,
    s = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') continue;
    r.setStart(n, i);
    r.setEnd(n, i + 1);
    const b = r.getBoundingClientRect();
    if (y != null && b.top > y + 4) {
      out.push(text.slice(s, i));
      s = i;
    }
    y = b.top;
  }
  out.push(text.slice(s));
  p.replaceChildren(
    ...out.flatMap((l, i) => {
      const e = document.createElement('span');
      e.className = 'ln';
      e.textContent = l.trim();
      return i ? [' ', e] : [e];
    }),
  );
}

// ---- laying real type over the scene: one matrix that takes page pixels to where the camera sees that board
const M = new T.Matrix4(),
  N = new T.Matrix4(),
  SC = new T.Matrix4(),
  VP = new T.Matrix4();
function lay(el, world, x0, y0, ox, oy, X0 = 0, Y0 = 0, U_ = U) {
  // page pixel (x0, y0) of the element sits at (ox, oy) of the board. X0, Y0: where the page put the element
  M.set(1 / U_, 0, 0, ox, 0, -1 / U_, 0, oy, 0, 0, 1 / U_, 0, 0, 0, 0, 1);
  N.copy(VP).multiply(world).multiply(M);
  SC.set(W / 2, 0, 0, W / 2 - X0, 0, -H / 2, 0, H / 2 - Y0, 0, 0, 1, 0, 0, 0, 0, 1);
  N.premultiply(SC);
  const e = N.elements,
    k = e[15];
  let same = true;
  for (let i = 0; i < 16; i++) {
    e[i] /= k;
    if (i % 4 !== 2 && i < 8 && Math.abs(e[i] - (i % 5 ? 0 : 1)) > (i % 4 === 3 ? 2e-6 : 3e-4)) same = false;
  }
  if (Math.abs(e[12]) > 0.12 || Math.abs(e[13]) > 0.12) same = false;
  const v = same ? 'none' : `matrix3d(${[...e].map((x) => +x.toFixed(9)).join()})`;
  if (el.laid !== v) el.style.transform = el.laid = v;
}
const show = (el, on) => {
  if (el.on !== on) {
    el.on = on;
    el.classList.toggle('off', !on);
  }
};

// ---- the camera, the wagon and the lights
const dist = () => H / U / 2 / Math.tan((FOV * PI) / 360),
  P = new T.Vector3(),
  L = new T.Vector3(),
  P2 = new T.Vector3(),
  L2 = new T.Vector3();
let intro = 0;
function place(dt) {
  const w = W / U,
    h = H / U,
    thin = W < 760,
    D = dist(),
    k = clamp(v),
    turn = k * k * (3 - 2 * k),
    aim = Math.max(PI * turn, S.ajar * (thin ? 0.34 : 0.27) * (1 - smooth(0, 0.3, k)));
  if (dt) {
    const n = Math.ceil(dt / 0.01),
      a = dt / n;
    const was = th;
    for (let i = 0; i < n; i++) {
      vth += (74 * (aim - th) - 12.5 * vth) * a;
      th += vth * a;
    }
    S.spin = (th - was) / dt;
    S.way += th - was;
  } else {
    th = aim;
    vth = S.spin = 0;
  }
  if (Math.abs(aim - th) < 1e-5 && Math.abs(vth) < 1e-4) th = aim;
  S.rest = Math.abs(S.spin) > 0.05 ? 0 : S.rest + dt;
  S.th = th;
  const mid0 = Math.sin(clamp(th, 0, PI)) ** 2,
    e = smooth(0.25, 1.2, th),
    px = mix(-w / 2, 0, e),
    pz = mix(0, -0.9, e),
    c = Math.cos(th),
    s = Math.sin(th),
    off = (S.off = ease((v - 1.06) / 0.62) * (w + 11));
  hero.g.visible = v < 1.75;
  hero.g.rotation.y = th;
  hero.g.position.set(px - px * c - pz * s - off, 0, pz + px * s - pz * c - 2.6 * mid0);
  hero.keep.value = 1 - smooth(0.3, 0.95, th);
  const mid = Math.sin(PI * turn),
    yaw = 0.2 * smooth(0.5, 1, turn),
    dd = D * (1 + (thin ? 0.3 : 0.72) * mid + mix(0, thin ? -0.36 : 0.25, smooth(0.55, 1, turn))),
    ly = mix(h / 2, thin ? 5.4 : h * 0.5 - 0.25, smooth(0.4, 1, turn)),
    pan = thin ? Math.sin(t * 0.13) * 2.1 * smooth(0.8, 1, k) : 0;
  L.set((thin ? 0 : -0.1 * smooth(0.6, 1, turn)) + pan, ly, mix(0, -0.5, turn));
  P.set(L.x + Math.sin(yaw) * dd, ly + mid * 0.6 + 0.9 * smooth(0.5, 1, turn), L.z + Math.cos(yaw) * dd);
  const go = ease((v - 1.05) / 0.85);
  if (go > 0) {
    const cy = acts[0].cy * acts[0].s,
      a = v - Math.floor(v),
      b = v > 2 ? 1 + 0.05 * Math.sin(PI * a) ** 2 : 1;
    L2.set(0, cy, 0);
    P2.set(0, cy, D * b);
    L.lerp(L2, go);
    P.lerp(P2, go);
  }
  if (ctx.shake > 0.001) {
    L.x += Math.sin(t * 71) * 0.05 * ctx.shake;
    L.y += Math.sin(t * 57) * 0.07 * ctx.shake;
    ctx.shake *= Math.exp(-dt * 4.5);
  }
  cam.position.copy(P);
  cam.lookAt(L);
  cam.updateMatrixWorld();
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const l = house,
    show = smooth(1.2, 1.9, v),
    an = th * (1 - show),
    R = Math.hypot(w * 0.25, D),
    a0 = Math.atan2(w * 0.25, D) + an,
    dark = acts[3].g.visible ? acts[3].dark : 0,
    lit = 1 - 0.955 * dark,
    back = smooth(0.8, -0.25, Math.cos(th)) * (1 - show);
  S.busy = smooth(0.5, 1.2, th);
  l.front.position.set(Math.sin(a0) * R, h * 0.9 + 6, Math.cos(a0) * R);
  l.front.target.position.set(0, h * 0.4, 0);
  l.front.intensity = mix(mix(2.9, 0.75, back), 2.35, show) * lit;
  l.key.position.set(-w * 0.55, h * 0.75 + 4, D * 0.8);
  l.key.target.position.set(0, h * 0.38, -0.8);
  l.key.intensity = D * D * mix(9.5 * back, 4.6, show) * lit;
  l.rim.position.set(w * 0.7, h + 3, -7);
  l.rim.target.position.set(0, h * 0.4, 0);
  l.rim.intensity = 260 * lit;
  l.fill.intensity = mix(0.32, 0.5, show) * mix(1, 0.16, dark);
  for (const q of hero.lamps || []) q.l.intensity = 22 + 70 * S.ajar * (1 - smooth(0.3, 1.4, th)) + 50 * mid0;
  scene.environmentIntensity = 0.5 * mix(1, 0.1, dark);
  dim.value = mix(1, 0.5, dark);
  const r = Math.max(w * 0.62, h * 0.62) + 2;
  l.shade({ left: -r, right: r, top: r, bottom: -r, near: 1, far: D * 2 + 24 });
  ctx.flash *= Math.exp(-dt * 9);
  l.lens.haze = ctx.flash * 0.85;
}
function dress() {
  const el = FACES[0],
    on = Math.cos(th) > 0.06 && v < 1.4;
  show(el, on);
  if (on) {
    lay(el.firstElementChild, hero.sheet.matrixWorld, 0, 0, -W / U / 2, H / U);
    for (const s of hero.slats) {
      const z = s.off
        ? `translate3d(${(s.x * U).toFixed(2)}px,${(-s.y * U).toFixed(2)}px,${(s.z * U).toFixed(2)}px) rotate(${(-s.a).toFixed(4)}rad)`
        : '';
      if (s.css !== z) s.el.style.transform = s.css = z;
    }
  }
  for (const a of acts) {
    // The company can still be carrying planks through the wings. Reveal
    // their type just as the boards come to rest, one act at a time.
    const near = a.g.visible && Math.abs(v - a.k) < 0.15;
    for (const b of a.boards) {
      let see = near;
      if (near) {
        L2.setFromMatrixPosition(b.g.matrixWorld);
        P2.set(0, 0, 1).transformDirection(b.g.matrixWorld);
        see = P2.dot(L2.sub(cam.position)) < -0.03 && (b.come == null || b.come > 0.97);
      }
      show(b.el, see);
      if (see) lay(b.el, b.g.matrixWorld, 0, 0, -b.w / 2, b.h / 2, b.x0, b.y0, a.U);
    }
  }
  const k = Math.round(v);
  if (dress.k !== k || dress.f !== S.flip0) {
    dress.k = k;
    root.dataset.at = k;
    document.querySelectorAll('.tip').forEach((e) => (e.hidden = +e.dataset.at !== k));
  }
}

// ---- time, and what happens in it
const EYE = [0, 3, 12],
  EYEH = [0, 3, 12],
  EYEA = [0, 3, 12];
let was = null,
  gagAt = 9,
  began = 0;
function script(dt) {
  // the show begins when the curtain is up
  intro += v < 0.03 && !still && !window.loading?.on ? dt : 0;
  const L0 = hero.letters,
    V0 = L0.filter((l) => l.line === 0).at(-1),
    front = v < 0.02 && th < 0.4;
  // the first few seconds: one letter slips, someone looks out, and the page is left ajar
  if (!still && pin == null) {
    if (intro > 1.1 && !script.a) {
      script.a = 1;
      hero.slip(V0, t);
    }
    hero.peeking = front && intro > 2.3 && intro < 4.1 ? 1 : 0;
    if (intro > 4.5 && !script.b) {
      script.b = 1;
      S.ajar = 1;
    }
    if (v > 0.1 && !script.b) {
      script.a = script.b = 1;
      S.ajar = 1;
    }
    if (front && intro > gagAt) {
      gagAt = intro + 6 + Math.random() * 6;
      const n = Math.floor(Math.random() * 4);
      if (n === 0) {
        hero.peeking = 1;
        script.peep = t + 2;
      } else
        hero.slip(L0[Math.floor(Math.random() * L0.length)], t, {
          y: 0.14 + Math.random() * 0.16,
          hold: 0.4 + Math.random() * 0.6,
        });
    }
    if (script.peep > t && front) hero.peeking = 1;
  }
  // found out
  if (th < 1) S.armed = true;
  if (S.armed && th > 2.75 && v < 1.4) {
    S.armed = false;
    S.caught = t;
    if (began) hero.chalk(`round in ${((performance.now() - began) / 1000).toFixed(1)} seconds`);
  }
  if (S.caught != null && t - S.caught > 3) S.caught = null;
  if (th < 0.4) began = 0;
  else if (!began) began = performance.now();
  // come back to the front too soon and it is on its head, with somebody having lunch on it
  if (v > 1.6) S.left = t;
  const edge = th > 1.2 && th < 1.95;
  if (!still && S.left != null && edge && v < 1 && S.spin < 0) {
    if (t - S.left < 14) {
      S.flipT = null;
      hero.flip = PI;
      hero.eats = true;
    }
    S.left = null;
  }
  if (hero.flip && th < 0.7 && S.flipT == null) S.flipT = t;
  if (S.flipT != null) {
    const a = t - S.flipT;
    if (a > 1.9) {
      const q = clamp((a - 1.9) / 1.15),
        z = q < 1 ? 1 - ease(q) : 0;
      hero.flip = PI * z + (q >= 1 ? 0.035 * Math.sin((a - 3.05) * 13) * Math.exp(-(a - 3.05) * 3.2) : 0);
      hero.eats = a < 1.75;
      if (a > 5) {
        hero.flip = 0;
        S.flipT = null;
      }
    }
    if (th > 1.9) {
      hero.flip = 0;
      S.flipT = null;
      hero.eats = false;
    }
  }
  if (S.idle != null && t - S.idle > 2.6) S.idle = null;
  {
    const a = S.flipT == null ? 0 : t - S.flipT,
      on = !!hero.eats || (S.flipT != null && a < 3.2);
    if (hero.diner) {
      if (on && hero.diner.gone) hero.diner.warm = false;
      hero.diner.gone = !on;
    }
    hero.shelf = on && a < 1.7;
  }
  if (acts[3].g.visible)
    acts[3].lamps.forEach((l, i) => {
      if (l.was && !l.b.visible) play('lamp');
      l.was = l.b.visible;
    });
}
function step(dt) {
  t += dt;
  ctx.t = t;
  script(dt);
  S.rush += (Math.abs(v - (was ?? v)) / dt - S.rush) * Math.min(1, dt * 6);
  was = v;
  hero.tick(dt, t, S);
  for (const a of acts) {
    const d = v - a.k,
      on = Math.abs(d) < 0.97;
    if (on && !a.g.visible) {
      a.g.visible = true;
      a.crew.forEach((f) => (f.warm = false));
    }
    a.g.visible = on;
    const near = Math.abs(d) < 0.25;
    if (near && !a.here) {
      a.here = true;
      a.enter(t);
    }
    if (!near && Math.abs(d) > 0.6) a.here = false;
    if (on) {
      ctx.bits.g.scale.setScalar(a.s);
      a.tick(dt, t, S, d);
    }
  }
  P2.copy(cam.position);
  EYE[0] = P2.x;
  EYE[1] = P2.y;
  EYE[2] = P2.z;
  hero.g.updateMatrixWorld();
  hero.g.worldToLocal(P2);
  EYEH[0] = P2.x;
  EYEH[1] = P2.y;
  EYEH[2] = P2.z;
  hero.seek = [0, 3, 9];
  for (const f of crew.hands)
    if (!f.gone && f.home.visible) {
      if (f.home === hero.g) S.eye = EYEH;
      else {
        const k = f.home.scale.x;
        for (let i = 0; i < 3; i++) EYEA[i] = EYE[i] / k;
        S.eye = EYEA;
      }
      f.hop = 0;
      f.tick(dt, t, S);
    }
  ctx.bits.tick(dt);
  place(dt);
}
let calmly = 0;
function paint() {
  const shut = hero.tidy(th) && v === 0;
  room.g.visible = crew.group.visible = !shut;
  calmly = shut ? calmly + 1 : 0;
  if (calmly > 3) return;
  scene.updateMatrixWorld(true);
  crew.draw();
  if (hero.g.visible) hero.after();
  for (const a of acts) if (a.g.visible) a.after();
  scene.updateMatrixWorld(true);
  dress();
  house.time = t;
  house.render(scene, cam);
}
let thinner = 1,
  port = 0,
  preparing = true;
const sharp = () => Math.min(2, devicePixelRatio || 1) * thinner,
  room_ = $('.set');
const changed = () => room_.clientWidth !== W || canvas.clientHeight !== H || room_.clientHeight !== port;
const boardFor = (k, control) => control && acts[k - 2]?.boards.find(({ el }) => el.contains(control));
const goTo = (u, smooth_ = !calm, control) =>
  scrollTo({ top: Math.round(stopAt(u, boardFor(u, control))), behavior: smooth_ ? 'smooth' : 'instant' });
function fit() {
  if (!innerWidth || !innerHeight) return false;
  calmly = 0;
  const again = W > 0 && !preparing;
  const k = again && Math.round(where());
  const control = k === 2 && readingApp(false, FACES[1]);
  root.classList.add('live', 'known');
  const page = FACES[0].firstElementChild;
  const nextW = room_.clientWidth,
    nextH = canvas.clientHeight,
    pageHeight = page.offsetHeight;
  port = room_.clientHeight;
  const short = getComputedStyle(document.body).getPropertyValue('--short-set').trim() === '1';
  const reset = nextW !== W || nextH !== H || pageHeight !== ctx.pageHeight || short !== ctx.short;
  ctx.short = short;
  ctx.pageHeight = pageHeight;
  measure(nextH, port, short);
  // A phone's address bar can cross a type breakpoint while the set
  // keeps the same minimum height. Recut just the affected boards.
  // Offset boxes give us the type before any camera projection.
  const changedActs = acts.filter((a) => {
    const stamp = a.cards
      .map((c) => [c.offsetLeft, c.offsetTop, c.offsetWidth, c.offsetHeight].join(','))
      .join(';');
    const cut = reset || a.stamp !== stamp;
    a.stamp = stamp;
    return cut;
  });
  if (reset) {
    W = nextW;
    H = nextH;
    page.style.transform = page.laid = 'none';
    for (const s of hero.slats) s.el.style.transform = '';
    const m = read();
    ctx.face = m.face;
    hero.build(m);
    room.build(m);
  }
  for (const a of changedActs) {
    a.build(W, H, U);
    for (const b of a.boards) b.el.laid = 'none';
  }
  if (reset) {
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    house.size(W, H, sharp());
  }
  if (again && (reset || changedActs.length || control)) {
    if (reset && !still && k < 2) hero.panic(t);
    goTo(k, false, control);
  }
  return reset || changedActs.length > 0;
}
// Follow the finger while the visitor scrolls. Once the audience has
// settled, carry the nearest set the rest of the way into its light.
let movedAt = 0;
addEventListener(
  'scroll',
  () => {
    movedAt = performance.now();
  },
  { passive: true },
);
let last = 0,
  slow = 0,
  sized = 0;
function frame(now) {
  const raw = Math.max(0, now - last) / 1000,
    dt = Math.min(0.1, raw);
  last = now;
  if (!dt || world.hold) return;
  if (changed() && now - sized > 160) {
    sized = now;
    fit();
  }
  if (raw > 0.05 && raw < 1.5) {
    if (++slow > 45 && thinner > 0.5) {
      thinner *= 0.8;
      slow = calmly = 0;
      house.size(W, H, sharp());
    }
  } else slow = Math.max(0, slow - 0.4);
  const progress = where();
  const u = now - movedAt > 155 ? Math.round(progress) : progress;
  v += (u - v) * (1 - Math.exp(-Math.min(raw, 0.3) * 14));
  if (Math.abs(u - v) < 1e-4) v = u;
  step(dt);
  paint();
}

// ---- hands on the page
const tap = (e) => {
  let best = null,
    d0 = 1;
  for (const f of crew.hands) {
    if (f.gone || !f.home.visible || !f.W || (f.home === hero.g && Math.cos(th) > 0.2)) continue;
    P2.copy(f.W);
    P2.y -= 0.3 * f.size;
    P2.applyMatrix4(VP);
    if (P2.z > 1) continue;
    const x = (P2.x * 0.5 + 0.5) * W,
      y = (0.5 - P2.y * 0.5) * H,
      k = (f.size * U * 13) / Math.max(4, cam.position.distanceTo(f.W)),
      d = Math.hypot((e.clientX - x) / (k * 0.42), (onStage(e.clientY) - y) / (k * 0.8));
    if (d < d0) {
      d0 = d;
      best = f;
    }
  }
  if (!best) return false;
  best.poke = t;
  play('knock');
  const l = hero.letters.find((l) => [l.who].flat().includes(best));
  if (l) hero.slip(l, t, { y: 0.34, hold: 0.9, a: 0.09 });
  const r = hero.reeve?.find((r) => r.s.who === best);
  if (r) tug(r.s);
  const s = acts[1].crews?.indexOf(best);
  if (s >= 0) acts[1].drop(s);
  if (best === acts[0].rider) acts[0].light_the(t);
  if (acts[2].men?.includes(best) || best === acts[2].ace) acts[2].nudge(t);
  return true;
};
const tug = (s) => {
  if (s && !s.drop) {
    s.drop = { t, y: 0.95, a: 0.03, hold: 1.5 };
    play('zip');
  }
};
if (!calm) {
  addEventListener('click', (e) => {
    if (e.target.closest?.('a,button,.ln')) return;
    if (!tap(e) && v < 0.02 && e.clientX > W * 0.82) goTo(1);
  });
  for (const a of document.querySelectorAll('.hero .top a'))
    for (const [n, k] of [
      ['focus', 1],
      ['blur', 0],
    ])
      a.addEventListener(n, () => {
        const s = hero.slats.find((s) => s.el === a);
        if (s) s.want = !!k;
      });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) S.away = performance.now();
    else if (S.away && performance.now() - S.away > 3000) {
      S.idle = t;
      hero.letters.forEach((l, i) =>
        hero.slip(l, t + 0.02 * i, { y: 0.12 + 0.1 * (i % 3), hold: 1.2 + 0.1 * (i % 5) }),
      );
    }
  });
}
const DO = {
  turn: () => goTo(1),
  front: () => goTo(0),
  tug: () => tug(hero.reeve?.[(DO.n = ((DO.n ?? -1) + 1) % (hero.reeve.length || 1))]?.s),
  fuse: () => {
    acts[0].light_the(t);
    if (still && acts[0].other) requestAnimationFrame(() => world.run(1));
  },
  drop: () => {
    DO.i = ((DO.i ?? -1) + 1) % 3;
    acts[1].drop(DO.i);
  },
  wobble: () => acts[2].nudge(t),
  bow: () => acts[3].enter(t),
};
for (const b of document.querySelectorAll('[data-do]')) b.addEventListener('click', () => DO[b.dataset.do]());
$('[data-sound]').addEventListener('click', (e) => {
  const on = toggle(),
    b = e.currentTarget;
  b.setAttribute('aria-pressed', on);
  b.textContent = on ? 'Sound off' : 'Sound on';
});
const HASH = { '#top': 0, '#studio': 2, '#talks': 3, '#writing': 4, '#find': 5 },
  visit = (smooth_) => {
    const k = HASH[location.hash];
    if (k == null) return;
    goTo(k, smooth_);
  };
addEventListener('hashchange', () => visit(false));
$('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  goTo(2, false);
  const h = $('#h-studio');
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
});
FACES.forEach((f, i) =>
  f.addEventListener('focusin', (e) => {
    if (preparing) return;
    const k = i ? i + 1 : 0;
    const r = e.target.getBoundingClientRect();
    if (Math.abs(where() - k) > 0.05 || r.top < 0 || r.bottom > port - 54) goTo(k, false, e.target);
  }),
);
const clock = () => {
  S.night = ((h) => h >= 22 || h < 6)(new Date().getHours());
  room.tell();
};
clock();
whileVisible(clock, { interval: 20000 });

// ---- begin
const jump = (u) => {
  v = was = u;
  S.ajar = 1;
  scrollTo({ top: stopAt(u), behavior: 'instant' });
  place(0);
};
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    paint();
    return house.tris;
  },
  hero,
  crew,
  house,
  acts,
  S,
  cam,
  ctx,
  DO,
  get v() {
    return v;
  },
  set v(k) {
    v = k;
  },
  get th() {
    return th;
  },
  step,
  paint,
  jump,
};
window.photograph = (u, warm = 20) => {
  jump(u);
  return world.run(warm);
};
let pending = 0;
apps.onFrame(({ app, d }) => {
  acts[0].choose(app, d, t);
  if (preparing || (!still && pin == null)) return;
  if (!house.soft || !still) return world.run(1);
  // Give the new playbill a frame before the software renderer draws the set.
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    if (app === apps.app) world.run(1);
  });
});
async function rehearse() {
  const before = v,
    ajar = S.ajar,
    all = [0.6, 1.4];
  for (const a of acts) all.push(a.k - 0.5, a.k);
  for (let i = 0; i < all.length; i++) {
    v = was = all[i];
    for (const a of acts) a.g.visible = Math.abs(v - a.k) < 0.97;
    place(0);
    scene.updateMatrixWorld(true);
    await house.warm(scene, cam);
    window.loading?.to((i + 1) / all.length);
    if (!window.loading?.spare()) break;
  }
  for (const a of acts) a.g.visible = false;
  v = was = before;
  S.ajar = ajar;
  place(0);
}
root.classList.add('developing');
fit();
root.classList.remove('live');
if (early(house.r.getContext())) {
  // The measured boards are ready but the lights are still warming up.
  // Leave the paper page in place and keep its links and selector live.
  if (hero.peep?.hatch) hero.glimmer();
  await house.warm(scene, cam);
  // While the page is held, set every scene of the evening once, so its
  // paint and lamps are ready before anybody walks in on them.
  if (window.loading?.spare() && !still)
    await rehearse().catch((e) => {
      console.error('Backstage: the rehearsal stopped', e);
    });
}
const restore = bookmark('.face');
root.classList.add('live');
if (changed()) fit();
preparing = false;
root.classList.remove('developing');
function enter() {
  visit(false);
  restore((i, section, control) => goTo(i ? i + 1 : 0, false, control));
}
if (pin != null) {
  jump(pin);
  if (q.has('ajar')) {
    S.ajar = +q.get('ajar');
    place(0);
  }
  world.run(+(q.get('warm') || 20));
  document.title += ' ready';
} else if (still) {
  const set = () => {
    const k = Math.round(where());
    if (k === set.k) return;
    set.k = k;
    v = was = k;
    S.ajar = 1;
    place(0);
    for (let i = 0; i < 24; i++) step(0.05);
    paint();
  };
  const again = () => {
    if (changed()) {
      if (fit()) set.k = -1;
      set();
    }
  };
  enter();
  root.classList.add('still', 'known');
  set();
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', again);
  if (q.has('still')) document.title += ' ready';
} else {
  enter();
  v = was = where();
  if (v > 0.05) {
    script.a = script.b = 1;
    S.ajar = 1;
  }
  place(0);
  paint();
  requestAnimationFrame((n) => {
    last = n;
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
    });
  });
}
