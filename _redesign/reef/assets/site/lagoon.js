/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Looking up into a raft of ripples. Particles cross a fan of light on the way down.
import {
  random,
  paper,
  cos,
  sin,
  mix,
  wash,
  bloom,
  brush,
  oval,
  place,
  min,
  max,
  clip,
  TAU,
} from './paintbox.js';
import { tile, bubble, low } from './tide.js';

const wrap = (x, p = 1) => ((x % p) + p) % p;
const SKY_W = 1520,
  SKY_H = 396;
function surface() {
  const r = random(471);
  return paper(
    SKY_W,
    SKY_H,
    (c) => {
      c.fillStyle = wash(c, 0, 0, 0, SKY_H, '#48daed', '#a7feef65', '#16abc700');
      c.fillRect(0, 0, SKY_W, SKY_H);
      for (let i = 0; i < 722; i++) {
        const x = r() * SKY_W,
          y = r() ** 1.7 * SKY_H;
        const a = r() * TAU,
          width = (1 - (y / SKY_H) * 0.78) * (25 + r() * 176);
        const depth = width * (0.04 + r() * 0.18);
        c.globalAlpha = (1 - y / SKY_H) ** 2 * (0.09 + 0.6 * r());
        const ink = r() > 0.45 ? '#ceeefc' : '#036592';
        const shape = new Path2D();
        shape.moveTo(x, y);
        const raised = r() > 0.5;
        for (let j = 0; j <= 18; j++) {
          const t = j / 18;
          shape.lineTo(x + t * width, y + depth * sin(t * 3.15) * (sin(t * 6 + a) + r() * 0.32));
        }
        shape.bezierCurveTo(
          x + 0.7 * width,
          y + depth * (raised ? 2 : -1),
          x + 0.18 * width,
          y + depth * cos(a),
          x,
          y,
        );
        brush(c, shape, ink, raised ? '#f9ffea' : '#53fbfe', 0.7 + r() * 1.94);
      }
      c.globalAlpha = 1;
    },
    low ? 0.55 : 0.72,
  );
}
function ridge(seed, fill) {
  const r = random(seed);
  return tile(
    0,
    0,
    1230,
    604,
    (c) => {
      c.fillStyle = fill;
      c.fillRect(0, 380, 1230, 229);
      // Draw each of the far branches directly onto the silhouette.
      c.strokeStyle = fill;
      for (let i = 0; i < 33; i++) {
        const branches = new Path2D(),
          forks = new Path2D();
        const x = 1230 * r();
        const y = 311 + 58 * sin(x * 0.007) + 34 * sin(x * 0.015) - r() * 90;
        oval(c, x, y + 148, r() * 117 + 90, 180, fill, r() * 0.65);
        for (let k = -4; k <= 4; k++) {
          const h = 31 + 76 * r(),
            s = k * 0.37;
          const px = x + sin(s) * h,
            py = y - cos(s) * h;
          branches.moveTo(x, y + 32);
          branches.quadraticCurveTo(x, py + 37, px, py);
          for (let j = 0; j < 3; j++) {
            const tx = px + r() * 47 - 24,
              ty = py - 9 - r() * 40;
            forks.moveTo(px, py);
            forks.quadraticCurveTo(tx, py + 5, tx, ty);
            oval(c, tx, ty, 6 + j * 3, 4, fill, s * 0.28);
            if (!j) oval(c, px, py, 17, 4, fill, s * 0.28);
          }
        }
        c.lineWidth = 9;
        c.stroke(branches);
        c.lineWidth = 5.2;
        c.stroke(forks);
      }
    },
    0.49,
  );
}
// A shoal on the other side of the blue channel.
const farFish = tile(-35, -18, 70, 36, (c) => {
  const shade = wash(c, 0, -13, 0, 13, '#056584', '#034166', '#47d6d6');
  brush(c, 'M-31 -2Q-14 -16 10 -6L17 -4L28 -13L25 -2L31 11L15 4C-3 16 -19 11 -31 -2', shade);
});
function shoal(s, span, seed) {
  const { c, W, H, t } = s;
  const r = random(seed),
    k = min(W, H) * 0.00105;
  for (let i = 0; i < 24; i++) {
    const p = r() - 0.5,
      d = 0.33 + r() * 0.62;
    const x = W * (wrap(span + p * 0.45 - t * 0.014 - 0.08, 1.36) - 0.18);
    const y = H * (0.17 + 0.11 * sin(5.5 * span + 0.3 * t + p * 3.9) + r() * 0.19);
    c.globalAlpha = d * 0.7;
    place(c, x, y, 0.16 * cos(0.6 * t + p * 5), k * d, () => farFish(c));
  }
  c.globalAlpha = 1;
}
const hills = [ridge(128, '#075071'), ridge(907, '#003653')];
function rays(c, W, H, t) {
  const x = W * 0.415 + sin(t * 0.17) * W * 0.021,
    y = -H * 0.22;
  const r = random(684);
  const ink = wash(c, x, 0, x, 0.94 * H, '#a6fffa', '#72ffe875', '#26b8aa00');
  c.fillStyle = ink;
  for (let i = 0; i < 28; i++) {
    const start = (r() - 0.5) * 1.8,
      width = 0.032 + 0.104 * r();
    const l = start + 0.057 * sin(0.32 * t + 4.28 * i);
    const v = l + 0.5 * width;
    c.globalAlpha = (0.045 + r() * 0.1) * (0.72 + 0.28 * sin(t * 0.82 + 4 * i));
    c.beginPath();
    c.moveTo(x + W * l * 0.16, y);
    c.lineTo(x + W * v * 0.17, y);
    c.lineTo(x + W * (l + width) * 1.14, H);
    c.lineTo(x + W * l * 1.1, H);
    c.fill();
  }
  c.globalAlpha = 1;
}
function specks({ c, W, H, t, scroll }) {
  const r = random(9832),
    n = min(228, Math.round((W * H) / 2900));
  for (let i = 0; i < n; i++) {
    const d = r(),
      k = r();
    const x = W * wrap(r() + t * 0.002 + 0.017 * cos(t * 0.4 + 7 * i));
    const y = H * wrap(r() - (t * 0.011 + (scroll * 0.65) / H) * (d * 0.6 + 0.4));
    c.globalAlpha = 0.25 + 0.16 * sin(t * (d + 0.5) + 13 * i);
    oval(c, x, y, 0.56 + 1.5 * k, 0.42 + 1.38 * d, '#dffff5');
  }
  c.globalAlpha = 0.56;
  for (let i = 0; i < 16; i++) {
    const d = 0.47 + 0.6 * r(),
      x = W * (r() + sin(t * 0.7 + 5 * i) * 0.012);
    const y = H * wrap(r() - (t * 0.065 + (scroll * 0.82) / H) * d);
    bubble(c, x, y, 2.8 * d + 2 * r());
  }
  c.globalAlpha = 1;
}
export function channel() {
  const sky = surface();
  // One soft sheet for deep water and the reflection below the surface.
  // Rock it against a second set of ripples. Keep the nearer shafts,
  // schools and sediment in focus on the main sheet.
  const skyward = document.createElement('canvas');
  const under = skyward.getContext('2d', { alpha: false, willReadFrequently: true });
  function light(c, W, H, wide, deep) {
    const res = min(1, Math.sqrt((low ? 118000 : 198000) / (W * H)));
    const w = 48 * Math.ceil((W * res) / 48),
      h = 48 * Math.ceil((H * res) / 48);
    if (skyward.width === w && skyward.height === h) return;
    if (skyward.width !== w) skyward.width = w;
    if (skyward.height !== h) skyward.height = h;
    c.setTransform(w / (W * 1.04), 0, 0, h / H, 0, 0);
    c.fillStyle = wash(c, 0, 0, 0, H, '#01a8c2', '#037da4', '#015986', '#014067', '#08254f');
    c.fillRect(0, 0, W * 1.05, H + 1);
    const r = max(W * 0.68, H * 0.77);
    c.fillStyle = bloom(c, W * 0.46, -H * 0.06, r, '#e9fff2', '#43fdebce', '#12cbe977', '#0089b800');
    c.fillRect(0, 0, W * 1.05, H + 1);
    c.globalAlpha = 0.82;
    c.drawImage(sky, W * 0.52 - wide * 0.54, -deep * 0.06, wide * 1.1, deep);
    c.globalAlpha = 1;
  }
  return {
    draw(s) {
      const { c, W, H, u, t, scroll } = s;
      c.lineJoin = c.lineCap = 'round';
      const moving = 0.018 * sin(0.5 * t);
      const wide = max(W, 1.08 * H),
        deep = min(H * 0.38, wide * 0.37);
      light(under, W, H, wide, deep);
      c.drawImage(skyward, -W * (0.02 + moving), 0, W * 1.04, H);
      c.globalAlpha = 0.39;
      c.drawImage(sky, (W - wide) * 0.5 - wide * (0.08 - moving), -deep * 0.19, wide * 1.16, deep * 1.37);
      c.globalAlpha = 1;
      rays(c, W, H, t);
      const dark = clip(1 - s.at(0) * 0.74 - s.at(4) * 0.58);
      c.fillStyle = '#04234e';
      c.globalAlpha = dark * 0.42;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
      for (let i = 0; i < 2; i++) {
        const scale = max(W / 1100, H / 940) * (1 + i * 0.063);
        const x = (W - 1230 * scale) * 0.5 - 0.04 * W * sin(u * 0.61 + i + t * 0.07);
        const y = H - 330 * scale + mix(-0.064, 0.079, i) * H + 0.22 * H * s.at(4);
        c.globalAlpha = i ? 0.69 : 0.46;
        place(c, x, y, 0, scale, () => {
          c.scale(1, 0.73);
          hills[i](c);
        });
      }
      c.globalAlpha = 1;
      shoal(s, 0.86 + 0.06 * sin((scroll / H) * 0.74), 587);
      const f = clip(1 - scroll / 110);
      if (f) {
        const h = H / W > 0.95 ? 151 : 111;
        c.fillStyle = wash(c, 0, 0, 0, h, '#022a48ef', '#03324fbd', '#04355400');
        c.globalAlpha = f;
        c.fillRect(0, 0, W, h);
        c.globalAlpha = 1;
      }
    },
    near: specks,
  };
}
