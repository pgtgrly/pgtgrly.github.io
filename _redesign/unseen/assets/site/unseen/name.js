/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name. No letter is drawn: there are only discs, and some have a piece missing. A disc turned the wrong way says nothing.
import { Plate, letters, clamp, smooth, rng, TAU, still, wake } from './bench.js';
import { write, nameLines } from '../kit/strokes.js';
export const PAPER = '#f6c62f',
  INK = '#191436';
export function name(section, { lines: given, spot = 'h1', paper = PAPER, ink = INK } = {}) {
  let discs = [],
    P,
    R,
    atlas,
    S,
    gone = 0,
    want = 0,
    t0 = still ? 9 : 0;
  function lay(p) {
    const b = p.box(spot),
      slim = p.slim,
      lines = given || nameLines({ narrow: slim }),
      fat = slim ? 0.32 : 0.3,
      gap = slim ? 0.47 : 0.5,
      lead = slim ? 1.52 : 1.42,
      T = write(lines, { height: 1, gap, lead }),
      n = lines.length,
      W = T.box.w + fat,
      H = 1 + (n - 1) * lead + fat;
    let sx = b[2] / W,
      sy = b[3] / H;
    sy = Math.min(sy, sx * (slim ? 1.75 : 1.22));
    sx = Math.min(sx, sy * 1.12);
    const wide = fat * (slim ? sx * 1.02 : (sx + sy) / 2),
      cx = b[0] + b[2] / 2,
      cy = b[1] + b[3] / 2;
    P = wide / (slim ? 1.45 : 1.42);
    const nx = Math.round(p.w / P) + 1;
    P = p.w / (nx - 1);
    R = P * 0.435;
    const ny = Math.ceil((b[1] + b[3] + P * 0.8) / P);
    // the letters exist only here, on a sheet that is never shown: it is what the bites are cut with
    const k = p.k,
      cut = document.createElement('canvas');
    cut.width = p.c.width;
    cut.height = Math.ceil(ny * P * k + P * k);
    const x = cut.getContext('2d');
    x.scale(k, k);
    letters(x, T, cx, cy, sx, sy, wide);
    const mask = x.getImageData(0, 0, cut.width, cut.height).data,
      at = (X, Y) => {
        X = Math.round(X * k);
        Y = Math.round(Y * k);
        return X < 0 || Y < 0 || X >= cut.width || Y >= cut.height ? 0 : mask[(Y * cut.width + X) * 4 + 3];
      },
      r = rng(41);
    discs = [];
    const cutd = [];
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const X = i * P,
          Y = (j + 0.5) * P;
        let hit = 0,
          all = 0;
        for (let a = -4; a <= 4; a++)
          for (let c = -4; c <= 4; c++)
            if (a * a + c * c <= 17) {
              all++;
              if (at(X + (a / 4.1) * R, Y + (c / 4.1) * R) > 127) hit++;
            }
        if (hit === all) continue;
        const d = {
          x: X,
          y: Y,
          turn: 0,
          from: (r() < 0.5 ? -1 : 1) * (1.2 + r() * 2.6),
          wait: r() * 0.5 + (X / p.w) * 0.7,
          n: -1,
        };
        discs.push(d);
        if (hit) {
          d.n = cutd.length;
          cutd.push(d);
        }
      }
    S = Math.ceil(R * 2 * k + 4);
    const per = Math.max(1, Math.floor(2048 / S));
    atlas = document.createElement('canvas');
    atlas.width = per * S;
    atlas.height = Math.max(1, Math.ceil(cutd.length / per)) * S;
    atlas.per = per;
    const a = atlas.getContext('2d');
    cutd.forEach((d, i) => {
      const ox = (i % per) * S + S / 2,
        oy = Math.floor(i / per) * S + S / 2;
      a.save();
      a.beginPath();
      a.arc(ox, oy, R * k, 0, TAU);
      a.fillStyle = ink;
      a.fill();
      a.beginPath();
      a.rect(ox - S / 2, oy - S / 2, S, S);
      a.clip();
      a.globalCompositeOperation = 'destination-out';
      a.drawImage(cut, ox - d.x * k, oy - d.y * k); // no soft rim left behind: where the letter is, there is nothing at all
      a.restore();
    });
    section.count = [discs.length, cutd.length];
  }
  function move(dt) {
    t0 += dt;
    gone = clamp(gone + (Math.sign(want - gone) * dt) / 1.5);
    for (const d of discs) d.turn = d.from * (1 - smooth(0, 1, (t0 - 0.35 - d.wait) / 0.9));
  }
  function draw(x, p) {
    x.fillStyle = paper;
    x.fillRect(0, 0, p.w, p.h);
    x.fillStyle = ink;
    const k = p.k;
    x.beginPath();
    for (const d of discs) {
      if (d.n >= 0) continue;
      const g = 1 - smooth(d.wait * 0.6, d.wait * 0.6 + 0.4, gone);
      if (g <= 0) continue;
      x.moveTo(d.x + R * g, d.y);
      x.arc(d.x, d.y, R * g, 0, TAU);
    }
    x.fill();
    for (const d of discs) {
      if (d.n < 0) continue;
      const g = 1 - smooth(d.wait * 0.6, d.wait * 0.6 + 0.4, gone);
      if (g <= 0) continue;
      const c = Math.cos(d.turn) * g,
        s = Math.sin(d.turn) * g;
      x.setTransform(c, s, -s, c, d.x * k, d.y * k);
      x.drawImage(atlas, (d.n % atlas.per) * S, Math.floor(d.n / atlas.per) * S, S, S, -S / 2, -S / 2, S, S);
    }
    x.setTransform(k, 0, 0, k, 0, 0);
  }
  const plate = new Plate(section, {
    lay,
    draw(x, p) {
      draw(x, p);
    },
    busy: () => t0 < 3 || gone !== want,
  });
  plate.move = move;
  const d0 = plate.draw.bind(plate);
  plate.draw = (dt) => {
    if (dt) move(dt);
    d0();
  };
  return {
    plate,
    prove(on) {
      want = on ? 1 : 0;
      if (still) {
        gone = want;
        plate.draw();
      }
      wake();
    },
  };
}
