/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A page of still air, photographed so that the air itself shows. Everything on it is invisible: you see only what its warmth does to the air.
import { open, gl, soft, Program, WHOLE, cover, clamp, mix, smooth } from './air/gl.js';
import { Air } from './air/flow.js';
import { PLATE } from './air/lens.js';
import * as T from './air/things.js';
import { nameLines } from './kit/strokes.js';
import { before, tiles } from './words.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  title = document.title;
const canvas = $('.view');
open(canvas);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
root.classList.toggle('slim', root.clientWidth < innerHeight * 0.95);
root.classList.add('deep');
const air = new Air(),
  plate = new Program(WHOLE, PLATE),
  grain = T.grain(),
  stops = $$('.stop'),
  N = stops.length,
  texts = $$('[data-calm], .exits'),
  spots = Object.fromEntries($$('[data-spot]').map((e) => [e.dataset.spot, e])),
  touch = matchMedia('(pointer: coarse)').matches;
let W = 0,
  H = 0,
  slim = false,
  V = 1,
  quality = 1,
  t = 0,
  last = 0,
  at = -1,
  box = {},
  pics = {},
  colour = 1,
  wants = 1,
  slow = 16,
  calmed = [],
  rest = 0;
const hand = { x: 0, y: 0, vx: 0, vy: 0, on: 0, seen: false, moved: 0, tx: 0, ty: 0 },
  boom = { t: -1 },
  wick = { lit: 1, back: 0 },
  talk = { loud: 0, beat: 0, next: 0, push: 0, who: 0 };
const CREW = 4; // drawings of Botch and Fetch in each mood
const DT = soft ? 1 / 30 : 1 / 60;

/* ---- where the things are on the page ---- */
const PICS = {
  name: () => T.name(nameLines(slim ? { narrow: true } : { oneLine: true }), 0.15, slim ? 1.75 : 2),
  bomb: () => T.bomb,
  head: () => T.head,
  desk: () => T.desk,
  ice: () => T.ice,
  candle: () => T.candle,
};
function shape() {
  W = root.clientWidth;
  H = innerHeight;
  slim = W < H * 0.95;
  root.classList.toggle('slim', slim);
  root.style.setProperty('--h', H + 'px');
  const y = scrollY;
  box = {};
  for (const k in spots) {
    const r = spots[k].getBoundingClientRect();
    box[k] = [r.left, r.top + y, r.width, r.height];
  }
  const b = box.tiles,
    s = b[2] / (Math.max(5, tiles.length) * 1.1);
  box.letters = tiles.map(({ i }) => [
    b[0] + i * s * 1.12,
    b[1] + (b[3] - s) / 2 + [2, -3, 3, -2, 2][i % 5] * s * 0.02,
    s,
    s,
  ]);
  const put = (k, f, [, , w, h], id = '') => {
    const key = Math.round(w) + 'x' + Math.round(h) + id;
    if (pics[k]?.key === key) return;
    if (pics[k]) gl.deleteTexture(pics[k].t);
    const z = Math.min(2, 1600 / Math.max(w, h));
    pics[k] = { key, t: T.load(f(w * z, h * z)) };
  };
  for (const k in PICS) put(k, PICS[k](), box[k], slim);
  tiles.forEach(({ letter, i, late }) => put('l' + i, T.letter(letter, late), box.letters[i]));
  // Botch and Fetch stand by the bomb: a few drawings each, shown in turn
  const [bx, by, bw, bh] = box.bomb;
  box.crew = slim
    ? [bx + bw * 0.98, by + bh * 0.42, W * 0.44, W * 0.33]
    : [bx + bw * 0.78, by + bh * 0.68, bw * 0.5, bh * 0.36];
  for (let i = 0; i < CREW; i++)
    for (const glad of [0, 1]) put('crew' + glad + i, T.crew(i / 4, glad), box.crew);
  const hs = clamp(Math.min(W, H) * (slim ? 0.54 : 0.42), 170, 520);
  hand.w = hs * 0.6;
  hand.h = hs;
  put('hand', T.hand, [0, 0, hand.w, hand.h]);
  const c = box.candle;
  hand.f = [c[2] * 0.32, c[2] * 0.32 * 2.2];
  put('flame', T.flame, [0, 0, ...hand.f]);
  calmed = texts.map((e) => {
    const r = e.getBoundingClientRect();
    return [r.left, r.top + y, r.right, r.bottom + y];
  });
}
function fine() {
  const c = (soft ? (pinned || still ? 1.15 : 2) : 1) / Math.sqrt(quality),
    page = Math.sqrt((W * H) / 1.3e6),
    k = c * Math.max(0.6, page);
  air.skin = clamp(3.1 * page, 1.35, 5);
  air.size(W, H, [3.6 * k, 1.75 * k, 3.4 * k]);
  V = Math.min(devicePixelRatio || 1, 2, Math.sqrt((soft ? (pinned || still ? 4e6 : 1.3e6) : 6e6) / (W * H)));
  const w = Math.round(W * V),
    h = Math.round(H * V);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}
const top = (i) => stops[i].offsetTop,
  whole = () => document.documentElement.scrollHeight - H;

/* ---- one moment ---- */
function step(dt) {
  t += dt;
  const y = scrollY,
    d = at < 0 ? 0 : y - at;
  at = y;
  air.shift = Math.abs(d) > H * 0.98 ? [0, 0] : [0, d];
  if (Math.abs(d) > H * 0.98) clear();
  const on = (r) => r[1] - y < H * 1.08 && r[1] + r[3] - y > -H * 0.08,
    rect = (r) => [r[0], r[1] - y, r[0] + r[2], r[1] + r[3] - y],
    list = [],
    P = [],
    put = (k, r, ...how) => {
      if (on(r)) list.push([pics[k].t, rect(r), ...how]);
    };
  put('name', box.name, 1, 1);
  put('desk', box.desk, 1, 1);
  put('ice', box.ice, 1, 1);
  put('head', box.head, 1, 1);
  // the studio: a bomb that is only lukewarm, until it isn't
  const b = box.bomb;
  if (boom.t >= 0) {
    const was = boom.t;
    boom.t += dt;
    if (boom.t > 11) boom.t = -1;
    const s = Math.min(b[2] / 48, b[3] / 50),
      tip = [b[0] + (b[2] - 48 * s) / 2 + 39.5 * s, b[1] + b[3] - 50 * s + 10.5 * s - y],
      mid = [b[0] + (b[2] - 48 * s) / 2 + 19.5 * s, b[1] + b[3] - 19 * s - y];
    if (was < BANG) {
      P.push({
        x: tip[0] + Math.sin(t * 61) * s * 1.5,
        y: tip[1],
        r: s * 3.4,
        t: 1.7,
        heat: 0.8,
        vx: Math.sin(t * 47) * 260,
        vy: -260 + Math.cos(t * 39) * 200,
        push: 0.5,
      });
      if (Math.floor(was * 9) !== Math.floor(boom.t * 9))
        air.hits.push({ x: tip[0], y: tip[1], r: 7, a: 0.5 });
    }
    if (was < BANG && boom.t >= BANG) {
      air.hits.push({ x: mid[0], y: mid[1], r: b[2] * 0.055, a: 15 });
      thump();
    }
    const k = boom.t - BANG;
    air.blow = k >= 0 && k < 0.16 ? [mid[0], mid[1], b[2] * 0.19, 34 * (1 - k / 0.2)] : [0, 0, 1, 0];
  }
  const gone = boom.t >= BANG && boom.t < 9.4;
  if (!gone) put('bomb', b, 0.82, 1);
  put('crew' + (gone ? 1 : 0) + (still ? 1 : Math.floor(t * 5) % CREW), box.crew, 0.9, 1);
  box.letters.forEach((r, i) => {
    if (!tiles[i].late) return put('l' + i, r, 1, 1);
    const k =
      still && boom.t < 0
        ? 0
        : boom.t < 0
          ? 0
          : smooth(BANG + 0.5 + (i - before.length) * 0.35, BANG + 1.5 + (i - before.length) * 0.35, boom.t) *
            (1 - smooth(10, 11, boom.t));
    if (k > 0.001) put('l' + i, [r[0], r[1] + (1 - k) * r[3] * 1.6, r[2], r[3]], k, 1);
  });
  // the kettle's cousin: a cup breathing steam
  if (on(box.desk)) {
    const r = box.desk;
    P.push({
      x: r[0] + r[2] * (0.825 + Math.sin(t * 1.3) * 0.03),
      y: r[1] - y + r[3] * 0.47,
      r: r[2] * 0.05,
      t: 1.15,
      heat: 0.12,
      vx: Math.sin(t * 0.9) * 24,
      vy: -46,
      push: 0.1,
    });
  }
  // somebody talking
  if (on(box.head)) {
    const r = box.head,
      x = r[0] + r[2] * T.MOUTH[0],
      my = r[1] - y + r[3] * T.MOUTH[1];
    talk.next -= dt;
    if (talk.next < 0) {
      talk.beat = 0.5 + Math.random() * 0.7 + talk.loud * 0.5;
      talk.next = Math.random() < 0.16 ? 0.9 + Math.random() * 0.6 : 0.13 + Math.random() * 0.2;
      talk.lean = (Math.random() - 0.3) * 70;
      if (hum.on) say(talk.beat);
      air.hits.push({ x: x + 6, y: my, r: 7, a: 0.5 * talk.beat });
    }
    talk.beat *= Math.exp(-dt * 6);
    P.push({
      x: x + r[2] * 0.03,
      y: my,
      r: r[2] * 0.035 + 3,
      t: 0.62,
      heat: talk.beat,
      vx: 190 + talk.beat * 820,
      vy: talk.lean || 20,
      push: Math.min(1, talk.beat * 1.3),
    });
    talk.loud *= Math.exp(-dt * 0.7);
  }
  // a candle
  if (on(box.candle)) {
    const r = box.candle,
      x = r[0] + r[2] * 0.5,
      wy = r[1] - y + r[3] * 0.285;
    if (wick.back > 0 && (wick.back -= dt) <= 0) wick.lit = 0.01;
    if (wick.lit > 0 && wick.back <= 0) wick.lit = Math.min(1, wick.lit + dt * 1.6);
    const k = wick.lit,
      [fw, fh] = hand.f,
      sway = Math.sin(t * 2.1) * 0.02 + Math.sin(t * 5.3) * 0.012;
    put('candle', r, 1, 1);
    if (k > 0) {
      put('flame', [x - (fw / 2) * k + sway * fw * 2, wy + y - fh * k, fw * k, fh * k], 1, 1);
      P.push({
        x: x + sway * fw * 3,
        y: wy - fh * k * 0.9,
        r: fw * 0.34,
        t: 1.6,
        heat: 0.5 * k,
        vx: sway * 60,
        vy: -120,
        push: 0.25 * k,
      });
    } else P.push({ x, y: wy, r: 3, t: 0.8, heat: 0.5, vx: 0, vy: -20, push: 0 });
    if (wick.puff > 0) {
      wick.puff -= dt;
      P.push({
        x: x + wick.side * fw * 1.1,
        y: wy - fh * 0.5,
        r: fw * 0.7,
        t: 0.25,
        heat: 0.25,
        vx: -wick.side * 900,
        vy: -30,
        push: 0.8,
      });
    }
  }
  // your hand
  const e = 1 - Math.exp(-dt * 14),
    px = hand.x,
    py = hand.y;
  hand.x = mix(hand.x, hand.tx, e);
  hand.y = mix(hand.y, hand.ty, e);
  hand.vx = (hand.x - px) / dt;
  hand.vy = (hand.y - py) / dt;
  hand.on = clamp(hand.on + (hand.seen ? dt * 3 : -dt * 3));
  air.hand = [clamp(hand.vx, -900, 900), clamp(hand.vy, -900, 900)];
  if (hand.on > 0.02) {
    const x0 = hand.x - hand.w * T.TIP[0],
      y0 = hand.y - hand.h * T.TIP[1];
    list.push([pics.hand.t, [x0, y0, x0 + hand.w, y0 + hand.h], hand.on, 1, 0, 1]);
  }
  air.things(list);
  air.points = P;
  air.step(dt, soft ? 12 : 24);
  colour = still ? wants : mix(colour, wants, 1 - Math.exp(-dt * 3));
  if (Math.abs(colour - wants) < 0.002) colour = wants;
}
const BANG = 1.7;
function clear() {
  for (const l of [air.v, air.t, air.a, air.s]) for (const s of l) s.begin([0, 0, 0, 0]);
  air.shift = [0, 0];
}
const calm = new Float32Array(24);
function draw() {
  calm.fill(0);
  let n = 0;
  const y = scrollY;
  for (const r of calmed)
    if (n < 6 && r[3] - y > -40 && r[1] - y < H + 40)
      calm.set([r[0] - 12, r[1] - y - 8, r[2] + 12, r[3] - y + 8], 4 * n++);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.disable(gl.BLEND);
  plate.use({
    uT: air.t[0].t[0],
    uS: air.s[0].t[0],
    uK: air.h[0].t[0],
    uFine: soft && !pinned && !still ? 0 : 1,
    uGrain: grain,
    uR: [W, H],
    uRes: [canvas.width, canvas.height],
    uFilter: colour,
    uAngle: 0.62 + Math.sin(t * 0.11) * 0.1,
    uGain: 1,
    uOn: 1,
    uCalm: calm,
  });
  cover();
}

/* ---- sound: warm air, a snap, a thump, all made here ---- */
const hum = { on: false };
let ears, out, hush;
$('[data-sound]').onclick = (e) => {
  const b = e.currentTarget;
  hum.on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', hum.on);
  b.textContent = hum.on ? 'Sound off' : 'Sound on';
  if (hum.on && !ears) {
    ears = new AudioContext();
    const n = (hush = ears.createBuffer(1, ears.sampleRate * 2, ears.sampleRate)),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = ears.createDynamicsCompressor();
    out.connect(ears.destination);
    const s = ears.createBufferSource(),
      f = ears.createBiquadFilter(),
      g = ears.createGain();
    s.buffer = n;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.value = 240;
    g.gain.value = 0.09;
    s.connect(f).connect(g).connect(out);
    s.start();
  }
  hum.on ? ears.resume() : ears.suspend();
};
function blow(len, hz, end, loud, Q = 0.8, type = 'bandpass') {
  if (!hum.on) return;
  const a = ears.currentTime,
    s = ears.createBufferSource(),
    f = ears.createBiquadFilter(),
    g = ears.createGain();
  s.buffer = hush;
  s.loop = true;
  f.type = type;
  f.Q.value = Q;
  f.frequency.setValueAtTime(hz, a);
  f.frequency.exponentialRampToValueAtTime(end, a + len);
  g.gain.setValueAtTime(0, a);
  g.gain.linearRampToValueAtTime(loud, a + 0.004);
  g.gain.exponentialRampToValueAtTime(0.001, a + len);
  s.connect(f).connect(g).connect(out);
  s.start(a, Math.random());
  s.stop(a + len);
}
const snap = () => {
    blow(0.05, 2600, 1700, 0.9, 3);
    blow(0.16, 900, 500, 0.18, 2);
  },
  say = (k) => blow(0.16, 480 + Math.random() * 300, 380, 0.12 * k, 5),
  thump = () => {
    if (!hum.on) return;
    blow(2.4, 900, 60, 1.1, 0.4, 'lowpass');
    const a = ears.currentTime,
      o = ears.createOscillator(),
      g = ears.createGain();
    o.frequency.setValueAtTime(110, a);
    o.frequency.exponentialRampToValueAtTime(28, a + 0.7);
    g.gain.setValueAtTime(1, a);
    g.gain.exponentialRampToValueAtTime(0.001, a + 0.9);
    o.connect(g).connect(out);
    o.start(a);
    o.stop(a + 1);
  };

/* ---- hands ---- */
const reach = (e, first) => {
  hand.tx = e.clientX;
  hand.ty = e.clientY;
  if (first || (!hand.seen && hand.on < 0.02)) {
    hand.x = hand.tx;
    hand.y = hand.ty;
  }
  hand.seen = true;
  hand.moved = performance.now();
};
addEventListener('pointermove', (e) => reach(e));
document.addEventListener('pointerleave', () => {
  hand.seen = false;
});
addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse') hand.seen = false;
});
addEventListener('pointercancel', () => {
  hand.seen = false;
});
addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest('a, button')) return;
  reach(e, e.pointerType !== 'mouse');
  air.hits.push({ x: e.clientX, y: e.clientY, r: 9, a: 3.2 });
  snap();
  const c = box.candle,
    y = e.clientY + scrollY;
  if (e.clientX > c[0] - 20 && e.clientX < c[0] + c[2] + 20 && y > c[1] - 40 && y < c[1] + c[3] * 0.4)
    puff(e.clientX < c[0] + c[2] / 2 ? -1 : 1);
});
function puff(side = 1) {
  wick.lit = 0;
  wick.back = 4;
  wick.puff = 0.35;
  wick.side = side;
  blow(0.5, 700, 300, 0.5);
}
$('[data-light]').onclick = () => {
  if (boom.t < 0 || boom.t > 8) boom.t = 0;
  wake();
};
$('[data-blow]').onclick = () => {
  puff(slim ? -1 : 1);
  wake();
};
$('[data-colour]').onclick = (e) => {
  wants = 1 - wants;
  root.classList.toggle('bare', !wants);
  e.currentTarget.setAttribute('aria-pressed', !!wants);
  wake();
};
for (const a of $$('.talks a'))
  for (const n of ['pointerenter', 'focus'])
    a.addEventListener(n, () => {
      talk.loud = 1;
      talk.next = 0;
    });
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });

/* ---- time ---- */
let owed = 0;
const wake = () => {
  if (still) settle();
};
function settle() {
  for (let i = 0; i < 6; i++) step(DT);
  rest = 90;
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) {
    last = now;
    return;
  }
  const gap = Math.max(0, now - last);
  last = now;
  if (still) {
    if (scrollY !== at) rest = 150;
    if (rest <= 0) return;
    for (let i = 0; i < 10; i++, rest--) step(1 / 30);
    draw();
    return;
  } // with motion off the air is worked out ahead and shown at rest
  if (gap < 1500) {
    slow = mix(slow, gap, 0.05);
    if (slow > 27 && quality > (soft ? 0.7 : 0.3) && t > 1) {
      quality *= 0.8;
      slow = 17;
      fine();
    }
  }
  owed = Math.min(owed + gap / 1000, DT * (soft ? 1 : 3));
  let n = 0;
  while (owed >= DT * 0.98 && n++ < 3) {
    step(DT);
    owed -= DT;
  }
  draw();
}
function run(n) {
  for (let i = 0; i < Math.round((n * 0.05) / DT); i++) step(DT);
  draw();
  return n;
}
const show = (u) => {
  const i = Math.min(N - 2, Math.floor(u)),
    y = mix(top(i), top(i + 1), u - i);
  scrollTo({ top: Math.min(y, whole()), behavior: 'instant' });
  at = -1;
  clear();
};
window.world = { run };
window.photograph = (u, warm = 40) => {
  show(clamp(u, 0, N - 1));
  return run(warm);
};
const start = () => {
  if (innerWidth < 2 || innerHeight < 2) return setTimeout(start, 60);
  shape();
  fine();
  clear();
  if (pinned) {
    show(clamp(+q.get('u') || 0, 0, N - 1));
    run(+(q.get('warm') || 60));
  } else run(soft ? 14 : 22);
  root.classList.add('lit');
  if (pinned || still) document.title = title + ' ready';
  last = performance.now();
  if (!pinned) requestAnimationFrame(frame);
  let timer;
  const again = () => {
    if (innerWidth < 2) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const was = W + 'x' + H + pics.name.key;
      shape();
      fine();
      at = scrollY;
      rest = 90;
      if (was === W + 'x' + H + pics.name.key) return;
      if (pinned) {
        show(+q.get('u') || 0);
        run(+(q.get('warm') || 60));
      } else run(soft ? 6 : 14);
    }, 120);
  };
  let iw = innerWidth,
    ih = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === iw && touch && Math.abs(innerHeight - ih) < 130) return;
    iw = innerWidth;
    ih = innerHeight;
    again();
  });
  document.fonts?.ready.then(again);
};
start();
