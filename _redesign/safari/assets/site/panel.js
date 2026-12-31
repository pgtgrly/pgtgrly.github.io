/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words are written on. In the air that is the side of a balloon's basket, on the ground it is one of the boards that
// stand at such places. They are painted once, a few planks or rows of willow at a time, and scroll with their words.
import { random, sin, min, max, TAU } from './paintbox.js';

const { round } = Math;
// the light of the hour on wood: dark side, what the light makes of it, its edge
const HOURS = {
  water: ['#2a130f', '#5a2a1a', '#ff9a4c'],
  club: ['#25121c', '#4d2530', '#ff7d5c'],
  writing: ['#10131f', '#2a2f42', '#8fb0e8'],
  opening: ['#4a2614', '#8f5228', '#ffb45c'],
  last: ['#30221c', '#6b4a33', '#ffc987'],
};

const rounded = (c, x, y, w, h, r) => {
  r = min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};

// one plank: its own height, a little crooked, sawn off by hand
function plank(c, { x, y, w, h, inks, r }) {
  const [low, high, edge] = inks,
    tilt = (r() - 0.5) * 0.012;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(tilt);
  c.translate(-w / 2, -h / 2);
  const l = r() * 5,
    e = w - r() * 5;
  c.beginPath();
  c.moveTo(l, 1);
  for (let i = 1; i <= 8; i++) c.lineTo(l + ((e - l) * i) / 8, r() * 1.8);
  for (let i = 1; i <= 4; i++) c.lineTo(e + (r() - 0.6) * 5, (h * i) / 4);
  for (let i = 1; i <= 8; i++) c.lineTo(e - ((e - l) * i) / 8, h - r() * 1.8);
  for (let i = 1; i < 4; i++) c.lineTo(l + (r() - 0.3) * 5, h - (h * i) / 4);
  c.closePath();
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, high);
  g.addColorStop(0.22, low);
  g.addColorStop(0.85, low);
  g.addColorStop(1, '#0a0506');
  c.fillStyle = g;
  c.fill();
  c.clip();
  // the grain runs along it and round its knots
  const knots = Array.from({ length: r() < 0.55 ? 1 : 0 }, () => [w * (0.08 + r() * 0.84), h * (0.3 + r() * 0.4), 4 + r() * 5]); // prettier-ignore
  for (let i = 0, n = round(h / 2.6); i < n; i++) {
    const y0 = (i + r()) * (h / n),
      a = 1 + r() * 2.4,
      q = r() * 9;
    c.beginPath();
    for (let X = 0; X <= w; X += 14) {
      let Y = y0 + a * sin(X * 0.011 + q) + 0.8 * sin(X * 0.043 + q * 2);
      for (const [kx, ky, kr] of knots) {
        const d = (X - kx) / (kr * 3.2);
        Y += (Y > ky ? 1 : -1) * kr * Math.exp(-d * d) * Math.exp(-Math.abs(Y - ky) / (kr * 2));
      }
      if (X) c.lineTo(X, Y);
      else c.moveTo(X, Y);
    }
    c.strokeStyle = r() < 0.62 ? '#000' : high;
    c.globalAlpha = 0.12 + r() * 0.3;
    c.lineWidth = 0.5 + r() * 1.3;
    c.stroke();
  }
  for (const [kx, ky, kr] of knots) {
    c.globalAlpha = 0.75;
    c.fillStyle = '#0c0607';
    c.beginPath();
    c.ellipse(kx, ky, kr, kr * 0.62, 0, 0, TAU);
    c.fill();
  }
  // where the light catches it. Small words may lie on it, so it stays faint
  c.globalAlpha = 0.26;
  c.strokeStyle = edge;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(l, 1.4);
  c.lineTo(e, 1.4);
  c.stroke();
  c.restore();
}
function nail(c, x, y, edge) {
  c.fillStyle = '#080405';
  c.beginPath();
  c.arc(x + 0.8, y + 1, 3.4, 0, TAU);
  c.fill();
  c.fillStyle = '#4b3b38';
  c.beginPath();
  c.arc(x, y, 2.7, 0, TAU);
  c.fill();
  c.globalAlpha = 0.7;
  c.fillStyle = edge;
  c.beginPath();
  c.arc(x - 0.7, y - 0.9, 0.9, 0, TAU);
  c.fill();
  c.globalAlpha = 1;
}
function blades(c, W, H, r, n) {
  c.fillStyle = '#0a0607';
  for (let i = 0; i < n; i++) {
    const x = r() * W,
      h = 16 + r() * 44,
      b = (r() - 0.5) * 34;
    c.beginPath();
    c.moveTo(x - 1.6, H);
    c.quadraticCurveTo(x, H - h * 0.6, x + b, H - h);
    c.quadraticCurveTo(x + 3, H - h * 0.5, x + 2.4, H);
    c.fill();
  }
}

function* board(c, W, H, inks, r) {
  const [, , edge] = inks,
    top = 15,
    foot = 6;
  // two posts behind it
  for (const x of [26, W - 26]) {
    const w = 17 + r() * 4,
      g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#0a0506');
    g.addColorStop(0.45, inks[1]);
    g.addColorStop(1, '#0a0506');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w / 2, H);
    c.lineTo(x - w / 2 + 1, 5);
    c.quadraticCurveTo(x, -3 + r() * 4, x + w / 2 - 1, 4);
    c.lineTo(x + w / 2, H);
    c.fill();
    c.globalAlpha = 0.6;
    c.fillStyle = edge;
    c.fillRect(x - w / 2 + 2, 3.4, w - 4, 1.4);
    c.globalAlpha = 1;
  }
  yield;
  const n = max(2, round((H - top - foot) / 78));
  let y = top;
  const heights = Array.from({ length: n }, () => 0.85 + r() * 0.3),
    all = heights.reduce((a, b) => a + b);
  for (const k of heights) {
    const h = ((H - top - foot) * k) / all;
    plank(c, { x: 2, y, w: W - 4, h: h - 2.5, inks, r });
    for (const x of [9, W - 9]) for (const q of [0.28, 0.72]) nail(c, x + (r() - 0.5) * 3, y + h * q, edge); // prettier-ignore
    y += h;
    yield;
  }
  blades(c, W, H + 2, r, W / 13);
}

function* basket(c, W, H, inks, r) {
  const [low, high, edge] = inks,
    top = 13,
    wide = 25,
    thin = 8.5;
  c.save();
  rounded(c, 4, top, W - 8, H - top, 20);
  c.clip();
  c.fillStyle = '#140a08';
  c.fillRect(0, 0, W, H);
  // one piece of willow, bent over a stake
  const one = document.createElement('canvas');
  Object.assign(one, { width: 96, height: 30 });
  const o = one.getContext('2d'),
    g = o.createLinearGradient(0, 0, 0, 30),
    f = o.createLinearGradient(0, 0, 96, 0);
  g.addColorStop(0, high);
  g.addColorStop(0.5, low);
  g.addColorStop(1, '#1a0c08');
  o.fillStyle = g;
  rounded(o, 0, 1, 96, 27, 13);
  o.fill();
  f.addColorStop(0, '#0009');
  f.addColorStop(0.4, '#0000');
  f.addColorStop(0.6, '#0000');
  f.addColorStop(1, '#0009');
  o.globalCompositeOperation = 'source-atop';
  o.fillStyle = f;
  o.fillRect(0, 0, 96, 30);
  yield;
  const rows = Math.ceil((H - top) / thin),
    cols = Math.ceil(W / wide) + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if ((i + j) % 2) continue;
      c.globalAlpha = 0.72 + 0.28 * r();
      c.drawImage(
        one,
        (i - 1) * wide + (r() - 0.5) * 2,
        top + j * thin + (r() - 0.5),
        wide * 2 - 5,
        thin + 0.6,
      );
    }
    if (j % 9 === 8) yield;
  }
  c.globalAlpha = 1;
  // two belts of leather go round it
  for (const k of H > 300 ? [0.1, 0.9] : [0.9]) {
    const y = top + (H - top) * k;
    c.fillStyle = '#1a0c08';
    c.fillRect(0, y - 6, W, 12);
    c.globalAlpha = 0.5;
    c.fillStyle = high;
    c.fillRect(0, y - 6, W, 1.4);
    c.globalAlpha = 1;
  }
  // it is round: less light at its sides, and further down
  const side = c.createLinearGradient(0, 0, W, 0),
    deep = c.createLinearGradient(0, top, 0, H);
  side.addColorStop(0, '#080304e6');
  side.addColorStop(0.16, '#08030400');
  side.addColorStop(0.84, '#08030400');
  side.addColorStop(1, '#080304e6');
  deep.addColorStop(0, '#08030400');
  deep.addColorStop(1, '#08030488');
  for (const q of [side, deep]) {
    c.fillStyle = q;
    c.fillRect(0, 0, W, H);
  }
  c.restore();
  yield;
  // the padded rim, laced on
  const roll = c.createLinearGradient(0, 0, 0, 25);
  roll.addColorStop(0, edge);
  roll.addColorStop(0.16, high);
  roll.addColorStop(0.6, low);
  roll.addColorStop(1, '#090405');
  c.fillStyle = roll;
  rounded(c, 0, 0, W, 25, 12.5);
  c.fill();
  c.strokeStyle = '#090405';
  c.lineWidth = 1.6;
  c.globalAlpha = 0.55;
  for (let x = 16; x < W - 10; x += 17) {
    c.beginPath();
    c.moveTo(x, 1);
    c.quadraticCurveTo(x + 7, 12, x + 5, 25);
    c.stroke();
  }
  c.globalAlpha = 1;
}
const KINDS = { opening: basket, last: basket };

export function panels(next, full) {
  const made = [...document.querySelectorAll('[data-stop]')].map((stop, i) => {
    const caption = stop.querySelector('.caption'),
      kind = [...stop.classList].find((c) => HOURS[c]),
      sheet = document.createElement('canvas');
    sheet.className = 'panel';
    sheet.ariaHidden = 'true';
    caption.prepend(sheet);
    return { sheet, kind, at: i, W: 0, H: 0 };
  });
  function paint(p) {
    const { width: W, height: H } = p.sheet.getBoundingClientRect(),
      sharp = min(devicePixelRatio || 1, full ? 1.5 : 1.25);
    // the words of another app may be a line longer: the board only gets a new foot then, when it has to
    if (!W || (Math.abs(W - p.W) < 1 && Math.abs(H - p.H) < 1)) return;
    Object.assign(p, { W, H });
    next.add(
      function* () {
        if (p.W !== W || p.H !== H) return;
        const sheet = document.createElement('canvas');
        Object.assign(sheet, { width: round(W * sharp), height: round(H * sharp) });
        const c = sheet.getContext('2d');
        c.scale(sharp, sharp);
        yield* (KINDS[p.kind] ?? board)(c, W, H, HOURS[p.kind], random(p.at * 31 + 5));
        yield;
        sheet.className = 'panel';
        sheet.ariaHidden = 'true';
        p.sheet.replaceWith(sheet);
        p.sheet = sheet;
      },
      { at: p.at },
    );
  }
  return {
    fit: () => made.forEach(paint),
  };
}
