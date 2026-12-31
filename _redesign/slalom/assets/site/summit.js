/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ridge that is a name: ten letters of old snow, as tall as houses, with the sun behind them. A crack runs under all of
// them, they sink by a hand, and then they come down.
import { letter, FACE } from './letters.js';
import { place } from './sculpt.js';
import { ease, clip, mix, sin, cos, min, max, random, TAU } from './paintbox.js';

const FAR = [330, 262], // metres to the letters, the row at the back first
  SPACE = 0.045, // between two letters, in heights
  RAYS = 512;

export function summit({ glass, land, solids, next, fine, first }) {
  const wide = {}, // of each letter, in heights
    dice = random(8);
  let rows = [],
    shelves = [],
    spots = [],
    mask = null,
    at = null;
  const asked = [];
  for (const char of new Set(first.join('')))
    asked.push(
      next
        .add(() => letter(char, { fine }), { at: 0 })
        .then((mesh) => {
          wide[char] = mesh.wide;
          solids.model('letter ' + char, mesh);
        }),
    );

  // light that comes past the letters, for every direction away from the sun
  function rays(W, H, sun) {
    const k = 200 / Math.max(W, H),
      w = Math.ceil(W * k),
      h = Math.ceil(H * k),
      c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.canvas.width = w;
    c.canvas.height = h;
    c.font = FACE;
    c.textAlign = 'center';
    for (const s of spots) {
      const m = c.measureText(s.char),
        up = m.actualBoundingBoxAscent || 130,
        across = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 80;
      c.setTransform((s.w * k) / across, 0, 0, (s.h * k) / up, (s.x + (((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2) * s.w) / across) * k, s.y * k); // prettier-ignore
      c.fillText(s.char, 0, 0);
    }
    const { data } = c.getImageData(0, 0, w, h),
      out = new Uint8Array(RAYS * 4),
      x0 = sun[0] * k,
      y0 = sun[1] * k;
    for (let i = 0; i < RAYS; i++) {
      const a = ((i + 0.5) / RAYS - 0.5) * TAU,
        dx = cos(a),
        dy = -sin(a);
      let open = 0,
        all = 0;
      for (let r = 2; r < h * 0.36; r += 1.5) {
        const x = Math.round(x0 + dx * r),
          y = Math.round(y0 + dy * r);
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const e = 1 / (1 + r * 0.05);
        all += e;
        open += e * (1 - data[(x + y * w) * 4 + 3] / 255);
      }
      const v = all ? (open / all) ** 2.2 : 1;
      out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 255 * v;
      out[i * 4 + 3] = 255;
    }
    mask = glass.picture(RAYS, 1, out, { round: true, reuse: mask ?? undefined });
    glass.bind('rays', mask);
  }

  const me = {
    ready: Promise.all(asked),
    get shelves() {
      return shelves;
    },
    get spots() {
      return spots;
    },
    // boxes: where the rows of the name are in the picture, in px. eye: the camera at the very start. sun: in px
    fit(boxes, eye, sun, { W, H, tall }) {
      if (first.some((row) => [...row].some((c) => !wide[c]))) return;
      spots = [];
      rows = boxes.map(({ text, x, y, w, h }, r) => {
        const d = FAR[boxes.length > 1 ? r : 1] * (tall ? 1 : 1.15),
          chars = [...text].map((c) => (c === ' ' ? 0.3 : wide[c])),
          long = chars.reduce((a, b) => a + b, 0) + SPACE * (chars.length - 1),
          high = min(h, w / long),
          big = eye.big(d),
          tallness = high / big,
          foot = eye.meets(x + w / 2, y + h, d);
        let px = x + (w - long * high) / 2;
        const list = [];
        [...text].forEach((char, i) => {
          const cw = chars[i] * high;
          if (char !== ' ') {
            const p = eye.meets(px + cw / 2, y + h, d);
            const one = { char, r, i, p, size: tallness, seed: dice() * 9, late: dice(), x: px + cw / 2, y: y + h, w: cw, h: high }; // prettier-ignore
            list.push(one);
            spots.push(one);
          }
          px += cw + SPACE * high;
        });
        return { z: -d, foot: foot[1], tall: tallness, half: (W / 2 / big) * 1.25, list, d };
      });
      // each row stands on its own shelf. The front one hides the foot of the one behind it
      shelves = rows.map((r, i) => ({
        z: r.z + r.tall * 0.17,
        y: r.foot + 0.4,
        wide: r.half * 2.3,
        foot: i === rows.length - 1 ? -1.5 : rows[i + 1].foot - 8,
        seed: i * 3 + 1.3,
        fall: tall ? 7 : 26,
        half: r.half,
        reach: i === rows.length - 1 ? 1 : 0.42,
      }));
      land.ridge(shelves);
      rays(W, H, sun);
      at = eye;
    },
    // crack: how far it has come, 0 to 1 and on. sunk: 0 to 1. gone: seconds since they broke
    draw({ crack, sunk, gone, t, calm }) {
      if (!at) return { cracks: [] };
      const loose = ease(crack * 1.4) * 0.5 + 0.5 * ease(sunk);
      for (const s of spots) {
        const r = rows[s.r],
          drop = 2.1 * sunk * (0.75 + 0.5 * s.late),
          shake = !calm && sunk > 0.02 && gone <= 0 ? 0.05 * sin(t * 31 + s.seed * 5) * (1 - 0.6 * ease(t)) : 0,
          tip = 0.03 * sunk * (s.late - 0.5);
        if (gone > 4.4) continue;
        solids.put('letter ' + s.char, place(s.p[0] + shake, s.p[1] - drop - 0.6, r.z, { size: s.size, roll: tip, nod: 0.012 * sunk }), { loose: max(0.001, loose), gone: max(0, gone - s.late * 0.35), seed: s.seed, metre: s.size, shade: false }); // prettier-ignore
      }
      const cracks = rows.map((r, i) => {
        const from = -r.half * 0.95,
          k = clip(crack * (rows.length > 1 ? 1.5 : 1) - i * 0.42);
        return [mix(from, r.half * 1.1, k), (0.28 + 1.5 * sunk) * (r.d / 262), 262 / r.d, crack > 0 ? 1 : 0];
      });
      return { cracks };
    },
    // where the crack is being drawn right now
    tips(crack) {
      return rows.map((r, i) => {
        const k = clip(crack * (rows.length > 1 ? 1.5 : 1) - i * 0.42);
        return { x: mix(-r.half * 0.95, r.half * 1.1, k), y: r.foot - 2.5, z: shelves[i].z + 2, on: k > 0 && k < 1 };
      });
    },
    face() {
      const s = shelves.at(-1);
      return s ? [s.z, s.y, (s.y - s.foot) / 40, s.foot] : [0, 0, 1, 0];
    },
    get rows() {
      return rows;
    },
  };
  return me;
}
