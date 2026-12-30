/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /afterarc/: the page is the arena. A ring stands round the name, the ball is in play inside it, and the letters are what
// it hits. Scroll, and the ring opens until it runs round the whole screen, with the crescent going along its edge. The
// sections stand behind crystal, and the ball breaks it when you reach them. At the end the ring closes round the button.
// A tap is Blast: a ring of force runs out from the finger and shatters everything on the screen.
import { clamp, dice, mix, smooth, turn } from '../_base/assets/site/toys/play.js';
import { box, clock, layer, letters, on, power, scroll, scrolled, shaped, surface, taps } from './stage.js';

const SLOW = 0.95; // of the ring's width, each second, at the first catch
const FASTER = 0.045; // with each catch, up to
const FAST = 1.5;
const BEND = 1.1; // radians: as far as a catch near the edge of the crescent turns the line
const DASH = 1500; // points a second: the crescent waits until it has to be this quick
const TAIL = 15;
const BLAST = 1250; // points a second
const OPENS = 0.68; // of the screen: a section that comes this high is open, ball or no ball
const [MINT, DEEP, PALE, AMBER] = ['#a4f5dc', '#52b5ac', '#f0fff5', '#ffcf89'];
const roll = dice(23);
const $ = (q, from = document) => from.querySelector(q);

const canvas = layer('arena');
let c;
let ratio = 1;
let [W, H] = [innerWidth, innerHeight];
let phone = false;
let time = 0;
const ring = { x: 0, y: 0, a: 1, b: 1, n: 2 }; // |x / a|^n + |y / b|^n = 1: a circle, or the edge of the screen
// Every ball has its own crescent, and is always caught.
const pair = (x, y, at) => ({
  x,
  y,
  vx: 1,
  vy: 0,
  r: 8,
  at,
  push: 0,
  rally: 0,
  tail: [],
  meet: null,
  fresh: 0,
});
const pairs = [pair(0, 0, 1.2)];
let long = 60;
let rested = 0;
let flash = 0;
let blast = null;
let shards = [];
let stages = [];
let plates = [];
let gems = [];
const titles = letters($('.hero h1')).map((el) => ({
  el,
  hits: 0,
  jolt: 0,
  dx: 0,
  dy: 0,
  gone: 0,
  is: 'letter',
}));

// --- the ring
const far = (t) => {
  const [p, q] = [Math.abs(Math.cos(t)) / ring.a, Math.abs(Math.sin(t)) / ring.b];
  return (p ** ring.n + q ** ring.n) ** (-1 / ring.n);
};
const spot = (t, less = 0) => {
  const r = far(t) - less;
  return [ring.x + Math.cos(t) * r, ring.y + Math.sin(t) * r];
};
const outside = (x, y) => {
  const [a, b] = [ring.a - 13, ring.b - 13];
  return Math.abs((x - ring.x) / a) ** ring.n + Math.abs((y - ring.y) / b) ** ring.n > 1;
};
// The way in, straight from the edge.
const inward = (x, y) => {
  const [dx, dy] = [x - ring.x, y - ring.y];
  const gx = (Math.sign(dx) * (Math.abs(dx) / ring.a) ** (ring.n - 1)) / ring.a;
  const gy = (Math.sign(dy) * (Math.abs(dy) / ring.b) ** (ring.n - 1)) / ring.b;
  return Math.atan2(-gy, -gx);
};

function frameNow() {
  const y = scrollY;
  const [first, last] = stages;
  const edge = { x: W / 2, y: H / 2, a: W / 2 - 3, b: H / 2 - 3, n: phone ? 9 : 11 };
  const [open, close] = [
    smooth((y - first.y * 0.25) / (H * 0.62)),
    last ? smooth((y + H - (last.y - last.r) - H * 0.25) / last.way) : 0,
  ];
  const circle = close > 0 ? last : first;
  const t = power.level === 'still' ? 0 : close > 0 ? 1 - close : open;
  const e = { x: circle.x, y: circle.y - y, a: circle.r, b: circle.r, n: 2 };
  for (const k in ring) ring[k] = mix(e[k], edge[k], t);
  ring.n = mix(2, edge.n, t ** 2.2);
  return t;
}

// --- what the ball can hit. Everything has a place on the page.
function things() {
  const out = [];
  const top = scrollY;
  for (const l of titles)
    if (!l.gone && l.y - top > -40 && l.y - top < H + 40) out.push({ of: l, x: l.x, y: l.y - top, r: l.r });
  for (const g of gems)
    if (g.grown > 0.8 && g.y - top > 0 && g.y - top < H) out.push({ of: g, x: g.x, y: g.y - top, r: g.r });
  return out;
}

function hit(one, a) {
  if (one.is === 'solid') return;
  Object.assign(one, { jolt: 1, dx: Math.cos(a) * 5, dy: Math.sin(a) * 5 });
  if (++one.hits >= 2) shatter(one, a);
}

function shatter(one, from, blown) {
  one.hits = 0;
  if (one.is === 'letter') {
    // A ball leaves the name readable. A Blast takes all of it, and it grows back letter by letter.
    if (!blown && titles.filter((l) => l.gone).length > 2) return;
    one.gone = blown ? 0.3 - titles.indexOf(one) * 0.05 : 0.01;
    burst(one.x, one.y, one.r * 1.1, from, 12, one.mint ? [MINT, DEEP, PALE] : [PALE, MINT, '#ffffff']);
    return;
  }
  Object.assign(one, { grown: 0, wait: roll.between(2.5, 5) });
  burst(one.x, one.y, one.r, from, 10, [MINT, DEEP, PALE]);
  const set = gems.filter((g) => g.set === one.set);
  if (set.length < 4 || set.some((g) => g.grown)) return;
  flash = 1;
  for (const g of set) g.wait = 0.8;
}

function burst(x, y, r, from, many, inks) {
  for (let k = 0; k < many; k++) {
    const a = from + roll.between(-1.5, 1.5);
    const v = roll.between(60, 420);
    const s = r * roll.between(0.25, 0.7);
    shards.push({
      x: x + roll.between(-r, r) * 0.5,
      y: y + roll.between(-r, r) * 0.5,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      a: roll() * 6,
      va: roll.between(-12, 12),
      p: [0, -s, s * 0.6, s * 0.4, -s * 0.5, s * 0.6],
      ink: inks[k % inks.length],
      life: 1,
      long: roll.between(0.5, 0.9),
    });
  }
}

// --- the crystal in front of a section: a slab of facets
function slab(el) {
  const b = box(el);
  const p = {
    el,
    x: b.x - 10,
    y: b.y - 4,
    w: b.w + 20,
    h: b.h + 8,
    open: false,
    cut: [],
    adds: /Add balls/.test(el.textContent),
  };
  const cols = Math.max(2, Math.round(p.w / 105));
  const rows = Math.max(2, Math.round(p.h / 90));
  const at = (i, j) => {
    const side = i === 0 || i === cols;
    const end = j === 0 || j === rows;
    return [
      ((i + (side ? 0 : roll.between(-0.32, 0.32))) / cols) * p.w,
      ((j + (end ? 0 : roll.between(-0.32, 0.32))) / rows) * p.h,
    ];
  };
  const grid = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: cols + 1 }, (_, i) => at(i, j)),
  );
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [q, r, s, t] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      const flip = roll() < 0.5;
      for (const tri of flip
        ? [
            [q, r, s],
            [q, s, t],
          ]
        : [
            [q, r, t],
            [r, s, t],
          ])
        p.cut.push({ tri, tone: facet(roll()) });
    }
  return p;
}
// Cold green glass, now and then a facet that catches the light.
const facet = (v) =>
  v > 0.93
    ? '#a4f5dc'
    : v > 0.84
      ? '#4fa89f'
      : `rgb(${Math.round(mix(8, 26, v))}, ${Math.round(mix(44, 96, v))}, ${Math.round(mix(50, 98, v))})`;

function breaks(p, x, y) {
  if (p.open) return;
  p.open = true;
  if (p.adds) split();
  for (const f of p.cut) {
    const mx = p.x + (f.tri[0][0] + f.tri[1][0] + f.tri[2][0]) / 3;
    const my = p.y + (f.tri[0][1] + f.tri[1][1] + f.tri[2][1]) / 3;
    const a = Math.atan2(my - y, mx - x);
    const d = Math.hypot(mx - x, my - y);
    const v = 160 + 26000 / (d + 60) + roll.between(0, 130);
    shards.push({
      x: mx,
      y: my,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      a: 0,
      va: roll.between(-7, 7),
      p: f.tri.flatMap(([px, py]) => [p.x + px - mx, p.y + py - my]),
      ink: f.tone,
      life: 1,
      wait: d / 2600, // the break runs through it
      long: roll.between(0.55, 1),
    });
  }
}

// --- the balls
// One when things are moving, nought when somebody has stopped to read: the balls go slowly then, and give way to the words.
const busy = () => clamp(1.6 - rested * 0.35);
const pace = (b) =>
  clamp(Math.min(ring.a, ring.b) * 2, 330, 900) *
  Math.min(FAST, SLOW + b.rally * FASTER) *
  mix(0.4, 1, busy()) *
  (1 + b.fresh * 0.8);

function look(b) {
  let { x, y } = b;
  const v = Math.hypot(b.vx, b.vy) || 1;
  let way = 0;
  const go = 14;
  while (way < 3000 && !outside(x, y)) {
    x += (b.vx / v) * go;
    y += (b.vy / v) * go;
    way += go;
  }
  b.meet = { at: Math.atan2(y - ring.y, x - ring.x), way };
}

function fly(b, all, dt) {
  const v = pace(b);
  const now = Math.hypot(b.vx, b.vy) || 1;
  b.vx *= v / now;
  b.vy *= v / now;
  b.tail.unshift([b.x, b.y + scrollY]);
  if (b.tail.length > TAIL) b.tail.pop();
  const parts = Math.max(1, Math.ceil((v * dt) / 7));
  for (let k = 0; k < parts; k++) {
    b.x += (b.vx * dt) / parts;
    b.y += (b.vy * dt) / parts;
    for (const one of all) {
      const [dx, dy] = [b.x - one.x, b.y - one.y];
      const d = Math.hypot(dx, dy) || 1;
      const into = (b.vx * dx + b.vy * dy) / d;
      if (d > one.r + b.r || into >= 0) continue;
      b.vx -= (2 * into * dx) / d;
      b.vy -= (2 * into * dy) / d;
      hit(one.of, Math.atan2(-dy, -dx));
      break;
    }
    for (const p of plates)
      if (!p.open && b.x > p.x && b.x < p.x + p.w && b.y + scrollY > p.y && b.y + scrollY < p.y + p.h) {
        breaks(p, b.x, b.y + scrollY);
        b.vy *= -1;
      }
    if (outside(b.x, b.y)) {
      caught(b, all);
      break;
    }
  }
}

function caught(b, all) {
  let a = Math.atan2(b.y - ring.y, b.x - ring.x);
  // Back onto the inside of the edge, wherever the ring has moved to.
  let r = far(a) - b.r - 6;
  while (r > 0 && outside(ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r)) r -= 2;
  [b.x, b.y] = [ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r];
  const straight = inward(b.x, b.y);
  // Towards the section that comes next, or towards something else that can break.
  const next = plates.find((p) => !p.open && p.y - scrollY < H * 0.95 && p.y + p.h - scrollY > 0);
  const goals = next
    ? [[next.x + next.w * roll.between(0.2, 0.8), Math.min(H - 20, next.y - scrollY + next.h * 0.4)]]
    : all.filter((o) => o.of.is !== 'solid').map((o) => [o.x, o.y]);
  // Now and then round the side, or it would stay on one side of the name.
  if (!next && b.rally % 3 === 1)
    goals.splice(0, goals.length, ...[-1, 1].map((s) => [ring.x + s * ring.a * 0.94, ring.y]));
  const near = goals
    .map(([x, y]) => turn(Math.atan2(y - b.y, x - b.x) - straight))
    .filter((d) => Math.abs(d) < BEND);
  const bend = near.length
    ? near[Math.floor(roll() * near.length)] + roll.between(-0.05, 0.05)
    : roll.between(-0.75, 0.75);
  a = straight + bend;
  const v = pace(b);
  Object.assign(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, push: 1 });
  b.rally++;
}

function steer(b, dt) {
  look(b);
  const left = b.meet.way / pace(b);
  const to = turn(b.meet.at - b.at);
  const need = Math.abs(to * far(b.at)) / Math.max(left, dt);
  if (left < dt * 1.5) b.at += to;
  else if (need > DASH) b.at += (to / left) * dt;
  else b.at += clamp(scroll.speed * Math.PI, -5, 5) * dt + clamp(to, -0.9, 0.9) * dt; // half a turn for a screen
  b.at = turn(b.at);
  b.push *= Math.exp(-dt * 9);
  b.fresh *= Math.exp(-dt * 1.6);
}

// "Add balls": the one in play becomes three.
function split() {
  const [b] = pairs;
  if (pairs.length > 1 || power.level !== 'full') return;
  for (const s of [-1, 1]) {
    const more = pair(b.x, b.y, b.at + s * 2.1);
    const a = Math.atan2(b.vy, b.vx) + s * 0.7;
    pairs.push(
      Object.assign(more, { vx: Math.cos(a) * 500, vy: Math.sin(a) * 500, r: b.r * 0.85, fresh: 1 }),
    );
  }
}

function goBlast(x, y) {
  blast = { x, y: y + scrollY, reach: 0, met: new Set() };
  flash = 0.6;
}

function spread(all, dt) {
  if (!blast) return;
  blast.reach += BLAST * dt;
  const y0 = blast.y - scrollY;
  const reached = (x, y, what) => {
    if (blast.met.has(what) || Math.hypot(x - blast.x, y - y0) > blast.reach) return false;
    return !!blast.met.add(what);
  };
  for (const one of all)
    if (one.of.is !== 'solid' && reached(one.x, one.y, one.of))
      shatter(one.of, Math.atan2(one.y - y0, one.x - blast.x), true);
  for (const b of pairs)
    if (reached(b.x, b.y, b)) {
      const a = Math.atan2(b.y - y0, b.x - blast.x);
      Object.assign(b, { vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, fresh: 1 });
    }
  for (const p of plates) {
    const [x, y] = [clamp(blast.x, p.x, p.x + p.w), clamp(blast.y, p.y, p.y + p.h)];
    if (!p.open && p.y - scrollY < H && reached(x, y - scrollY, p)) breaks(p, blast.x, blast.y);
  }
  if (blast.reach > Math.hypot(W, H) * 1.1) blast = null;
}

// --- everything a step does
function step(dt, now) {
  time = now;
  scrolled(dt);
  rested = Math.abs(scroll.speed) > 0.05 || scrollY < H * 0.3 ? 0 : rested + dt;
  frameNow();
  const all = things();
  for (const b of pairs) {
    if (outside(b.x, b.y)) caught(b, all);
    steer(b, dt);
    fly(b, all, dt);
  }
  spread(all, dt);
  for (const p of plates)
    if (!p.open && p.y + Math.min(p.h * 0.5, 120) - scrollY < H * OPENS)
      breaks(
        p,
        p.x + p.w * 0.5 + clamp(pairs[0].x - p.x - p.w * 0.5, -p.w / 2, p.w / 2),
        clamp(pairs[0].y + scrollY, p.y, p.y + p.h),
      );
  flash *= Math.exp(-dt * 3);
  for (const s of shards) {
    if (s.wait > 0) {
      s.wait -= dt;
      continue;
    }
    s.life -= dt / s.long;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 500 * dt;
    s.a += s.va * dt;
  }
  shards = shards.filter((s) => s.life > 0);
  for (const g of gems) {
    g.jolt *= Math.exp(-dt * 9);
    if (g.wait > 0) g.wait -= dt;
    else g.grown = Math.min(1, g.grown + dt * 3);
  }
  for (const l of titles) {
    l.jolt *= Math.exp(-dt * 8);
    if (l.gone) l.gone += dt;
    const back = l.gone > 1.1 ? (l.gone - 1.1) / 0.45 : 0;
    if (back >= 1) l.gone = 0;
    const size = l.gone
      ? back
        ? smooth(back) * (1 + Math.sin(back * Math.PI) * 0.35)
        : 0
      : 1 + l.jolt * 0.14;
    const says =
      size === 1 || (l.jolt < 0.01 && !l.gone)
        ? ''
        : `translate(${(l.dx * l.jolt).toFixed(1)}px, ${(l.dy * l.jolt).toFixed(1)}px) rotate(${(l.jolt * 0.16 * Math.sign(l.dx || 1)).toFixed(3)}rad) scale(${size.toFixed(3)})`;
    if (says !== l.says) l.el.style.transform = l.says = says;
  }
  picture();
}

// --- one picture
function crystal(x, y, r, jolt, cracked) {
  c.save();
  c.translate(x, y);
  c.rotate(jolt * 0.4);
  c.scale(1 + jolt * 0.2, 1 + jolt * 0.2);
  const [t, b, l, q, m] = [
    [0, -r],
    [0, r * 1.15],
    [-r * 0.8, -r * 0.06],
    [r * 0.8, -r * 0.06],
    [0, r * 0.12],
  ];
  for (const [ink, ...points] of [
    ['#f0fff5', t, m, l],
    ['#bff9df', t, q, m],
    ['#52b5ac', m, q, b],
    ['#79ddc1', l, m, b],
  ]) {
    c.beginPath();
    points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = ink;
    c.fill();
  }
  if (cracked) {
    c.beginPath();
    c.moveTo(-r * 0.5, -r * 0.4);
    c.lineTo(-r * 0.1, -r * 0.05);
    c.lineTo(-r * 0.2, r * 0.3);
    c.lineTo(r * 0.35, r * 0.55);
    c.lineWidth = Math.max(1.2, r * 0.1);
    c.strokeStyle = '#06211f';
    c.stroke();
  }
  c.restore();
}

function picture() {
  const top = scrollY;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, W, H);
  // the rim
  c.beginPath();
  for (let i = 0; i <= 96; i++) {
    const [q, w] = [Math.cos((i / 48) * Math.PI), Math.sin((i / 48) * Math.PI)];
    const [x, y] = [
      ring.x + ring.a * Math.sign(q) * Math.abs(q) ** (2 / ring.n),
      ring.y + ring.b * Math.sign(w) * Math.abs(w) ** (2 / ring.n),
    ];
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.lineWidth = 1.5 + flash * 5;
  c.strokeStyle = `rgba(164, 245, 220, ${0.3 + flash * 0.7})`;
  c.stroke();
  c.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
  // slabs in front of what is still to be read
  c.lineJoin = 'round';
  for (const p of plates) {
    if (p.open || p.y > top + H || p.y + p.h < top) continue;
    const shine = ((time * 0.22 + p.y * 0.001) % 1.6) * (p.w + 200) - 100;
    for (const f of p.cut) {
      c.beginPath();
      f.tri.forEach(([x, y], i) => (i ? c.lineTo(p.x + x, p.y + y) : c.moveTo(p.x + x, p.y + y)));
      c.closePath();
      const mid = (f.tri[0][0] + f.tri[1][0] + f.tri[2][0]) / 3;
      c.fillStyle = f.tone;
      c.fill();
      const lit = clamp(1 - Math.abs(mid - shine) / 70);
      if (lit > 0) {
        c.fillStyle = `rgba(130, 235, 210, ${lit * 0.4})`;
        c.fill();
      }
      const low = p.y + (f.tri[0][1] + f.tri[1][1] + f.tri[2][1]) / 3 - top;
      for (const b of pairs) {
        const warm = clamp(1 - Math.hypot(p.x + mid - b.x, low - b.y) / 190);
        if (!warm) continue;
        c.fillStyle = `rgba(255, 207, 137, ${warm * 0.55})`;
        c.fill();
      }
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(196, 255, 234, .38)';
      c.stroke();
    }
  }
  for (const g of gems)
    if (g.is === 'gem' && g.grown > 0 && g.y > top - 30 && g.y < top + H + 30)
      crystal(g.x + g.dx * g.jolt, g.y + g.dy * g.jolt, g.r * smooth(g.grown), g.jolt, g.hits);
  for (const s of shards) {
    c.save();
    c.translate(s.x, s.y);
    c.rotate(s.a);
    c.globalAlpha = clamp(s.life * 1.6);
    c.beginPath();
    c.moveTo(s.p[0], s.p[1]);
    c.lineTo(s.p[2], s.p[3]);
    c.lineTo(s.p[4], s.p[5]);
    c.closePath();
    c.fillStyle = s.ink;
    c.fill();
    if (s.wait === undefined || s.wait <= 0) {
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(214, 255, 240, .5)';
      c.stroke();
    }
    c.restore();
  }
  // where the balls have been
  for (const b of pairs)
    for (let i = b.tail.length - 1; i > 0; i--) {
      c.beginPath();
      c.arc(b.tail[i][0], b.tail[i][1], b.r * (1 - i / TAIL) * 0.9, 0, 7);
      c.fillStyle = `rgba(255, 207, 137, ${0.3 * (1 - i / TAIL)})`;
      c.fill();
    }
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (blast) {
    const t = clamp(1 - blast.reach / Math.hypot(W, H));
    for (const [less, wide, ink] of [
      [0, 5, `rgba(255, 215, 138, ${t})`],
      [16, 12, `rgba(164, 245, 220, ${t * 0.35})`],
    ]) {
      c.beginPath();
      c.arc(blast.x, blast.y - top, Math.max(0, blast.reach - less), 0, 7);
      c.lineWidth = wide * t;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  c.globalAlpha = mix(0.5, 1, busy());
  for (const b of pairs) {
    const wide = b.r * 5 * (1 + b.fresh);
    const glow = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, wide);
    glow.addColorStop(0, 'rgba(255, 207, 137, .45)');
    glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
    c.fillStyle = glow;
    c.fillRect(b.x - wide, b.y - wide, wide * 2, wide * 2);
    for (const [off, r, ink] of [
      [0, 1, AMBER],
      [-0.25, 0.36, '#fff2cc'],
    ]) {
      c.beginPath();
      c.arc(b.x + off * b.r, b.y + off * b.r, b.r * r, 0, 7);
      c.fillStyle = ink;
      c.fill();
    }
    crescent(b);
  }
  c.globalAlpha = 1;
}

// Thick in the middle, thin at its ends, along whatever shape the ring has now.
function crescent(b) {
  const many = 22;
  const out = [];
  const inner = [];
  let t = b.at;
  // back to its first end, in equal lengths
  const stride = (long * 2) / many;
  for (let i = 0; i < many / 2; i++) t -= stride / along(t);
  for (let i = 0; i <= many; i++) {
    const u = (i / many) * 2 - 1;
    const thick = (phone ? 11 : 15) * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + b.push * 4;
    out.push(spot(t, 1.5));
    inner.unshift(spot(t, 1.5 + thick));
    t += stride / along(t);
  }
  c.beginPath();
  [...out, ...inner].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = b.push > 0.3 ? PALE : MINT;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#d8fff0';
  c.stroke();
}
// How many points the edge is long for each radian, here.
function along(t) {
  const [a, b] = [spot(t - 0.02), spot(t + 0.02)];
  return Math.max(30, Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04);
}

// --- where everything stands
function measure() {
  [W, H] = [innerWidth, innerHeight];
  phone = W <= 860;
  for (const l of titles) l.el.style.transform = l.says = '';
  const mark = box($('.ring'));
  const end = box($('.finish'));
  stages = [
    { x: mark.x + mark.w / 2, y: mark.y + mark.h / 2, r: mark.w / 2 - 6 },
    { x: end.x + end.w / 2, y: end.y + end.h / 2, r: Math.min(end.w, end.h) / 2 - 8 },
  ];
  for (const l of titles) {
    const b = box(l.el);
    Object.assign(l, {
      x: b.x + b.w / 2,
      y: b.y + b.h * 0.52,
      r: Math.max(5, Math.min(b.w, b.h) * 0.42),
      mint: !!l.el.closest('em'),
    });
  }
  // The ring is round before the page ends, however short the way to it is.
  stages[1].way = Math.min(
    H * 0.55,
    (document.documentElement.scrollHeight - (stages[1].y - stages[1].r) - H * 0.25) * 0.85,
  );
  for (const [i, b] of pairs.entries()) b.r = (phone ? 7 : 9) * (i ? 0.85 : 1);
  long = phone ? 46 : 74;
  const open = new Set(plates.filter((p) => p.open).map((p) => p.el));
  plates =
    power.level === 'still' ? [] : [...document.querySelectorAll('.feature, .loop-step, .callout')].map(slab);
  for (const p of plates) p.open = open.has(p.el) || p.y + p.h < scrollY;
  // crystals above and below the name, round the button at the end, and one beside each question
  gems = [];
  const gem = (x, y, r, set) =>
    gems.push({ x, y, r, set, is: 'gem', grown: 1, wait: 0, hits: 0, jolt: 0, dx: 0, dy: 0 });
  const [one, two] = stages;
  for (const k of [-1, 0, 1])
    for (const s of [-1, 1])
      gem(
        one.x + k * one.r * 0.36,
        one.y + s * one.r * (s < 0 ? (k ? 0.52 : 0.66) : k ? 0.6 : 0.74),
        one.r * 0.082,
        1,
      );
  for (const s of [-1, 1])
    for (let k = -2; k <= 2; k++)
      gem(
        two.x + Math.sin(k * 0.46) * two.r * 0.68,
        two.y + s * Math.cos(k * 0.46) * two.r * 0.68,
        two.r * 0.075,
        2,
      );
  for (const el of document.querySelectorAll('.questions > div')) {
    const b = box(el);
    gem(phone ? b.right - 14 : b.x + b.w * 0.4 - 30, b.y + 42, phone ? 9 : 12, 3);
  }
  // The button at the end is solid: the ball goes round it.
  const btn = box($('.finish .button'));
  for (let x = btn.x + btn.h / 2; x <= btn.right - btn.h / 2 + 1; x += Math.max(12, (btn.w - btn.h) / 6))
    gems.push({
      x,
      y: btn.y + btn.h / 2,
      r: btn.h / 2,
      is: 'solid',
      set: 9,
      grown: 1,
      wait: 0,
      hits: 0,
      jolt: 0,
      dx: 0,
      dy: 0,
    });
  paint();
}

function paint() {
  ({ c, ratio } = surface(canvas, W, H));
  frameNow();
  const [b] = pairs;
  if (outside(b.x, b.y))
    Object.assign(b, { x: ring.x + ring.a * 0.1, y: ring.y + ring.b * 0.78, at: Math.atan2(0.78, 0.1) });
  if (power.level === 'still') picture();
}

shaped(measure);
on(() => (measure(), 0));
caught(pairs[0], things());
addEventListener('scroll', () => power.level === 'still' && (frameNow(), picture()), { passive: true });
document.addEventListener('focusin', (e) => {
  for (const p of plates) if (p.el.contains(e.target)) breaks(p, p.x + p.w / 2, p.y + p.h / 2);
});
clock(step);
taps((x, y) => power.level !== 'still' && goBlast(x, y));
