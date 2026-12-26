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
  const hand = { x: -1e4, y: -1e4, on: 0, down: null };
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
          dx: 0,
          dy: 0,
          turn: 0,
          spin: 0,
          from: (r() < 0.5 ? -1 : 1) * (1.2 + r() * 2.6),
          wait: r() * 0.5 + (X / p.w) * 0.7,
          n: -1,
          r: r(),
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
    hand.on = clamp(hand.on + (hand.live ? dt * 5 : -dt * 2));
    const reach = P * 2.6;
    for (const d of discs) {
      const k = smooth(0, 1, (t0 - 0.35 - d.wait) / 0.9),
        home = d.from * (1 - k);
      if (hand.on > 0 && !still && d.n >= 0) {
        const l = Math.hypot(d.x - hand.x, d.y - hand.y);
        if (l < reach) d.spin += (1 - l / reach) * dt * 30 * hand.on * (d.r < 0.5 ? -1 : 1);
      }
      d.spin *= Math.exp(-dt * 3);
      d.kick = (d.kick || 0) + d.spin * dt;
      d.kick *= Math.exp(-dt * (Math.abs(d.spin) > 0.4 ? 0.5 : 4.5));
      d.turn = home + d.kick;
      if (d !== hand.down) {
        const e = Math.exp(-dt * (d.free > 0 ? 0 : 5));
        d.free = (d.free || 0) - dt;
        d.dx *= e;
        d.dy *= e;
      }
    }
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
      x.moveTo(d.x + d.dx + R * g, d.y + d.dy);
      x.arc(d.x + d.dx, d.y + d.dy, R * g, 0, TAU);
    }
    x.fill();
    for (const d of discs) {
      if (d.n < 0) continue;
      const g = 1 - smooth(d.wait * 0.6, d.wait * 0.6 + 0.4, gone);
      if (g <= 0) continue;
      const c = Math.cos(d.turn) * g,
        s = Math.sin(d.turn) * g;
      x.setTransform(c, s, -s, c, (d.x + d.dx) * k, (d.y + d.dy) * k);
      x.drawImage(atlas, (d.n % atlas.per) * S, Math.floor(d.n / atlas.per) * S, S, S, -S / 2, -S / 2, S, S);
    }
    x.setTransform(k, 0, 0, k, 0, 0);
  }
  const plate = new Plate(section, {
    lay,
    draw(x, p) {
      draw(x, p);
    },
    busy: () =>
      t0 < 3 ||
      hand.on > 0 ||
      hand.down ||
      gone !== want ||
      discs.some((d) => Math.abs(d.kick) > 0.004 || Math.abs(d.dx) + Math.abs(d.dy) > 0.3),
  });
  plate.move = move;
  const d0 = plate.draw.bind(plate);
  plate.draw = (dt) => {
    if (dt) move(dt);
    d0();
  };
  const c = plate.c,
    place = (e) => {
      const b = c.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
  section.addEventListener('pointermove', (e) => {
    const [x, y] = place(e);
    if (hand.down) {
      hand.down.dx = x - hand.down.x;
      hand.down.dy = y - hand.down.y;
    } else if (e.pointerType === 'mouse') hand.live = true;
    hand.x = x;
    hand.y = y;
    wake();
  });
  section.addEventListener('pointerleave', () => {
    hand.live = false;
  });
  c.addEventListener('pointerdown', (e) => {
    const [x, y] = place(e),
      d = discs.reduce(
        (a, d) => {
          const l = Math.hypot(d.x + d.dx - x, d.y + d.dy - y);
          return l < a[1] ? [d, l] : a;
        },
        [null, R * 1.25],
      )[0];
    if (!d) return;
    discs.push(...discs.splice(discs.indexOf(d), 1));
    hand.down = d;
    hand.live = false;
    c.setPointerCapture(e.pointerId);
    hand.x = x;
    hand.y = y;
    wake();
  });
  const up = () => {
    if (hand.down) {
      hand.down.free = 6;
      hand.down = null;
    }
  };
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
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
