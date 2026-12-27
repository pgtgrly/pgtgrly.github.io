/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A picture with no colour in it. Fifteen seconds of its opposite, and the eye paints it in.
import { Plate, clamp, mix, smooth, TAU, still, wake } from './bench.js';
export const STARE = 15;
const scene = (x, w, h) => {
  const Y = h * 0.6,
    u = Math.min(w, h * 1.4),
    shape = (c, f) => {
      x.fillStyle = c;
      x.beginPath();
      f();
      x.fill();
    }; // big flat shapes: an after-image cannot hold small ones
  const s = x.createLinearGradient(0, 0, 0, Y);
  s.addColorStop(0, '#1fb4d8');
  s.addColorStop(1, '#8fe0d0');
  x.fillStyle = s;
  x.fillRect(0, 0, w, Y);
  shape('#ff6a2b', () => x.arc(w * 0.66, Y - u * 0.06, u * 0.235, 0, TAU));
  shape('#8a5bd6', () => {
    x.moveTo(0, Y);
    x.lineTo(0, h * 0.4);
    x.bezierCurveTo(w * 0.1, h * 0.3, w * 0.16, h * 0.34, w * 0.24, h * 0.45);
    x.bezierCurveTo(w * 0.32, h * 0.5, w * 0.38, h * 0.56, w * 0.44, Y);
  });
  x.fillStyle = '#2257d6';
  x.fillRect(0, Y, w, h - Y);
  x.fillStyle = '#ffb02e';
  for (let i = 0; i < 5; i++) {
    const q = u * (0.21 - i * 0.034),
      y = Y + h * (0.018 + i * 0.046);
    x.beginPath();
    x.roundRect(w * 0.66 - q, y, q * 2, h * 0.022, h * 0.011);
    x.fill();
  }
  shape('#ffd23a', () => {
    x.moveTo(0, h);
    x.lineTo(0, h * 0.8);
    x.bezierCurveTo(w * 0.25, h * 0.76, w * 0.55, h * 0.86, w, h * 0.84);
    x.lineTo(w, h);
  });
  // the robot dog, sitting and watching the sun: a square head, a hanging ear, an aerial, a tail of bent wire
  const k = u * 0.37,
    X = w * 0.28,
    B = h * 0.85,
    DOG = '#e0246a',
    bar = (left, top, wide, high, round) => shape(DOG, () => x.roundRect(left, top, wide, high, round)),
    wire = (thick, ...points) => {
      x.lineWidth = thick;
      x.beginPath();
      for (const [px, py] of points) x.lineTo(px, py);
      x.stroke();
    };
  x.save();
  x.translate(X, B);
  x.scale(k, k);
  x.strokeStyle = DOG;
  x.lineCap = x.lineJoin = 'round';
  shape(DOG, () => {
    // from the neck down the back, round the haunch, under the belly, and the front leg
    x.moveTo(-0.08, -0.66);
    x.bezierCurveTo(-0.16, -0.46, -0.4, -0.4, -0.4, -0.16);
    x.bezierCurveTo(-0.4, -0.05, -0.35, 0, -0.26, 0);
    x.lineTo(0.02, 0);
    x.bezierCurveTo(0.07, -0.08, 0.02, -0.16, 0.03, -0.2);
    x.lineTo(0.11, -0.24);
    x.lineTo(0.11, 0);
    x.lineTo(0.32, 0);
    x.bezierCurveTo(0.32, -0.07, 0.27, -0.08, 0.24, -0.08);
    x.lineTo(0.26, -0.5);
    x.lineTo(0.2, -0.7);
    x.closePath();
  });
  bar(-0.13, -1.04, 0.42, 0.4, 0.1); // head
  bar(0.2, -0.86, 0.32, 0.2, 0.075); // muzzle
  bar(0.46, -0.9, 0.09, 0.09, 0.045); // nose
  x.save();
  x.translate(-0.08, -1);
  x.rotate(0.42);
  bar(-0.08, 0, 0.16, 0.42, 0.08); // ear
  x.restore();
  wire(0.045, [0.1, -1.02], [0.1, -1.18]);
  bar(0.035, -1.27, 0.13, 0.125, 0.03);
  wire(0.07, [-0.34, -0.06], [-0.52, -0.09], [-0.59, -0.36]);
  shape(DOG, () => x.arc(-0.59, -0.38, 0.07, 0, TAU));
  x.restore();
};
export function colour(section) {
  let at = -1,
    box,
    C,
    G;
  const note = section.querySelector('[data-say]');
  const plate = new Plate(section, {
    busy: () => at >= 0 && at < STARE + 12,
    lay(p) {
      box = p.box('.spot');
      const k = Math.min(1, 900 / box[2]) * 1,
        w = Math.max(2, Math.round(box[2] * k)),
        h = Math.max(2, Math.round(box[3] * k)),
        a = document.createElement('canvas');
      a.width = w;
      a.height = h;
      const x = a.getContext('2d', { willReadFrequently: true });
      scene(x, w, h);
      const d = x.getImageData(0, 0, w, h),
        o = x.createImageData(w, h); // the grey keeps only how light each part is; the other keeps only the opposite colour
      const D = d.data,
        O = o.data;
      for (let i = 0; i < D.length; i += 4) {
        const [r, g, b] = [D[i], D[i + 1], D[i + 2]],
          l = r * 0.3 + g * 0.59 + b * 0.11,
          v = 150 - (l - 150) * 0.35;
        O[i] = clamp(v - (r - l) * 1.25, 0, 255);
        O[i + 1] = clamp(v - (g - l) * 1.25, 0, 255);
        O[i + 2] = clamp(v - (b - l) * 1.25, 0, 255);
        O[i + 3] = 255;
        const q = Math.round(70 + l * 0.62);
        D[i] = D[i + 1] = D[i + 2] = q;
        D[i + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      G = a;
      C = document.createElement('canvas');
      C.width = w;
      C.height = h;
      C.getContext('2d').putImageData(o, 0, 0);
    },
    draw(x, p) {
      x.fillStyle = '#e9e6df';
      x.fillRect(0, 0, p.w, p.h);
      const [a, b, w, h] = box,
        on =
          at >= 0 && at < STARE
            ? Math.min(smooth(0, 0.5, at), 1)
            : at >= STARE
              ? 1 - smooth(STARE, STARE + 0.12, at)
              : 0;
      x.drawImage(G, a, b, w, h);
      if (on > 0) {
        x.globalAlpha = on;
        x.drawImage(C, a, b, w, h);
        x.globalAlpha = 1;
      }
      const cx = a + w * 0.47,
        cy = b + h * 0.5,
        r = Math.max(4.5, w * 0.017) * (at >= 0 && at < STARE ? mix(1, 0.28, at / STARE) : 0.3);
      x.fillStyle = '#fff';
      x.beginPath();
      x.arc(cx, cy, r + 3, 0, TAU);
      x.fill();
      x.fillStyle = '#111';
      x.beginPath();
      x.arc(cx, cy, r, 0, TAU);
      x.fill();
    },
  });
  let timer;
  const d0 = plate.draw.bind(plate);
  plate.move = (dt) => {
    if (at < 0) return;
    const was = at;
    at += dt;
    if (was < STARE && at >= STARE) note.textContent = 'Now it is grey. Is it?';
    if (at >= STARE + 12) {
      at = -1;
      note.textContent = 'There was never any colour in it.';
    }
  };
  plate.draw = (dt) => {
    if (dt) plate.move(dt);
    d0();
  };
  return {
    plate,
    stare() {
      clearTimeout(timer);
      at = 0;
      note.textContent = 'Keep looking at the dot until it has nearly gone.';
      if (still) {
        plate.draw();
        timer = setTimeout(() => {
          at = STARE + 0.5;
          note.textContent = 'Now it is grey. Is it?';
          plate.draw();
        }, STARE * 1000);
        at = 1;
        plate.draw();
        return;
      }
      wake();
    },
    stop() {
      if (at < 0) return;
      clearTimeout(timer);
      at = -1;
      note.textContent = '';
      plate.draw();
    },
  };
}
