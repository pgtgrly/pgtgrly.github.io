/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bowl, seen from the upper deck behind home. All the tiny
// figures, windows and blades of light are painted just once per size.
import {
  backedBy,
  random,
  mix,
  min,
  max,
  sin,
  PI,
  TAU,
  wash,
  bloom,
  place,
  paper,
  line,
  brush,
  oval,
} from './paintbox.js';

export const dark = '#061430',
  midnight = '#0c2546',
  red = '#ec383c',
  cream = '#fff4d7',
  gold = '#ffbf50',
  teal = '#117878';

export function panel(c, x, y, w, h, paint) {
  c.fillStyle = paint;
  c.fillRect(x, y, w, h);
}

const starShape =
  'M0 -1L.213 -.285L.951 -.309L.345 .11L.588 .809L0 .37L-.588 .809L-.345 .11L-.951 -.309L-.213 -.285Z';
export function star(c, x, y, r, ink, a = 0) {
  place(c, x, y, a, r, () => brush(c, starShape, ink));
}

function sky(c, w, h, edge, k, r) {
  panel(
    c,
    0,
    0,
    w,
    h,
    wash(c, 0, 0, 0, edge, '#071239', '#113d6c', '#34528d', '#b35477', '#ff7a41', '#ffdc7a'),
  );
  const cx = 0.26 * w,
    cy = edge - 74 * k;
  panel(c, 0, 0, w, edge, bloom(c, cx, cy, k * 515, '#fffad692', '#fcc47377', '#fd755300'));
  oval(c, cx, cy, 71 * k, 71 * k, '#fff5ba');
  for (let j = 0; j < 26; j++) {
    const y = edge - (0.11 + 0.73 * r()) * edge;
    const x = w * r();
    const a = r() * 165 * k + 53 * k,
      b = k * (0.8 + 6 * r());
    c.fillStyle = j % 4 ? '#fce8c52b' : '#ffac787d';
    c.beginPath();
    c.moveTo(x - a, y);
    c.lineTo(x + a, y - b);
    c.lineTo(x + a * 0.11, y + b);
    c.fill();
  }
  for (let i = 0; i < 93; i++) {
    const z = r() ** 3 * 2.7 + 0.7;
    const x = w * r(),
      y = edge * r() * 0.77;
    if (i % 7) oval(c, x, y, k * z * 0.6, k * z * 0.6, '#dceeffac');
    else star(c, x, y, z * 2 * k, cream, 0.3);
  }
}
function city(c, w, edge, k, r) {
  for (let j = 0; j < 2; j++) {
    const ink = j ? '#112847' : '#5a4767',
      wall = j ? '#253f64' : '#865076';
    for (let x = -40 * k; x < w;) {
      const a = (r() * 55 + 22) * k;
      const y = edge - k * (38 + (1 - j) * 74 + r() ** 2 * 103);
      panel(c, x, y, a, edge - y, ink);
      panel(c, x, y, a * 0.23, edge - y, wall);
      panel(c, x + 2 * k, y - 3 * k, a - 5 * k, 3 * k, ink);
      if (r() > 0.72) {
        panel(c, x + a * 0.27, y - 14 * k, a * 0.58, 14 * k, ink);
        panel(c, x + a * 0.41, y - 48 * k, 2 * k, 38 * k, ink);
        oval(c, x + a * 0.41, y - 48 * k, 1.9 * k, 1.9 * k, '#fff4ba');
      }
      for (let row = 0; row < 6; row++) {
        for (let m = 0.29; m < 0.9; m += 0.18) {
          if (r() > 0.48)
            panel(c, x + m * a, y + (7 + 11 * row) * k, a * 0.098, k * 4, j ? '#fdc275' : '#ffc28daa');
        }
      }
      x += a - k * (1 + r() * 6);
    }
  }
}
function lamps(c, x, y, k, side) {
  place(c, x, y, 0.15 * side, k, () => {
    panel(c, -128, -106, 256, 390, bloom(c, 0, 0, 244, '#fff9ceba', '#f8ddd350', '#ef908100'));
    for (const f of [-1, 1]) {
      line(c, 'M' + f * 16 + ' 500V15', dark, 8);
      line(c, 'M' + f * 16 + ' 500V15', '#869daf', 2);
    }
    for (let j = 0; j < 11; j++)
      place(c, 0, 34 + 44 * j, 0, 1, () => {
        line(c, 'M-15 0L15 42M15 0L-15 42', dark, 3.4);
      });
    panel(c, -85, -42, 170, 84, dark);
    for (let i = -3; i < 4; i++)
      for (let j = -1; j < 2; j++) {
        const a = i * 23,
          b = j * 24;
        oval(c, a, b, 10.5, 10.5, '#ffca6a');
        oval(c, a, b, 8, 8, '#fffefa');
      }
    const beam = wash(c, 0, 0, 0, 408, '#fff7c465', '#ffffff00');
    c.save();
    c.scale(side, 1);
    brush(c, 'M-84 40H84L-52 471H-536Z', beam);
    c.restore();
    panel(c, -190, -172, 380, 335, bloom(c, 0, 0, 160, '#fffba9b3', '#fff19842', '#fff9d900'));
    for (const j of [-1, 1]) {
      oval(c, 55 * j, -12, 128, 1.1, '#fffad6cf', -0.19);
      oval(c, 55 * j, -12, 89, 1, '#fffee7af', 0.84);
      oval(c, 55 * j, -12, 22, 18, bloom(c, 55 * j, -12, 22, '#fff', '#ffd58200'));
    }
  });
}

// Keep each ribbon concentric with the terrace below it.
function terrace(c, w, cy, rise, bottom, ink) {
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(0, cy - rise);
  c.quadraticCurveTo(w / 2, cy + rise, w, cy - rise);
  c.lineTo(w, bottom - rise);
  c.quadraticCurveTo(w / 2, bottom + rise, 0, bottom - rise);
  c.fill();
}
function stands(c, w, h, edge, k, r) {
  const crowd = [cream, '#9ddef5', '#e9424b', '#df8064', '#405a77', '#ac4260', '#cadbf3', '#edbf4d'];
  const rise = min(0.2 * w, 150 * k);
  const shift = (x) => rise * ((x / w) * 2 - 1) ** 2;
  const rows = (y, n) => {
    for (let i = 0; i < n; i++) {
      const a = (6.6 + 0.39 * i) * k;
      for (let x = r() * a; x < w; x += a) {
        if (Math.abs((((x / w) * 9) % 1) - 0.5) < 0.026) continue;
        const v = y + (6.4 * i + 0.12 * i * i) * k - shift(x) + r() * k * 3;
        const z = crowd[Math.floor(r() * crowd.length)];
        panel(c, x, v, a * 0.61, k * 4, z);
        panel(c, x + k, v - k * 2, k * 2.2, k * 2.4, r() > 0.39 ? '#ffc897' : z);
      }
    }
  };
  terrace(c, w, edge - 86 * k, rise, edge + 130 * k, dark);
  terrace(c, w, edge - 89 * k, rise, edge - 84 * k, cream);
  rows(edge - k * 78, 8);
  terrace(c, w, edge - 17 * k, rise, edge + 7 * k, midnight);
  terrace(c, w, edge - 17 * k, rise, edge - 14 * k, gold);
  terrace(c, w, edge - 10 * k, rise, edge - 2 * k, red);
  terrace(c, w, edge + 4 * k, rise, edge + 10 * k, '#76cbcc');
  rows(edge + 16 * k, 12);
  for (let i = 0; i < 20; i++) {
    const x = (w * i) / 20;
    oval(c, x, edge - shift(x) - 7 * k, 2.8 * k, 2.8 * k, cream);
  }
  terrace(c, w, edge + 111 * k, rise, edge + 153 * k, '#064751');
  terrace(c, w, edge + 113 * k, rise, edge + 119 * k, gold);
  terrace(
    c,
    w,
    edge + 145 * k,
    rise,
    h + rise + 12,
    wash(c, 0, edge, 0, h, '#27ce94', '#0a8677', '#083954', '#081936'),
  );
  return edge + 145 * k;
}

function diamond(c, w, h, y, k) {
  const fw = max(0.42 * w, 368 * k),
    base = max(h * 0.24, k * 137);
  place(c, w / 2, y + base * 0.64, 0, 1, () => {
    c.scale(fw / 410, base / 208);
    for (let i = -14; i < 15; i += 2) {
      const a = i * 59;
      brush(c, 'M' + a + ' 12l60 0 680 800h-120Z', '#192d4633');
    }
    oval(c, 0, 38, 289, 113, wash(c, 0, -120, 0, 155, '#df8642', '#ef7542', '#cf5d3b'));
    brush(c, 'M-262 62L0 -78 262 62 0 239Z', '#df713f');
    brush(c, 'M-207 59L0 -41 207 59 0 168Z', '#178965');
    for (const f of [-1, 1]) {
      line(c, 'M0 202L' + f * 482 + ' -96', cream, 3.1);
      line(c, 'M0 -67L' + f * 230 + ' 59', cream, 2.1);
      const x = f * 226;
      brush(c, 'M' + x + ' 44l20 10 -20 10 -20 -10Z', cream);
    }
    oval(c, 0, 53, 48, 22, '#e47843');
    panel(c, -15, 52, 30, 4, cream);
    brush(c, 'M0 -76l17 8 -17 9 -17 -9Z', cream);
    oval(c, 0, 209, 84, 37, '#ce6740');
    brush(c, 'M-14 191H14V204L0 214 -14 204Z', cream);
  });
}

function vista(c, w, h, edge) {
  const r = random(1018);
  const k = min(h / 820, w / 730);
  sky(c, w, h, edge, k, r);
  city(c, w, edge, k, r);
  for (const side of [-1, 1]) {
    lamps(c, w * (0.5 + side * 0.408), edge - 246 * k, k * (w < h ? 0.85 : 1), side);
    if (w > 1.15 * h) lamps(c, w * (0.5 + side * 0.302), edge - 161 * k, k * 0.65, side);
  }
  const y = stands(c, w, h, edge, k, r);
  diamond(c, w, h, y, k);
  panel(c, 0, 0, w, h, wash(c, 0, y, 0, h, '#06143000', '#05152e0e', '#0614309d'));
  panel(
    c,
    0,
    0,
    w,
    h,
    bloom(c, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.51, '#07082b00', '#07082b00', '#07082b18', '#0706246c'),
  );
}
// Exactly one view of the stadium at any time, even after rotation.
export function grounds(s) {
  const { W, H } = s,
    f = s.frame(0);
  const edge = min(H * 0.66, f.y + 0.187 * f.h);
  const d = min(s.sharp, Math.sqrt((s.low ? 600000 : 1800000) / (W * H)));
  const skyline = paper(W, H, (c) => vista(c, W, H, edge), d);
  const k = min(H / 820, W / 730);
  const specks = random(759);
  const lights = Array.from({ length: s.low ? 17 : 57 }, () => {
    const x = specks() * W;
    const y = edge - min(0.2 * W, 150 * k) * ((2 * x) / W - 1) ** 2 + (specks() - 0.5) * 132 * k;
    return [x, y, specks() * TAU, specks() * 0.67];
  });
  function draw(c, t, u) {
    c.drawImage(skyline, 0, 0, W, H);
    if (u > 0.01) {
      const darken = mix(0.38, 0.53, sin(PI * min(1, (u - 1) / 2)) ** 2);
      c.fillStyle = 'rgba(6,18,46,' + min(1, u) * darken + ')';
      c.fillRect(0, 0, W, H);
    }
    c.fillStyle = cream;
    for (const [x, y, a, v] of lights) {
      const flash = sin(t * (1.3 + v) + a);
      if (flash < 0.962) continue;
      const q = (flash - 0.962) * 144 * k;
      c.fillRect(x - q, y - 1, 2 * q, 2);
      c.fillRect(x - 1, y - q, 2, 2 * q);
    }
  }
  return backedBy(draw, skyline);
}
