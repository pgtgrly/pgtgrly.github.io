/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog's pages: a strip of night across the top. The list of posts is the train itself, seen from the far bank, one lit window for each post.
// A post is a stretch of the same line, seen from a seat. A page that isn't there is a halt where nothing stops.
import { draw as puppet } from './kit/mascot-flat.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const box = document.querySelector('.line');
const canvas = box?.querySelector('canvas');
const c = canvas?.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const seed = [...location.pathname].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7);
const kind = canvas?.dataset.place;
const posts = [...document.querySelectorAll('.posts li')];
let [W, H, k] = [0, 0, 1];
let hot = -1; // the post that is pointed at
let far; // everything that stands still, drawn once

const dice = (n) => {
  let a = n * 7919 + 13;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};
const hills = (x, n) =>
  0.5 +
  0.26 * Math.sin(x * 0.7 + n) +
  0.15 * Math.sin(x * 1.9 + n * 2.3) +
  0.09 * Math.sin(x * 4.3 + n * 5.1);
const disc = (g, x, y, r, tone) => {
  g.fillStyle = tone;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
// a light with its glow
function lamp(g, x, y, r, tone, glow = 5) {
  const s = g.createRadialGradient(x, y, 0, x, y, r * glow);
  s.addColorStop(0, `rgb(${tone} / 0.5)`);
  s.addColorStop(0.25, `rgb(${tone} / 0.14)`);
  s.addColorStop(1, `rgb(${tone} / 0)`);
  g.fillStyle = s;
  g.fillRect(x - r * glow, y - r * glow, r * glow * 2, r * glow * 2);
  disc(g, x, y, r, `rgb(${tone})`);
}

/* ---- the land by night: sky, two rows of mountains, a far shore with lights, water ---- */
function land() {
  const o = document.createElement('canvas');
  [o.width, o.height] = [W * k, H * k];
  const g = o.getContext('2d');
  g.scale(k, k);
  const r = dice(seed);
  const shore = (kind === 'seat' ? 0.72 : 0.6) * H;
  const sky = g.createLinearGradient(0, 0, 0, shore);
  sky.addColorStop(0, '#070c15');
  sky.addColorStop(1, '#1b2a3f');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < W / 14; i++)
    disc(g, r() * W, r() * shore * 0.7, 0.4 + 0.5 * r(), `rgb(214 226 244 / ${0.15 + 0.5 * r() ** 2})`);
  for (const [n, high, tone] of [
    [seed % 17, 0.62, '#16222f'],
    [seed % 23, 0.36, '#0d1520'],
  ]) {
    g.beginPath();
    g.moveTo(0, shore);
    for (let x = 0; x <= W; x += 3)
      g.lineTo(x, shore - hills(x / 110, n) * high * shore - 2 * Math.sin(x * 0.4 + n) * high);
    g.lineTo(W, shore);
    g.fillStyle = tone;
    g.fill();
  }
  const water = g.createLinearGradient(0, shore, 0, H);
  water.addColorStop(0, '#142030');
  water.addColorStop(1, '#070b12');
  g.fillStyle = water;
  g.fillRect(0, shore, W, H - shore);
  // towns on the far shore, and their lights drawn down into the lake
  for (let t = 0; t < 1 + W / 420; t++) {
    const at = r() * W;
    for (let i = 0; i < 14; i++) {
      const x = at + (r() + r() - 1) * 110;
      const warm = r() < 0.75 ? '255 190 110' : '220 232 255';
      const y = shore - 1 - r() * 9;
      const run = g.createLinearGradient(0, shore, 0, shore + 26 + 20 * r());
      run.addColorStop(0, `rgb(${warm} / 0.3)`);
      run.addColorStop(1, `rgb(${warm} / 0)`);
      g.fillStyle = run;
      g.fillRect(x - 0.8, shore, 1.6, 46);
      lamp(g, x, y, 0.9, warm, 7);
    }
  }
  return o;
}

/* ---- the train: as many carriages as the posts need, and somebody in every window ---- */
function person(g, x, y, s, i) {
  const lean = ((i * 37) % 7) / 7 - 0.5;
  g.fillStyle = '#2a1a10';
  g.beginPath();
  g.ellipse(x + lean * s * 0.5, y - s * 0.52, s * 0.15, s * 0.19, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.ellipse(x + lean * s * 0.35, y, s * 0.31, s * 0.33, 0, 0, 7);
  g.fill();
}
function train(at) {
  const n = Math.max(1, posts.length);
  const six = 6; // windows in one carriage
  const cars = Math.ceil(n / six);
  const high = Math.min(52, H * 0.27);
  const wide = Math.max(high * 3.3, Math.min(high * 5.2, (W * 0.86) / cars));
  const foot = H * 0.8;
  const long = cars * (wide + 5);
  const x0 = W - 24 - long + at; // the front of it points left
  for (let i = 0; i < cars; i++) {
    const x = x0 + i * (wide + 5);
    if (x > W || x + wide < 0) continue;
    for (const turn of [0, 1]) {
      // once as it is, once upside down in the lake
      c.save();
      if (turn) {
        c.translate(0, 2 * foot + 6);
        c.scale(1, -1);
        c.globalAlpha = 0.3;
      }
      c.fillStyle = '#0a0f17';
      c.beginPath();
      c.roundRect(x, foot - high, wide, high - 7, [high * 0.22, high * 0.22, 3, 3]);
      c.fill();
      c.fillStyle = '#1b2736';
      c.fillRect(x + high * 0.2, foot - high, wide - high * 0.4, 1);
      for (const w of [0.14, 0.24, 0.76, 0.86]) disc(c, x + wide * w, foot - 5, 5, '#05080c');
      const each = (wide * 0.9) / six;
      for (let j = 0; j < six; j++) {
        const p = i * six + j;
        const lit = p < n;
        const [wx, wy, ww, wh] = [
          x + wide * 0.05 + each * (j + 0.12),
          foot - high * 0.8,
          each * 0.76,
          high * 0.4,
        ];
        c.fillStyle = lit ? (p === hot ? '#ffe9bd' : '#f0b364') : '#131c28';
        if (lit) {
          c.shadowColor = `rgb(255 180 90 / ${p === hot ? 1 : 0.55})`;
          c.shadowBlur = (p === hot ? 26 : 12) * k;
        }
        c.beginPath();
        c.roundRect(wx, wy, ww, wh, 3);
        c.fill();
        c.shadowBlur = 0;
        if (!lit) continue;
        c.save();
        c.clip();
        person(c, wx + ww * 0.5, wy + wh, wh, p + seed);
        c.restore();
      }
      c.restore();
    }
  }
  lamp(c, x0 + 3, foot - high * 0.3, 2.4, '255 236 200', 16);
  lamp(c, x0 + long - 7, foot - high * 0.34, 1.7, '255 60 40', 9);
}

/* ---- from a seat: lamps go by, close and out of focus, behind a wet pane ---- */
const drops = [];
function seat(at) {
  const r = dice(seed + 3);
  for (let i = 0; i < 9 + W / 90; i++) {
    const near = 0.3 + r() * 0.9;
    const size = 9 + 30 * near;
    const loop = W + size * 4;
    const x = ((((r() * loop - at * near * 1.7) % loop) + loop) % loop) - size * 2;
    const y = H * (0.34 + 0.46 * r());
    const tone = r() < 0.68 ? '255 176 92' : r() < 0.6 ? '216 230 255' : '255 96 70';
    c.fillStyle = `rgb(${tone} / ${0.1 + 0.2 * r()})`;
    c.beginPath();
    c.ellipse(x, y, size * 1.25, size, 0, 0, 7);
    c.fill();
    c.strokeStyle = `rgb(${tone} / 0.16)`;
    c.lineWidth = 1.5;
    c.stroke();
  }
  if (!drops.length) for (let i = 0; i < W / 9; i++) drops.push([r() * W, r() * H, 0.8 + 3 * r() ** 4]);
  for (const [x, y, s] of drops) {
    // each drop holds the whole view upside down: light below, dark above
    const g = c.createLinearGradient(0, y - s, 0, y + s);
    g.addColorStop(0, 'rgb(6 10 16 / 0.75)');
    g.addColorStop(1, 'rgb(190 206 226 / 0.6)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, s, s * 1.15, 0, 0, 7);
    c.fill();
  }
}

/* ---- a halt where nothing stops: one lamp, a bench, and Fetch, who has a ticket ---- */
function halt(at) {
  const foot = H * 0.86;
  const x = W * (W < 600 ? 0.7 : 0.74);
  c.fillStyle = '#05080d';
  c.fillRect(0, foot, W, H - foot);
  c.fillStyle = '#18222e';
  c.fillRect(0, foot, W, 1.5);
  const top = foot - H * 0.58;
  const cone = c.createLinearGradient(0, top, 0, foot);
  cone.addColorStop(0, 'rgb(255 196 120 / 0.34)');
  cone.addColorStop(1, 'rgb(255 196 120 / 0.05)');
  c.fillStyle = cone;
  c.beginPath();
  c.moveTo(x - 8, top);
  c.lineTo(x + 8, top);
  c.lineTo(x + H * 0.42, foot);
  c.lineTo(x - H * 0.42, foot);
  c.fill();
  c.fillStyle = '#05080d';
  c.fillRect(x + H * 0.4, top - 14, 4, foot - top + 14);
  c.fillRect(x - 4, top - 14, H * 0.4 + 8, 3.5);
  lamp(c, x, top, 5, '255 226 176', 12);
  puppet(c, 'fetch', { x, y: foot + 1, height: H * 0.24, pose: 'sit', time: at / 60 });
  // the tail lamp of something that has just gone
  const gone = Math.max(0, W * 0.3 - at * 0.5);
  if (gone > 0) lamp(c, gone, foot - 9, 2, '255 60 40', 10);
}

let at = 0;
let last = 0;
let run = 0;
let seen = true;
function draw(now = 0) {
  run = 0;
  const dt = Math.min(0.05, Math.max(0, now - last) / 1000 || 0);
  last = now;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(far, 0, 0);
  c.setTransform(k, 0, 0, k, 0, 0);
  if (kind === 'train') {
    // it comes in from the right and slows down; then it only waits for you to scroll
    at += (0 - at) * (1 - Math.exp(-dt * 1.1));
    train((still.matches ? 0 : at) + scrollY * 0.5 * (still.matches ? 0 : 1));
    if (!still.matches && at > 0.3) go();
  } else {
    if (kind === 'seat') seat(at);
    else halt(still.matches ? 0 : at);
    at += dt * 60;
    if (!still.matches) go();
  }
}
const go = () => {
  if (!run && seen && !document.hidden) run = requestAnimationFrame(draw);
};
function size() {
  const w = box.clientWidth;
  if (!w || (w === W && canvas.width)) return;
  [W, H, k] = [
    w,
    box.clientHeight,
    Math.min(
      devicePixelRatio || 1,
      lowPower ? 1 : 2,
      Math.sqrt((lowPower ? 75e4 : 24e5) / (w * box.clientHeight)),
    ),
  ];
  [canvas.width, canvas.height] = [W * k, H * k];
  drops.length = 0;
  far = land();
  draw(last);
  box.classList.add('lit');
}
if (c) {
  if (kind === 'train' && !still.matches) at = Math.min(700, innerWidth);
  size();
  addEventListener('resize', size);
  addEventListener('scroll', () => kind === 'train' && go(), { passive: true });
  document.addEventListener('visibilitychange', go);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    go();
  }).observe(box);
  posts.forEach((li, i) => {
    const say = (n) => () => {
      hot = n;
      go();
    };
    li.addEventListener('focusin', say(i));
    li.addEventListener('focusout', say(-1));
  });
}
