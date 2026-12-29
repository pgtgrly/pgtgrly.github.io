/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At sundown. The strings of lights, distant fair and streaks of light
// on the boards pass at three different speeds as we walk along the pier.
import { paper, random, sin, PI, TAU, oval, brush, line, wash, bloom, max, min } from './paintbox.js';
import { ivory, brass, bulb, flare } from './gilt.js';
const skyW = 1590,
  skyH = 680,
  cycle = 1300;
const night = '#161435';

function ribbon(c, r, x, y, w) {
  const p = new Path2D();
  p.moveTo(x, y);
  const n = 7,
    h = w * 0.062;
  for (let i = 0; i < n; i++) {
    const now = x + (w * i) / n,
      high = y - (0.6 + 0.66 * r()) * h * sin((PI * i) / n);
    p.bezierCurveTo(now + w * 0.09, high + h * 0.65, now, high, now + w / n, high + h * 0.23);
  }
  p.bezierCurveTo(x + w * 0.67, y + h * 0.48, x + w * 0.37, y - h * 0.19, x, y);
  brush(c, p, wash(c, x, y - h, x, y + h * 0.3, '#be477911', '#f6798554', '#ffb07478'));
  for (let i = 0; i < 5; i++) {
    oval(
      c,
      x + w * r(),
      y + h * r() * 0.72,
      w * (0.018 + r() * 0.14),
      0.5 + r() * 1.6,
      '#feb18552',
      r() * 0.04 - 0.02,
    );
  }
}
function heavens(c) {
  const r = random(132);
  c.fillStyle = wash(c, 0, 0, 0, skyH, night, '#25205d', '#5b2770', '#af3d68', '#ed6a52', '#ffcf73');
  c.fillRect(0, 0, skyW, skyH);
  for (let i = 0; i < 65; i++)
    ribbon(c, r, r() * (skyW + 460) - 460, skyH * (0.24 + r() * 0.73), 100 + r() ** 1.7 * 537);
  for (let i = 0; i < 1050; i++) {
    const x = skyW * r(),
      y = skyH * r() * 0.75;
    c.globalAlpha = (0.35 + 0.65 * r()) * (1 - y / (skyH * 0.82));
    if (i % 34 === 0) flare(c, x, y, 3 + r() * 5);
    else oval(c, x, y, r() * 0.95 + 0.23, r() * 0.71 + 0.46, ivory);
  }
  c.globalAlpha = 1;
}

function moonTile(c) {
  c.translate(110, 110);
  oval(c, 0, 0, 110, 110, bloom(c, 0, 0, 110, '#c7edff5a', '#c7e6ff17', '#d7eaff00'));
  const p = new Path2D('M20 -25A32 32 0 1 0 28 15A27 27 0 0 1 20 -25Z');
  brush(c, p, wash(c, 0, -30, 0, 32, '#fff4ba', '#fffbdf', '#feb65e'));
  flare(c, 26, -7, 6);
}

function tents(c, r, x, w, h, near) {
  const dark = near ? night : '#64204d';
  const red = near ? '#812544' : '#ac3452';
  const y = 100;
  c.save();
  c.translate(x, 0);
  c.scale(w / 140, h / 100);
  c.fillStyle = dark;
  c.fillRect(-60, -0.43 * y, 120, 43);
  brush(c, 'M0 -105Q-15 -61 -75 -49V-39Q0 -28 75 -39V-49Q15 -61 0 -105', dark);
  brush(c, 'M0 -105Q-11 -70 -56 -49L-29 -45Q-8 -70 0 -105M0 -105Q6 -65 18 -45L39 -47Q8 -73 0 -105', red);
  line(c, 'M0 -120V-95', dark, 2);
  brush(c, 'M0 -120Q24 -126 34 -112Q24 -117 0 -110Z', dark);
  if (near) {
    bulb(c, 0, -102, 1.9, 0.9);
    for (let i = -6; i < 7; i++) bulb(c, 11.1 * i, -41 - i * i * 0.18, 1.55, 0.9);
    for (const i of [-45, 35]) {
      c.fillStyle = '#d25342';
      c.fillRect(i, -24, 12, 17);
      oval(c, i + 6, -23, 6, 6, '#f97946');
      bulb(c, i + 6, -23, 2);
    }
  }
  c.restore();
}

function towers(c, r) {
  // Paint through the seam once on either side to keep the strip continuous.
  const all = [];
  for (let x = 0; x < cycle;) {
    const w = 22 + r() * 57,
      h = 48 + r() ** 2 * 134;
    all.push([x, w, h]);
    x += w * 0.92;
  }
  for (const [x, w, h] of all)
    for (const xx of x + w >= cycle ? [x, x - cycle] : [x]) {
      c.fillStyle = '#892b51ce';
      c.fillRect(xx, -h, w, h);
      if (h > 112) {
        c.fillRect(xx + w * 0.29, -h - 16, w * 0.42, 20);
        c.fillRect(xx + w * 0.37, -h - 28, w * 0.11, 16);
      }
      c.fillStyle = '#ffbd6880';
      for (let i = -h + 6; i < -29; i += 12)
        for (let j = 6; j < w - 6; j += 8) if (r() < 0.41) c.fillRect(xx + j, i, 3.5, 5);
    }
}

function figure(c, r, x, h) {
  const head = h * 0.105,
    y = -h + head;
  oval(c, x, y, head, head * 1.12, night);
  c.beginPath();
  c.moveTo(x, y + head);
  c.lineTo(x, -h * 0.25);
  c.lineWidth = head * (1.83 + r() * 0.92);
  c.strokeStyle = night;
  c.stroke();
  c.fillStyle = night;
  c.fillRect(x - head, -h * 0.25, head * 2, h * 0.25);
}
function promenade(c) {
  const r = random(23);
  c.translate(0, 256);
  towers(c, r);
  for (let i = 0; i < 12; i++) tents(c, r, (cycle * (i + 0.5)) / 12, 114 + r() * 36, 78 + r() * 68, false);
  for (let i = -1; i < 6; i++)
    tents(
      c,
      r,
      (cycle * (i + 0.26)) / 5,
      120 + 52 * sin((i * TAU) / 5),
      137 + 42 * sin((i * TAU * 2) / 5),
      true,
    );
  c.fillStyle = night;
  c.fillRect(0, -15, cycle, 18);
  for (let i = 0; i < 36; i++) {
    const x = r() * cycle;
    c.fillRect(x - 1, -68, 2, 71);
    bulb(c, x, -67, 2 + r() * 1.7, 0.84);
    if (i % 3 === 0) flare(c, x, -67, 7);
  }
  for (let i = 0; i < 242; i++) {
    const x = r() * cycle;
    figure(c, r, x, 20 + 27 * r());
  }
}

function road(c) {
  const r = random(76);
  c.fillStyle = wash(c, 0, 0, 0, 292, night, '#40193d', '#20112e', '#0b1026');
  c.fillRect(0, 0, cycle, 292);
  for (let i = 0; i < 75; i++) {
    const x = cycle * r(),
      k = i % 5 === 2;
    for (let j = 0; j < 30; j++) {
      const depth = r() ** 1.6,
        w = (3 + 21 * r() + depth * 29) * r();
      c.globalAlpha = r() * 0.45 * (1 - depth);
      c.fillStyle = k ? '#ffc051' : i % 2 ? '#ff8649' : '#f35d68';
      c.fillRect(x - w * 0.5 + (r() - 0.5) * 68 * depth, depth * 244, w, 1.5 * depth + 0.63);
    }
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 15; j++) {
    const y = 4 + 281 * (j / 15) ** 1.57;
    c.fillStyle = '#170c2645';
    c.fillRect(0, y, cycle, 0.63 + j * 0.18);
  }
}

function strand(c) {
  c.translate(0, 38);
  const d = new Path2D('M-3 0Q159 210 321 0');
  line(c, d, night, 2);
  for (let i = 0; i <= 12; i++) {
    const u = (i + 0.5) / 13;
    const x = 324 * u - 3,
      y = 420 * u * (1 - u);
    c.fillStyle = night;
    c.fillRect(x - 2, y, 4, 9);
    oval(c, x, y + 11, 3.7, 5, i % 3 === 0 ? '#ff7058' : i % 3 === 1 ? '#71fff0' : brass);
    bulb(c, x, y + 12, 3.4, 0.7);
  }
}

export function distance(small) {
  return {
    sky: paper(skyW, skyH, heavens, small ? 0.75 : 0.88),
    moon: paper(220, 220, moonTile),
    town: paper(cycle, 260, promenade, small ? 0.86 : 1),
    road: paper(cycle, 292, road, small ? 0.72 : 0.83),
    chain: paper(318, 185, strand),
  };
}

const strip = (c, image, y, w, h, W, offset) => {
  for (let x = -(((offset % w) + w) % w); x < W; x += w)
    c.drawImage(image, Math.floor(x), Math.floor(y), Math.ceil(w) + 1, Math.ceil(h) + 1);
};
export function twilight(c, b, W, H, ground, u, time) {
  const s = min(1.24, W / 740, H / 754),
    direction = 0.12 + 0.72 * u;
  const ratio = max(ground / skyH, (W * 1.18) / skyW);
  const over = skyW * ratio - W;
  c.drawImage(b.sky, -over * (0.33 + u * 0.095), 0, skyW * ratio, ground + 1);
  const moon = min(1, H / 847, W / 560);
  // On short phones the lamps hang close to the rides. Keep the
  // crescent in the open sky just beneath the row of links.
  const travel = min(0.075, max(0.022, (W - 300) / 3600));
  const y = max(min(H * 0.174, ground * 0.31), min(1, u) * (55 + moon * 32));
  c.drawImage(b.moon, W * (0.87 - u * travel) - 110 * moon, y - 110 * moon, 220 * moon, 220 * moon);
  const k = max(0.46, s * 0.91),
    h = H - ground;
  strip(c, b.town, ground - k * 256, cycle * k, 260 * k, W, 159 * u * k);
  strip(c, b.road, ground, cycle * k, h + 1, W, (211 * u + 10) * k);
  const z = max(0.73, s * 0.92);
  strip(c, b.chain, -44 * z, 318 * z, 185 * z, W, (direction * 287 + sin(time * 0.55) * 1.3) * z);
}
