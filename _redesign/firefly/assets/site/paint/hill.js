/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hill, the rice terraces at its foot and what stands about there. By day colours, like everything (leaves.js).
import { random, sin, TAU, mix, max, min, wash } from '../paintbox.js';
import { crown, palm, grass, inks } from './leaves.js';

export const WATER = '#0000ff'; // cut.js puts water wherever something is painted in this

// A clump of trees, as wide as `w` and without an edge that could be seen: the foot at the bottom, the middle the highest.
// Towards its foot it sinks into a violet dark, so that the next clump before it stands out.
// no straight lower edge: it goes into the dark by itself, here sooner and there later
function ragged(c, w, h, from, r) {
  c.globalCompositeOperation = 'destination-out';
  for (let x = 0; x < w; x += 8) {
    const y = h * mix(from, from + 0.16, r());
    c.fillStyle = wash(c, 0, y, 0, h - 1, 'rgba(0,0,0,0)', '#000');
    c.fillRect(x, y, 8.5, h - y);
  }
  c.globalCompositeOperation = 'source-over';
}

export function copse(c, w, h, seed, { size = 30, palms = 1, tones = [0, 2, 3, 1, 4], stems = 1 } = {}) {
  const r = random(seed),
    top = (x) => h * (0.97 - 0.62 * max(0, 1 - (Math.abs(x / w - 0.5) / 0.5) ** 2.2) ** 0.7);
  c.fillStyle = '#17394a';
  c.beginPath();
  c.moveTo(size * 0.4, h);
  for (let x = size * 0.4; x <= w - size * 0.4; x += 8) c.lineTo(x, min(h, top(x) + size * 0.9));
  c.lineTo(w - size * 0.4, h);
  c.fill();
  for (let i = 0; i < stems; i++) {
    // one that has outgrown the others, on a bare stem
    const x = w * mix(0.25, 0.75, r()),
      y = top(x) - size * 0.55;
    c.strokeStyle = '#8b8a74';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x + 4, h * 0.8);
    c.quadraticCurveTo(x - 2, h * 0.5, x, y);
    c.moveTo(x, y + size * 0.7);
    c.lineTo(x + size * 0.5, y + size * 0.1);
    c.stroke();
    crown(c, x + size * 0.5, y + size * 0.1, size * 0.42, r, inks(2), 0.55);
    crown(c, x - 2, y, size * 0.66, r, inks(3), 0.5);
  }
  for (let i = 0; i < palms; i++) {
    const x = w * mix(0.2, 0.8, r());
    c.save();
    c.translate(x, top(x) + size * 0.9);
    palm(c, size * mix(2.5, 3, r()), {
      ink: inks(1 + (i % 2)),
      seed: seed + i,
      fronds: 9,
      lean: (r() - 0.5) * 0.4,
    });
    c.restore();
  }
  const list = [];
  for (let row = 0; row < 3; row++)
    for (let x = size * 0.7; x < w - size * 0.6; x += size * mix(0.75, 1.1, r())) {
      const R = size * mix(0.5, 0.95, r()) * (1 - row * 0.1),
        y = min(h - R * 0.7, top(x) + R * 0.8 + row * size * 0.62 + (r() - 0.5) * size * 0.3);
      list.push([x, y, R, inks(tones[Math.floor(r() * tones.length)])]);
    }
  for (const [x, y, R, ink] of list.sort((a, b) => a[1] - b[1])) {
    crown(c, x, y, R, r, ink);
  }
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = wash(c, 0, h * 0.3, 0, h, 'rgba(24,20,62,0)', 'rgba(24,20,62,.34)', 'rgba(20,18,56,.86)');
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  ragged(c, w, h, 0.82, r);
}

// leaves at the end of a great bough: round on every side, and ragged below
export function clump(c, w, h, seed) {
  const r = random(seed),
    size = h * 0.2,
    list = [];
  c.strokeStyle = '#6b7a4a';
  c.lineWidth = 1.2;
  for (let i = 0; i < 22; i++) {
    const x = w * mix(0.16, 0.84, r()),
      y = h * mix(0.62, 0.74, r()),
      long = h * mix(0.08, 0.24, r());
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 3, y + long * 0.6, x + (r() - 0.5) * 9, y + long);
    c.stroke();
    c.fillStyle = inks([0, 2, 3][i % 3])[1];
    c.beginPath();
    for (let j = 0; j < 7; j++) {
      const px = x + (r() - 0.5) * size * 0.42,
        py = y + long * mix(0.45, 1, r());
      c.moveTo(px, py);
      c.ellipse(px, py, 3.4, 1.7, (r() - 0.5) * 2, 0, TAU);
    }
    c.fill();
  }
  for (let i = 0; i < 25; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r());
    list.push([w * (0.5 + 0.38 * d * Math.cos(a)), h * (0.46 + 0.27 * d * sin(a)), size * mix(0.66, 1.12, r()) * (1.1 - 0.4 * d), inks([0, 2, 3, 1, 4][i % 5])]); // prettier-ignore
  }
  for (const [x, y, R, ink] of list.sort((a, b) => a[1] - b[1])) crown(c, x, y, R, r, ink);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = wash(c, 0, h * 0.2, 0, h, 'rgba(24,20,62,0)', 'rgba(24,20,62,.2)', 'rgba(20,18,56,.7)');
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
}

// hills far away: only an outline, a little lighter along the top
export function ridge(c, w, h, seed, ink = ['#2f6f74', '#1c4a5c']) {
  const p = [seed, seed * 1.7, seed * 2.9];
  const y = (x) =>
    h *
      (0.42 +
        0.2 * sin((x / w) * 5.1 + p[0]) +
        0.1 * sin((x / w) * 11.3 + p[1]) +
        0.035 * sin((x / w) * 31 + p[2])) +
    1.4 * sin(x * 0.7) +
    1.1 * sin(x * 1.31);
  c.fillStyle = wash(c, 0, 0, 0, h, ...ink);
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 3) c.lineTo(x, y(x));
  c.lineTo(w, h);
  c.fill();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = wash(c, 0, h * 0.7, 0, h - 1, 'rgba(0,0,0,0)', '#000');
  c.fillRect(0, h * 0.7, w, h * 0.3);
  c.globalCompositeOperation = 'source-over';
}

// Rice fields cut into the slope, each a mirror with a grassy rim. `w` by `h`, far edge at the top
export function paddy(c, w, h, seed, { steps = 6, rice = true } = {}) {
  const r = random(seed),
    a = r() * TAU,
    b = r() * TAU;
  const bend = (x, k) => {
    const u = x / w;
    return (
      (0.6 * sin(u * 5.4 + a + k * 0.32) + 0.34 * sin(u * 9.7 + b - k * 0.5) + 0.12 * sin(u * 23 + k)) *
      h *
      0.05 *
      (0.55 + 0.32 * k)
    );
  };
  const at = (k) => (k / steps) ** 1.5 * h * 0.9 + h * 0.04;
  const edge = (k, x) => at(k) + bend(x, k);
  const run = (f, back = false) => {
    for (let i = 0; i <= 60; i++) {
      const x = ((back ? 60 - i : i) / 60) * w;
      c.lineTo(x, f(x));
    }
  };
  for (let k = 0; k < steps; k++) {
    const wall = h * mix(0.018, 0.075, k / steps);
    c.fillStyle = WATER;
    c.beginPath();
    run((x) => edge(k, x));
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.fill();
    if (rice && k % 3 !== 1) {
      // young rice in rows
      const rows = 2 + k,
        gap = mix(5, 15, k / steps);
      c.strokeStyle = k % 2 ? '#7fbf4e' : '#58a058';
      c.lineWidth = mix(0.8, 1.6, k / steps);
      c.beginPath();
      for (let j = 1; j <= rows; j++)
        for (let x = r() * gap; x < w; x += gap * mix(0.8, 1.2, r())) {
          const y = mix(edge(k, x) + wall, edge(k + 1, x) - 2, j / (rows + 1)),
            tall = mix(2, 9, k / steps) * mix(0.7, 1.2, r());
          if (sin(x * 0.021 + k * 2) < -0.35) continue; // open water in between
          for (const s of [-0.5, 0.05, 0.55]) {
            c.moveTo(x, y);
            c.lineTo(x + s * tall, y - tall);
          }
        }
      c.stroke();
    }
    // the bank that holds it: earth with grass on top
    const next = (x) => edge(k + 1, x);
    c.fillStyle = wash(c, 0, at(k + 1) - wall, 0, at(k + 1) + wall * 1.8, '#86a452', '#4d6b3e', '#4a3a44');
    c.beginPath();
    run((x) => next(x) - wall * 0.4);
    run((x) => next(x) + wall * (1 + 0.25 * sin(x * 0.09 + k)), true);
    c.fill();
    c.strokeStyle = '#b9cc72';
    c.lineWidth = mix(0.8, 2.2, k / steps);
    c.beginPath();
    run((x) => next(x) - wall * 0.4);
    c.stroke();
    c.strokeStyle = '#7ea24c';
    c.lineWidth = mix(0.7, 1.7, k / steps);
    c.beginPath();
    for (let x = 0; x < w; x += mix(2.5, 6, k / steps)) {
      const t = mix(2, 9, k / steps) * mix(0.5, 1.3, r()),
        y = next(x) - wall * 0.3;
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * t, y - t);
      if (r() < 0.6) {
        c.moveTo(x, y + wall * 0.5);
        c.lineTo(x + (r() - 0.5) * t, y + wall * (0.6 + r() * 0.7));
      }
    }
    c.stroke();
  }
}

// a farmer's hut on its stilts. The window is lit on its own (props.js puts a lamp there)
export function hut(c, s) {
  c.save();
  c.scale(s, s);
  c.fillStyle = '#5b4038';
  for (const x of [-27, -9, 10, 26]) c.fillRect(x - 1.6, -20, 3.2, 20);
  c.fillStyle = wash(c, -30, 0, 32, 0, '#8d6a4c', '#6b4b40');
  c.fillRect(-30, -44, 60, 25);
  c.strokeStyle = '#4c342f';
  c.lineWidth = 1;
  c.beginPath();
  for (let x = -28; x < 30; x += 4) {
    c.moveTo(x, -44);
    c.lineTo(x, -19);
  }
  c.stroke();
  c.fillStyle = '#2d2130';
  c.fillRect(-8, -40, 13, 21);
  c.fillRect(14, -39, 10, 9);
  c.fillStyle = wash(c, 0, -74, 0, -40, '#c7a25e', '#7d5c42');
  c.beginPath();
  c.moveTo(-40, -40);
  c.quadraticCurveTo(-14, -56, -7, -75);
  c.lineTo(9, -75);
  c.quadraticCurveTo(16, -56, 41, -40);
  c.quadraticCurveTo(0, -35, -40, -40);
  c.fill();
  c.strokeStyle = '#e6c983';
  c.lineWidth = 0.9;
  c.globalAlpha = 0.6;
  c.beginPath();
  for (let i = -8; i <= 8; i++) {
    c.moveTo(i * 0.9, -74);
    c.quadraticCurveTo(i * 2, -56, i * 4.8, -40 + Math.abs(i) * 0.1);
  }
  c.stroke();
  c.restore();
}

// the near bank: dark earth under a thick fringe of grass
export function bank(c, w, h, seed) {
  const r = random(seed);
  c.fillStyle = wash(c, 0, h * 0.2, 0, h, '#3d5a35', '#2a3a35', '#241f33');
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 10)
    c.lineTo(x, h * 0.42 + sin(x * 0.013 + seed) * h * 0.05 + sin(x * 0.041) * h * 0.02);
  c.lineTo(w, h);
  c.fill();
  for (let i = 0; i < w / 9; i++) {
    c.save();
    c.translate(r() * w, h * mix(0.46, 0.62, r()));
    grass(c, h * mix(0.24, 0.46, r()), {
      ink: inks([2, 0, 3][i % 3]),
      many: 7,
      seed: seed + i,
      spread: 0.55,
    });
    c.restore();
  }
  // their feet sink into the dark
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = wash(c, 0, h * 0.4, 0, h * 0.72, 'rgba(24,28,48,0)', 'rgba(24,28,48,.96)');
  c.fillRect(0, h * 0.4, w, h * 0.6);
  c.globalCompositeOperation = 'source-over';
}

// a bank of mist: soft lumps. Painted tiny and shown large, so it has no edge at all
export function wisp(c, w, h, seed) {
  const r = random(seed);
  for (let i = 0; i < 26; i++) {
    const x = w * mix(0.2, 0.8, r()),
      y = h * mix(0.36, 0.64, r()),
      R = mix(0.1, 0.2, r()) * w * (1 - Math.abs(x / w - 0.5)),
      g = c.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,255,255,.2)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.save();
    c.translate(0, y);
    c.scale(1, max(0.2, (h / w) * 1.7));
    c.translate(0, -y);
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.fill();
    c.restore();
  }
}

// Hundreds of lights so far away that they are only a dust. Each piece of a slope is a sprite that flashes as one
export function specks(c, w, h, seed, many = 90) {
  const r = random(seed);
  for (let i = 0; i < many; i++) {
    const u = (r() + r() + r()) / 3,
      x = w * mix(0.03, 0.97, r() * 0.5 + u * 0.5),
      y = h * mix(0.08, 0.92, (r() + r()) / 2),
      k = mix(0.7, 1.7, r() ** 2);
    c.fillStyle = '#d9ff6a';
    c.globalAlpha = 0.32;
    c.beginPath();
    c.arc(x, y, k * 2.3, 0, TAU);
    c.fill();
    c.fillStyle = '#fdffd0';
    c.globalAlpha = mix(0.6, 1, r());
    c.beginPath();
    c.arc(x, y, k, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}

// The back of a hill right before us, dark enough to write on. Its upper edge is grass, and it goes on below
export function slope(c, w, h, seed) {
  const r = random(seed),
    top = (x) => h * 0.2 + 7 * sin(x * 0.021 + seed) + 3 * sin(x * 0.06);
  c.fillStyle = wash(c, 0, h * 0.1, 0, h, '#35503c', '#2b3c40', '#2a3346');
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) c.lineTo(x, top(x));
  c.lineTo(w, h);
  c.fill();
  for (let i = 0; i < 640; i++) {
    const x = r() * w,
      y = mix(top(x), h, r() ** 1.3),
      k = mix(7, 20, r()) * (0.6 + (y / h) * 0.7);
    c.strokeStyle = inks([2, 0, 3, 4][i % 4])[i % 3 ? 0 : 1];
    c.globalAlpha = 0.6;
    c.lineWidth = mix(1, 2.2, r());
    c.beginPath();
    c.moveTo(x, y + 3);
    c.quadraticCurveTo(x, y - k * 0.6, x + (r() - 0.5) * k, y - k);
    c.stroke();
  }
  // broad small leaves between the blades
  for (let i = 0; i < 150; i++) {
    const x = r() * w,
      y = mix(top(x) + 6, h - 8, r()),
      a = (r() - 0.5) * 2.4;
    c.globalAlpha = 0.7;
    c.fillStyle = inks([0, 3, 1, 4][i % 4])[i % 2];
    c.beginPath();
    c.ellipse(x, y, mix(3, 8, r()), mix(1.4, 3, r()), a, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // no lower edge: whatever is below shows through
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = wash(c, 0, h - 46, 0, h, 'rgba(0,0,0,0)', '#000');
  c.fillRect(0, h - 46, w, 46);
  for (const [a, b] of [
    [34, 0],
    [w - 34, w],
  ]) {
    c.fillStyle = wash(c, a, 0, b, 0, 'rgba(0,0,0,0)', '#000');
    c.fillRect(min(a, b), 0, 34, h);
  }
  c.globalCompositeOperation = 'source-over';
}

// a narrow bank between two fields, overgrown. One can run along the top
export function dyke(c, w, h, seed) {
  const r = random(seed),
    end = (x) => Math.min(1, Math.min(x, w - x) / (w * 0.16)) ** 0.6,
    top = (x) => h - end(x) * h * (0.5 + 0.04 * sin(x * 0.03 + seed));
  c.fillStyle = wash(c, 0, h * 0.4, 0, h, '#5c7a3e', '#3e4c3c', '#33283c');
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 5) c.lineTo(x, top(x));
  c.lineTo(w, h);
  c.fill();
  for (let i = 0; i < 620; i++) {
    const x = r() * w,
      y = mix(top(x), h, r() ** 1.8),
      k = mix(5, 17, r()) * end(x);
    c.strokeStyle = inks([2, 0, 3, 2][i % 4])[i % 3];
    c.globalAlpha = 0.85;
    c.lineWidth = mix(0.9, 2, r());
    c.beginPath();
    c.moveTo(x, y + 2);
    c.quadraticCurveTo(x, y - k * 0.6, x + (r() - 0.5) * k * 1.2, y - k);
    c.stroke();
  }
  c.globalAlpha = 1;
  ragged(c, w, h, 0.66, r);
}
