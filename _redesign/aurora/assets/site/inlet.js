/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Over a post he runs along the ridge once and pulls the lights up behind him. Then he stands there and it is quiet.
import { carry } from './rig.js';
import { gallop, standing, blend, skeleton, PARTS } from './gait.js';
import { FOX, REST, atRest, lumps } from './fox.js';
import { tail } from './tail.js';
import { whileVisible } from './visible.js';
import { sin, cos, TAU, max, min, clip, ease, mix, random, paper } from './paintbox.js';

const BIG = 68, // px of the picture for one step of his
  FROM = 330,
  TO = 1010,
  RUN = 2.7,
  STRIP = 4;
// colours from y to Y, each with the part of the way it belongs to
function wash(c, y, Y, ...inks) {
  const g = c.createLinearGradient(0, y, 0, Y);
  for (const [at, ink] of inks) g.addColorStop(at, ink);
  return g;
}
const canvas = document.querySelector('.inlet');
const c = canvas?.getContext('2d', { alpha: false });
const snow = (x) => 196 + 9 * sin(x / 151 + 0.7) + 5 * sin(x / 61);
if (c) run(c, canvas.width, canvas.height);

function night(c, W, H) {
  c.fillStyle = wash(c, 0, H, [0, '#040714'], [0.72, '#0a1734'], [1, '#0a1430']);
  c.fillRect(0, 0, W, H);
  const r = random(77);
  for (let i = 0; i < 260; i++) {
    c.globalAlpha = 0.25 + 0.7 * r() ** 3;
    c.fillStyle = i % 5 ? '#dcebff' : '#bff7e6';
    c.fillRect(r() * W, r() ** 1.5 * 170, 1.6, 1.6);
  }
  c.globalAlpha = 1;
  for (const [ink, high, seed] of [
    ['#0b1a3b', 74, 5],
    ['#081230', 46, 31],
  ]) {
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 9) {
      const peak =
        Math.abs(sin(x / 97 + seed)) + 0.45 * Math.abs(sin(x / 41 + seed * 2)) + 0.14 * sin(x / 13);
      c.lineTo(x, 196 - high * (0.35 + 0.6 * peak));
    }
    c.lineTo(W, H);
    c.fill();
  }
}
// one cloth of light, all of it: rays that stand on a hem, pink below, green, and red where they end
function lights(c, W, H) {
  const r = random(912);
  let glow = 0.6,
    tall = 0.7;
  c.globalCompositeOperation = 'lighter';
  for (let x = 0; x < W; x += 2) {
    glow = clip(glow + (r() - 0.5) * 0.3);
    tall = clip(tall + (r() - 0.5) * 0.2);
    const fold = 0.55 + 0.45 * cos(x / 83 + 2.1 * sin(x / 190)),
      hem = 118 + 17 * sin(x / 171) + 11 * sin(x / 67 + 1),
      top = max(-50, hem - 62 - 125 * tall);
    c.globalAlpha = 0.14 + 0.86 * glow * fold;
    c.fillStyle = wash(
      c,
      hem + 7,
      top,
      [0, '#ff5cc800'],
      [0.05, '#ff6fcb'],
      [0.13, '#8dffd9'],
      [0.36, '#22d487aa'],
      [0.72, '#a0447c55'],
      [1, '#a0447c00'],
    );
    c.fillRect(x, top, 2, hem + 7 - top);
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}
function ridge(c, W, H, lit) {
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) c.lineTo(x, snow(x));
  c.lineTo(W, H);
  c.fillStyle = wash(
    c,
    186,
    H,
    [0, lit ? '#8fe9dc' : '#2a3f78'],
    [0.35, lit ? '#2f8f97' : '#1b2a58'],
    [1, '#070d22'],
  );
  c.fill();
}

// the same bones and the same lumps as on the way down, only from the side
function paint(c, him, bones, was, parts) {
  bones.forEach((bone, i) => carry(parts, i, was[i], bone));
  const to = (i, p) => {
    const o = i * 12,
      row = (r) => parts[o + r] * p[0] + parts[o + r + 1] * p[1] + parts[o + r + 2] * p[2] + parts[o + r + 3];
    return [row(0) * BIG, -row(4) * BIG];
  };
  const coat = wash(c, -0.95 * BIG, 0, [0, '#ffffff'], [0.5, '#dcfaf6'], [1, '#7fc3cf']);
  const far = (l) => (l.side === -1 ? 0 : l.bone > 15 ? 2 : 1);
  for (const layer of [0, 1, 2])
    for (const l of him) {
      if (far(l) !== layer) continue;
      const a = to(l.bone, l.a),
        b = to(l.bone, l.b),
        more = (l.fur ?? 0) * 0.5,
        [ra, rb] = [(l.r[0] + more) * BIG, (l.r[1] + more) * BIG];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c.fillStyle = layer ? coat : '#4a8a99';
      c.beginPath();
      c.arc(a[0], a[1], ra, way + TAU / 4, way - TAU / 4);
      c.arc(b[0], b[1], rb, way - TAU / 4, way + TAU / 4);
      c.fill();
    }
  // an eye and a nose, on the bone of the head
  const [from, nose] = was[5];
  for (const [part, up, r] of [
    [0.56, 0.035, 0.021],
    [0.97, -0.01, 0.022],
  ]) {
    const [x, y] = to(5, [0, 1, 2].map((q) => from[q] + (nose[q] - from[q]) * part + (q === 1 ? up : 0))); // prettier-ignore
    c.fillStyle = '#0b1330';
    c.beginPath();
    c.arc(x, y, r * BIG, 0, TAU);
    c.fill();
  }
}

function run(c, W, H) {
  const back = paper(W, H, (c) => night(c, W, H)),
    cloth = paper(W, H, (c) => lights(c, W, H)),
    dark = paper(W, H, (c) => ridge(c, W, H, false)),
    lit = paper(W, H, (c) => ridge(c, W, H, true));
  const him = lumps(),
    was = atRest(),
    parts = new Float32Array(PARTS * 12),
    wire = tail(),
    puffs = [];
  let t = 0,
    last = null;
  function draw(dt) {
    t += dt;
    const p = clip(t / RUN),
      x = mix(FROM, TO, 1 - (1 - p) ** 1.5),
      speed = 1 - ease((t - RUN + 0.55) / 0.5),
      ground = (s) => (snow(x) - snow(x + s * BIG)) / BIG;
    const pose = gallop(FOX, ((x - FROM) / BIG / 2.6) % 1, { ground });
    if (speed < 1) blend(standing(FOX, t, { ground }), pose, speed, pose);
    if (dt) wire.step(dt, pose, { drag: 5 * speed });
    c.drawImage(back, 0, 0);
    const end = x - 58;
    for (let s = 0; s < W; s += STRIP) {
      const since = (end - s) / 170 + max(0, t - RUN) * 1.6;
      const up = ease(since);
      if (up <= 0) continue;
      const wave = 1 + 0.05 * sin(s / 37 + t * 1.3),
        h = H * up * wave;
      c.globalAlpha = up;
      c.drawImage(cloth, s, 0, STRIP, H, s, 122 - (122 / H) * h, STRIP, h);
    }
    c.globalAlpha = 1;
    c.drawImage(dark, 0, 0);
    c.globalAlpha = 0.72 * ease((t - 0.3) / RUN);
    c.drawImage(lit, 0, 0);
    c.globalAlpha = 1;
    if (speed > 0.4 && dt && puffs.length < 90)
      puffs.push([
        x - 20 - 30 * Math.random(),
        snow(x) + 3,
        -30 - 60 * Math.random(),
        -20 - 50 * Math.random(),
        0,
      ]);
    c.fillStyle = '#e9fffa';
    for (const q of puffs) {
      q[4] += dt;
      if (q[4] > 0.7) continue;
      q[0] += q[2] * dt;
      q[1] += q[3] * dt;
      q[3] += 130 * dt;
      c.globalAlpha = 0.5 * (1 - q[4] / 0.7);
      c.fillRect(q[0], q[1], 3, 3);
    }
    c.globalAlpha = 1;
    c.save();
    c.translate(x, snow(x) + 2);
    paint(c, him, skeleton(FOX, pose, dt || t > RUN ? wire.now : REST), was, parts);
    c.restore();
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    t = RUN + 2;
    wire.step(2, standing(FOX, 0));
    draw(0);
    return;
  }
  draw(0);
  whileVisible(
    (now) => {
      const dt = min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      draw(dt);
      return t < RUN + 3;
    },
    { target: canvas, resume: () => (last = null) },
  );
}
