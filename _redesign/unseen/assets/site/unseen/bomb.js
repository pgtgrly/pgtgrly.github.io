/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb. The rings behind it crawl inwards for a while and stop. Then the bomb swells, except that it does not. Two letters are not there either.
import { Plate, letters, clamp, smooth, TAU, still, wake } from './bench.js';
import { apps } from '../apps.js';
import { tilesFor } from '../words.js';
import { draw as stamp } from '../marks.js';
import { write } from '../kit/strokes.js';
import { draw, FETCH } from '../kit/mascot-flat.js';
const BG = '#ff5a1f',
  DARK = '#111215',
  IVORY = '#f4f0e6';
const MARK = [
    'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
    'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
    'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
  ].map((p) => new Path2D(p)),
  CRACK = new Path2D('M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z'),
  SPARK = new Path2D(
    'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z',
  );
// Botch is printed. Fetch is not: stripes stop where he would be, and only his eyes are ink. Take the stripes away and he has gone.
const BOTCH = {
    shell: IVORY,
    light: IVORY,
    belly: BG,
    glow: IVORY,
    lamp: IVORY,
    dark: DARK,
    steel: DARK,
    sole: DARK,
    screen: DARK,
  },
  NOBODY = { ...Object.fromEntries(Object.keys(FETCH).map((k) => [k, BG])), glow: DARK };
function pair(x, [cx, cy, R], low, gone) {
  const h = R * (low ? 0.44 : 0.54),
    y = cy + R * (low ? 1.3 : -0.47),
    dx = R * (low ? 0.84 : 1.13);
  draw(x, 'robot', { x: cx - dx, y, height: h, pose: 'wave', time: 0.4, skin: BOTCH });
  const w = h * 1.12,
    gap = h * 0.052;
  x.save();
  x.beginPath();
  x.roundRect(cx + dx - w / 2, y - h, w, h * 1.03, h * 0.12);
  x.clip();
  x.globalAlpha = 1 - gone;
  x.fillStyle = DARK;
  for (let v = y - h; v < y + h * 0.03; v += gap) x.fillRect(cx + dx - w / 2, v, w, gap * 0.45);
  x.globalAlpha = 1;
  draw(x, 'fetch', { x: cx + dx, y: y - gap, height: h * 0.86, pose: 'sit', time: 0.4, skin: NOBODY });
  x.restore();
}
// The same die prints both marks. A surround of tiny dots makes one seem bigger.
function twins(x, app, [left, top, width, height], proof, skew) {
  const mid = top + height / 2;
  const size = Math.min(width * 0.152, height * 0.49);
  const a = left + 0.21 * width,
    b = left + 0.79 * width;
  x.save();
  for (const [cx, n, r, gap] of [
    [a, 11, 0.097, 0.65],
    [b, 6, 0.275, 0.84],
  ]) {
    x.fillStyle = IVORY;
    for (let i = 0; i < n; i++) {
      const angle = (i * TAU) / n + skew;
      const dist = size * (gap + 0.15 * Math.abs(skew));
      x.beginPath();
      x.arc(cx + Math.cos(angle) * dist, mid + Math.sin(angle) * dist, size * r, 0, TAU);
      x.fill();
    }
    x.fillStyle = DARK;
    stamp(x, app, cx, mid, size);
  }
  if (proof > 0) {
    x.strokeStyle = DARK;
    x.globalAlpha = proof;
    x.lineWidth = 1.7;
    x.beginPath();
    for (const u of [-0.5, 0.5]) {
      x.moveTo(a - size * 0.55, mid + u * size);
      x.lineTo(b + size * 0.55, mid + u * size);
    }
    x.stroke();
  }
  x.restore();
}
export const HOLD = 14; // seconds the rings move
export function bomb(section) {
  let at = -1,
    turn = 0,
    proof = 0,
    selected = apps.app,
    spelt = tilesFor(selected),
    progress = 1,
    way = 1,
    want = 0,
    B,
    tiles;
  const note = section.querySelector('[data-say]');
  const lever = section.querySelector('[data-light]');
  const featured = () => !!spelt.length;
  const label = () => {
    lever.textContent = featured() ? 'Light the fuse' : 'Spin the rings';
  };
  label();
  const plate = new Plate(section, {
    busy: () => progress < 1 || (at >= 0 && at < HOLD + 9) || proof !== want,
    lay(p) {
      const b = p.box('.spot');
      B = [b[0] + b[2] / 2, b[1] + b[3] / 2, Math.min(b[2], b[3]) / 2];
      tiles = selected ? p.box('.tiles') : [0, 0, 0, 0]; // no apps, no tiles
    },
    draw(x, p) {
      x.fillStyle = BG;
      x.fillRect(0, 0, p.w, p.h);
      const [cx, cy, R] = B;
      const skew = way * (1 - smooth(0, 1, progress));
      x.save();
      x.beginPath();
      x.arc(cx, cy, R, 0, TAU);
      x.fillStyle = IVORY;
      x.fill();
      x.clip(); // One spiral with broad arms to keep the contrast comfortable.
      x.fillStyle = DARK;
      const arms = selected?.motion === 'orbit' ? 5 : selected?.motion === 'pour' ? 3 : 4,
        N = 110,
        r0 = R * 0.05;
      for (let a = 0; a < arms; a++) {
        x.beginPath();
        for (const side of [0, 1])
          for (let i = 0; i <= N; i++) {
            const f = side ? 1 - i / N : i / N,
              r = r0 * Math.pow((R * 1.7) / r0, f),
              an =
                turn +
                (selected?.motion === 'attract' ? Math.cos(2 * Math.PI * f) * 0.22 : 0) +
                ((a + side * 0.5) / arms) * TAU +
                Math.log(r / r0) * 2.1;
            x[i || side ? 'lineTo' : 'moveTo'](cx + Math.cos(an) * r, cy + Math.sin(an) * r);
          }
        x.closePath();
        x.fill();
      }
      x.restore();
      const s = R * 0.021;
      x.save();
      x.translate(cx, cy);
      x.beginPath();
      x.arc(0, 0, R * 0.47, 0, TAU);
      x.fillStyle = BG;
      x.fill();
      x.rotate(0.36 * skew);
      if (!featured()) {
        x.fillStyle = DARK;
        if (selected) stamp(x, selected, 0, 0, R * 0.87);
        else {
          x.beginPath();
          x.arc(0, 0, R * 0.17, 0, TAU);
          x.fill();
        }
      } else {
        x.scale(s, s);
        x.translate(-31.6, -32.6);
        x.scale(1, 1);
        x.fillStyle = DARK;
        x.save();
        x.translate(31, 33);
        x.scale(0.7, 0.7);
        x.translate(-31, -33);
        for (const m of MARK) x.fill(m);
        x.fillStyle = BG;
        x.fill(CRACK);
        x.fillStyle = IVORY;
        x.fill(SPARK);
        x.restore();
        x.fillStyle = IVORY;
        stamp(x, selected, 28, 38.5, 16);
      }
      x.restore();
      if (proof > 0) {
        const e = R * 0.47,
          k = smooth(0, 1, proof);
        x.strokeStyle = DARK;
        x.lineWidth = 2;
        x.beginPath();
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = cx + dx * e,
            Y = cy + dy * e,
            L = R * 1.06 * k;
          x.moveTo(X - dy * L, Y - dx * L);
          x.lineTo(X + dy * L, Y + dx * L);
        }
        x.save();
        x.strokeStyle = IVORY;
        x.lineWidth = 6;
        x.stroke();
        x.restore();
        x.stroke();
      }
      pair(x, B, !p.slim, smooth(0, 1, proof));
      if (!featured()) {
        if (selected) twins(x, selected, tiles, proof, skew);
        return;
      }
      // The short word is printed. The letters that come later are only the corners of tiles that nobody drew.
      const n = Math.max(5, spelt.length),
        S = Math.min(tiles[2] / (n * 1.5 - 0.5), tiles[3]),
        g = S * 1.5,
        ox = tiles[0] + (p.slim ? (tiles[2] - g * n + S * 0.5) / 2 : 0),
        oy = tiles[1] + (tiles[3] - S) / 2;
      spelt.forEach(({ letter: c, i, late }) => {
        const X = ox + i * g,
          Y = oy,
          T = write([c], { height: 1 }),
          h = S * 0.52,
          w = S * 0.13;
        const pen = (fat, col) => {
          x.strokeStyle = col;
          letters(x, T, X + S / 2, Y + S / 2, h, h, fat);
        };
        if (!late) {
          x.fillStyle = IVORY;
          x.beginPath();
          x.rect(X, Y, S, S);
          x.fill();
          pen(w, DARK);
          return;
        }
        const r = S * 0.21;
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ]) {
          x.save();
          x.beginPath();
          x.arc(X + a * S, Y + b * S, r, 0, TAU);
          x.clip();
          x.fillStyle = IVORY;
          x.fillRect(X - S, Y - S, S * 3, S * 3);
          x.fillStyle = BG;
          x.fillRect(X, Y, S, S);
          x.restore();
        }
        // the letter: thin stripes that stop where it would be
        x.save();
        x.beginPath();
        const m = S * 0.2;
        x.rect(X + m, Y + m * 0.8, S - m * 2, S - m * 1.6);
        x.clip();
        x.fillStyle = DARK;
        const st = S * 0.058;
        for (let y = Y; y < Y + S; y += st) x.fillRect(X, y, S, st * 0.42);
        pen(w * 1.25, BG);
        x.restore();
      });
    },
  });
  const d0 = plate.draw.bind(plate);
  plate.move = (dt) => {
    progress = Math.min(1, progress + dt / 0.48);
    proof = clamp(proof + (Math.sign(want - proof) * dt) / 0.5);
    if (at < 0) return;
    const was = at;
    at += dt;
    if (at < HOLD) turn += dt * 1.15 * smooth(0, 0.8, at);
    if (was < HOLD && at >= HOLD) note.textContent = 'It stopped. Keep looking.';
    if (at >= HOLD + 9) {
      at = -1;
      note.textContent = 'It has been still for nine seconds.';
    } else if (at < HOLD) {
      const l = Math.ceil(HOLD - at);
      if (l !== plate.l) {
        plate.l = l;
        note.textContent = `Look at the centre and nothing else. ${l}`;
      }
    }
  };
  plate.draw = (dt) => {
    if (dt) plate.move(dt);
    d0();
  };
  return {
    plate,
    change(app, d, quiet) {
      selected = app;
      spelt = tilesFor(app);
      progress = still || quiet ? 1 : 0;
      way = d;
      at = -1;
      note.textContent = '';
      plate.l = -1;
      label();
      plate.fit();
      wake();
    },
    light() {
      if (still) {
        note.textContent = 'This one needs movement, and your device asks for none.';
        return;
      }
      at = 0;
      wake();
    },
    stop() {
      progress = 1;
      plate.draw();
      if (at >= 0) {
        at = -1;
        note.textContent = '';
      }
    },
    prove(on) {
      want = on ? 1 : 0;
      if (still) {
        proof = want;
        plate.draw();
      }
      wake();
    },
  };
}
