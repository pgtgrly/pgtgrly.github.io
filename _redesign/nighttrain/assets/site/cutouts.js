/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things that stand beside the line, drawn once as cut-outs: bare trees, firs, scrub, poles and lamps. Red is what the sky lights, green is what glows.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';

const SIZE = 512;
// where each one is on the sheet, and how wide it is for its height
export const TILES = {
  bare: { at: [0, 1], wide: 1 },
  bare2: { at: [1, 1], wide: 1 },
  fir: { at: [2, 1], wide: 1 },
  scrub: { at: [3, 1], wide: 1 },
  pole: { at: [0, 0], wide: 1 },
  lamp: { at: [1, 0], wide: 1 },
  gate: { at: [2, 0], wide: 1 },
  waiting: { at: [3, 0], wide: 1 },
};

function branch(x, r, px, py, angle, long, thick, depth) {
  if (depth === 0 || long < 3) return;
  const bend = (r() - 0.5) * 0.35;
  const [mx, my] = [px + Math.sin(angle + bend) * long * 0.5, py - Math.cos(angle + bend) * long * 0.5];
  const [ex, ey] = [px + Math.sin(angle) * long, py - Math.cos(angle) * long];
  x.lineWidth = thick;
  x.beginPath();
  x.moveTo(px, py);
  x.quadraticCurveTo(mx, my, ex, ey);
  x.stroke();
  const n = depth > 5 ? 2 : 2 + (r() < 0.6);
  for (let i = 0; i < n; i++) {
    const side = i === 0 ? (r() - 0.5) * 0.3 : (i % 2 ? 1 : -1) * (0.35 + 0.5 * r());
    branch(
      x,
      r,
      ex,
      ey,
      angle * 0.92 + side,
      long * (0.68 + 0.17 * r()),
      thick * (i === 0 ? 0.76 : 0.56),
      depth - 1,
    );
  }
  // twigs along the way
  if (depth < 6)
    branch(
      x,
      r,
      mx,
      my,
      angle + (r() < 0.5 ? 1 : -1) * (0.6 + 0.4 * r()),
      long * 0.55,
      thick * 0.4,
      Math.min(3, depth - 1),
    );
}
const DRAW = {
  bare: (x) => branch(x, rng(8), 256, 512, 0.03, 112, 15, 9),
  bare2: (x) => {
    const r = rng(31);
    branch(x, r, 250, 512, -0.12, 96, 11, 8);
    branch(x, r, 266, 512, 0.22, 88, 10, 8);
  },
  fir(x) {
    const r = rng(3);
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(256, 512);
    x.lineTo(256, 24);
    x.stroke();
    for (let y = 26; y < 484; y += 4) {
      const w = (y - 14) * 0.29 * (0.72 + 0.4 * r());
      for (const s of [-1, 1]) {
        x.lineWidth = 2.6 + 2.4 * r();
        x.beginPath();
        x.moveTo(256, y);
        x.quadraticCurveTo(256 + s * w * 0.55, y + 5, 256 + s * w, y + 12 + 16 * r());
        x.stroke();
      }
    }
  },
  scrub(x) {
    const r = rng(17);
    for (let i = 0; i < 34; i++) branch(x, r, 60 + 392 * r(), 512, (r() - 0.5) * 0.9, 60 + 60 * r(), 5, 5);
  },
  pole(x) {
    x.fillRect(250, 8, 13, 504);
    x.fillRect(186, 32, 140, 9);
    x.fillRect(196, 52, 120, 8);
    for (const px of [190, 214, 290, 316]) x.fillRect(px, 20, 6, 14);
    for (const px of [200, 304]) x.fillRect(px, 42, 6, 12);
  },
  lamp(x) {
    x.fillRect(252, 14, 8, 498);
    x.fillRect(236, 6, 40, 9);
    x.fillStyle = 'rgb(60,255,0)';
    x.fillRect(243, 15, 26, 18);
  },
  // a barrier, down, on its post
  gate(x) {
    x.fillRect(452, 210, 26, 302);
    x.fillRect(440, 196, 50, 40);
    for (let i = 0; i < 11; i++) {
      x.fillStyle = i % 2 ? 'rgb(70,0,0)' : 'rgb(255,0,0)';
      x.fillRect(452 - (i + 1) * 40, 236, 40, 17);
    }
  },
  // somebody with a hood and a bicycle, waiting
  waiting(x) {
    x.fillStyle = 'rgb(105,0,0)';
    x.beginPath();
    x.ellipse(200, 92, 34, 42, 0, 0, 7);
    x.fill();
    x.beginPath();
    x.moveTo(176, 116);
    x.bezierCurveTo(132, 150, 138, 260, 146, 330);
    x.lineTo(254, 330);
    x.bezierCurveTo(262, 240, 262, 150, 224, 116);
    x.fill();
    x.fillRect(160, 326, 32, 180);
    x.fillRect(210, 326, 32, 180);
    x.lineWidth = 26;
    x.strokeStyle = 'rgb(120,0,0)';
    x.beginPath();
    x.moveTo(228, 160);
    x.quadraticCurveTo(262, 230, 304, 244);
    x.stroke();
    x.strokeStyle = 'rgb(190,0,0)';
    x.lineWidth = 7;
    for (const cx of [262, 432]) {
      x.beginPath();
      x.arc(cx, 432, 74, 0, 7);
      x.stroke();
    }
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(262, 432);
    x.lineTo(306, 300);
    x.lineTo(400, 312);
    x.lineTo(346, 432);
    x.lineTo(262, 432);
    x.moveTo(432, 432);
    x.lineTo(392, 262);
    x.lineTo(424, 250);
    x.moveTo(306, 300);
    x.lineTo(300, 278);
    x.lineTo(322, 276);
    x.stroke();
  },
};

export function atlas() {
  const c = document.createElement('canvas');
  c.width = SIZE * 4;
  c.height = SIZE * 2;
  const x = c.getContext('2d');
  x.lineCap = 'round';
  for (const [name, { at }] of Object.entries(TILES)) {
    x.save();
    x.beginPath();
    x.rect(at[0] * SIZE, (1 - at[1]) * SIZE, SIZE, SIZE);
    x.clip();
    x.translate(at[0] * SIZE, (1 - at[1]) * SIZE);
    x.fillStyle = x.strokeStyle = 'rgb(200,0,0)';
    DRAW[name](x);
    x.restore();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  return t;
}
