/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light crosses the range. A slow anvil of cloud slides behind the peak.
import {
  wash,
  paper,
  random,
  TAU,
  sin,
  cos,
  min,
  max,
  clip,
  mix,
  ease,
  place,
  brush,
  PI,
} from './paintbox.js';
import { box, colour, circle, ivory, gold, navy, pen } from './press.js';
import { mountains } from './mountain.js';
import { valley } from './valley.js';

const TOP = ['#0e405e', '#075773', '#0e4b67', '#36345c', '#0d1734'];
const MID = ['#1389aa', '#3e9daa', '#138da5', '#de6542', '#1f3564'];
const EDGE = ['#ffdc96', '#ffe4b6', '#ffba65', '#ffb24b', '#975063'];
function cloud(seed) {
  const r = random(seed);
  return paper(680, 186, (c) => {
    c.fillStyle = '#f9e9b9';
    c.beginPath();
    c.moveTo(1, 147);
    for (let i = 0; i < 26; i++) {
      const x = 66 + i * 20,
        y = 139 - (0.2 + r() * 0.28) * 103 * sin(i * 0.123);
      const size = 34 + r() * 44;
      c.lineTo(x + size, 147);
      c.ellipse(x, 142, size, (147 - y) * 2 + 8, 0.04, PI, TAU);
    }
    c.lineTo(676, 148);
    c.closePath();
    c.fill();
    box(c, 20, 143, 640, 5, '#fbeabf');
    for (let j = 0; j < 8; j++)
      box(c, 17 + r() * 220, 148 + r() * 33, 114 + r() * 278, 1 + Math.floor(6 * r()), '#fff1d2');
  });
}
function sun(c, x, y, r, dusk, night) {
  c.save();
  c.translate(x, y);
  const a = night > 0.6 ? '#ffebbe' : gold;
  circle(c, 0, 0, r * 1.044, null, '#f7e7bd8c', 1.1);
  circle(c, 0, 0, r * 0.98, a);
  const area = new Path2D();
  area.arc(0, 0, r * 0.984, 0, TAU);
  c.clip(area);
  c.fillStyle = wash(
    c,
    0,
    -r,
    0,
    r,
    night > 0.65 ? ivory : '#ffe477',
    night > 0.7 ? '#ffdaa2' : dusk > 0.75 ? '#ffdd9f' : '#ff9034',
  );
  c.fillRect(-r, -r, r * 2, r * 2);
  for (let i = 0; i < 15; i++)
    box(c, -r, r * (0.12 + i * 0.061), r * 2, (0.15 + i * 0.08) * r * 0.024, '#fff2b651');
  c.restore();
}
function birds(c, x, y, size, n, t, flight, seed) {
  const r = random(seed);
  for (let i = 0; i < n; i++) {
    const k = r(),
      speed = 1.5 + r() * 0.8;
    const sway = sin(t * 0.56 + seed + k * 3);
    const pos = (r() - 0.5) * (2.3 + flight * 3.8);
    const xx = x + (pos + sway * 0.34 + flight * (k - 0.35) * 3.2) * size;
    const yy = y + (0.3 * r() + Math.abs(pos) * 0.36 + sway * 0.08 - flight * (1 + r())) * size;
    const g = (0.055 + 0.07 * r()) * size;
    const v = 0.31 + 0.52 * sin(t * 5 * speed + i);
    place(c, xx, yy, 0.12 * sin(t * 0.44 + i) - 0.25, g, () => {
      const p = new Path2D();
      p.moveTo(-1, -v);
      p.quadraticCurveTo(-0.42, -v * 0.83, 0, 0);
      p.quadraticCurveTo(0.4, -v * 0.88, 1, -v * 0.64);
      p.quadraticCurveTo(0.37, 0.18 - v * 0.52, -0.03, 0.18);
      p.quadraticCurveTo(-0.32, 0.1 - v * 0.44, -1, -v);
      brush(c, p, navy);
    });
  }
}
export async function sky() {
  const peak = mountains();
  await new Promise(requestAnimationFrame);
  const slope = valley(),
    band = cloud(735);
  let flight = -20,
    summon = 0;
  function rise(s) {
    flight = s.t;
    summon++;
  }
  function print(s) {
    const { c, W, H, u, t, narrow } = s;
    const f = s.frame(0),
      top = f.y - f.h * 0.5,
      span = f.h;
    const z = ease(u),
      sunset = ease(u - 2),
      night = ease(u - 3);
    const sky = wash(c, 0, 0, 0, H * 0.81, colour(u, TOP), colour(u, MID), colour(u, EDGE));
    box(c, 0, 0, W, H, sky);
    const first = top + span * (narrow ? 1.043 : 1.042);
    const base = mix(first, H * 0.94, z);
    const h = mix(top + span * (narrow ? 0.277 : 0.316), H * (0.26 + 0.09 * sin(u * 2.56)), z);
    const x = mix(W * (narrow ? 0.69 : 0.665), W * (0.52 + 0.165 * cos(u * 2.3)), z);
    const lake = base - H * 0.134;
    const guide = u * 0.96 + sin(t * 0.11) * 0.06;
    const west = narrow ? 0 : sunset * (1 - night);
    const sunX = mix(
      W * 0.812,
      W * mix(0.51 + 0.266 * cos(guide * 2.6), 0.428 + 0.013 * sin(t * 0.088), west),
      z,
    );
    const sunY = mix(top + span * 0.372, H * mix(0.28 - 0.072 * sin(guide * 3), 0.197, west), z);
    sun(c, sunX, sunY, min(W * 0.145, H * 0.141), sunset, night);
    c.save();
    c.globalAlpha = 0.72 - 0.5 * night;
    const spread = max(W, H);
    for (let i = 0; i < 6; i++) {
      const v = (i * 0.293 + 0.13 + guide * 0.16 + t * 0.0025) % 1;
      const width = spread * (0.22 + 0.16 * cos(i) ** 2);
      const alt = h + (i === 3 ? -0.38 : 0.256 + 0.165 * sin(i * 2)) * (lake - h);
      c.drawImage(band, v * W * 1.72 - 0.48 * W, alt - width * 0.11, width, width * 0.18);
    }
    c.restore();
    peak(c, x, h, W, lake - h + H * 0.074, false);
    slope(s, base, lake);
    // Mix the last ink on top of the same print as daylight retreats.
    if (sunset > 0) {
      c.save();
      c.beginPath();
      c.rect(0, h, W, H - h);
      c.clip();
      c.fillStyle = wash(c, 0, h, 0, H, '#88344500', '#652d4e78', '#110f35c7');
      c.globalAlpha = sunset;
      c.fillRect(0, h, W, H - h);
      c.restore();
    }
    if (night > 0) {
      c.save();
      c.globalAlpha = night * 0.64;
      box(c, 0, 0, W, H, colour(night, ['#16224c', '#131a45']));
      const r = random(634);
      for (let j = 0; j < 139; j++) {
        const a = r(),
          b = r(),
          q = r(),
          pulse = sin(j + t * 1.31) * 0.5 + 0.5;
        const px = a * W,
          py = (0.02 + 0.33 * b) * H;
        const size = 0.35 + q ** 3 * 1.65;
        c.globalAlpha = night * (0.44 + 0.55 * pulse);
        if (q > 0.94) {
          pen(c, ivory, 0.85, px - 3 * size, py, px + 3 * size, py);
          pen(c, ivory, 0.85, px, py - 3 * size, px, py + 3 * size);
        }
        circle(c, px, py, size, ivory);
      }
      c.restore();
    }
    const a = s.t - flight;
    const fly = s.calm && summon ? (summon % 2) * 0.72 : clip(a / 0.88) * (1 - ease((a - 1.22) / 4));
    if (u < 0.98)
      birds(
        c,
        W * (narrow ? 0.26 : 0.42),
        top + span * (narrow ? 0.347 : 0.325),
        min(W * 0.14, H * 0.105),
        6,
        t,
        fly,
        summon + 761,
      );
  }
  return { print, rise };
}
