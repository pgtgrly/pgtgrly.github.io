/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second side: a chamber of the lock with two steel jaws in front. Behind them runs whatever app is shown, made of what a lock
// is made of. Botch stands on top and oils the jaws.
import { rgb, mat } from './metal.js';
import { botch } from './folk.js';
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { WALL } from './toys/grains.js';
import { apps } from './apps.js';
import { spelling } from './words.js';
import { level } from './stage/levels.js';
import { clip, ease, sin, cos, min, max, abs, random, TAU } from './art.js';
import { INK } from './lock.js';
import { SUNRAY, BRUSHED, CAST } from './finish.js';

const ROOM = [304, 214], // the chamber
  AT = [0, 74], // its middle
  SHUT = 0.16, // seconds until the jaws meet
  OPEN = 0.42; // and until they are apart again
const FACE = "900 34px 'Piazzolla', Georgia, serif";
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

const JEWELS = ['#e8174c', '#2f7bff', '#17b58a', '#ffb02e', '#a94bf0'];
export function makeChamber(book, fine) {
  const o = { letters: new Map(), signs: new Map() };
  // the jaws bite into each other with square teeth
  const jaw = (k) => (t) => {
    const w = ROOM[0] / 2,
      h = ROOM[1] / 2 + 4,
      n = 6,
      s = (2 * h) / n;
    let d = `M${-k * (w / 2 + 14)} ${-h}`;
    for (let i = 0; i < n; i++) {
      const x = k * (w / 2 - 14 + ((i + (k > 0 ? 1 : 0)) % 2) * 24);
      d += `L${x} ${-h + i * s}L${x} ${-h + (i + 1) * s}`;
    }
    d += `L${-k * (w / 2 + 14)} ${h}Z`;
    t.fill(d, '#93a8bf', 0.62, 0.86);
    t.line(d, 4, '#e8f2fb', 0.8, 0.98);
    for (let y = -h + 10; y < h; y += 13)
      t.line(`M${-k * (w / 2 + 10)} ${y}H${k * (w / 2 - 26)}`, 2.4, '#66798f', 0.42, 0.7);
    t.fill(`M${-k * 30} ${-h}h30V${h}h-30Z`, '#e4ab52', 0.92, 0.95);
    for (let i = -2; i <= 2; i++)
      t.disc(-k * 30 + 15, i * 42, 7, '#6c3a22', t.dome(-k * 30 + 15, i * 42, 7, 1, 0.5, 0.95));
  };
  o.left = book.make(ROOM[0] / 2 + 34, ROOM[1] + 10, jaw(1), { fine, reach: 2.4, steep: 1.8, hollow: 4 });
  o.right = book.make(ROOM[0] / 2 + 34, ROOM[1] + 10, jaw(-1), { fine, reach: 2.4, steep: 1.8, hollow: 4 });
  o.can = book.make(
    46,
    44,
    (t) => {
      t.line('M4 -4L-20 -17', 3, '#f3cf92', 0.8, 0.95);
      t.fill('M-6 -6H16L20 18H-10Z', '#cf7c3a', t.rod(-10, 0, 20, 0, 0.1, 1, 0.94));
      t.fill('M-2 -12H12V-5H-2Z', '#f0b060', t.rod(-2, 0, 12, 0, 0.1, 1, 0.94));
      t.line('M17 -2C26 -2 25 12 19 13', 2.6, '#e39a4c', 0.7, 0.95);
      t.line('M-10 15H20M-7.6 2H17.8', 1.6, '#ffd79a', 0.98, 0.95);
    },
    { fine, reach: 1.8, steep: 1.7 },
  );
  o.drop = book.make(
    10,
    14,
    (t) =>
      t.fill('M0 -6C3 -1 4 1 4 3A4 4 0 1 1 -4 3C-4 1 -3 -1 0 -6Z', '#ffc04a', t.dome(0, 2, 5, 1, 0.4, -1)),
    {
      fine: fine * 1.3,
      reach: 1.4,
    },
  );
  // clockwork men, in two steps, with a key in the back
  o.man = [0, 1].map((k) =>
    book.make(
      26,
      32,
      (t) => {
        const s = k ? 1 : -1;
        t.line(`M-3 6L${-4 - s * 2} ${k ? 14 : 12}M3 6L${4 - s * 2} ${k ? 12 : 14}`, 4, '#26406e', 0.4, 0.8);
        t.line(`M-6 -2L${-10} ${2 + s * 4}M6 -2L10 ${2 - s * 4}`, 3.4, '#ffcf80', 0.5, 0.9);
        t.fill('M-6 -5H6L7 8H-7Z', '#c21f3e', t.rod(-7, 0, 7, 0, 0.2, 0.9, -0.9));
        t.line('M-6 -4L6 6M6 -4L-6 6', 1.5, '#ffe6ac', 1, 0.9);
        t.disc(0, -9, 5, '#ffdcae', t.dome(0, -9, 5, 1, 0.4, -0.7));
        t.fill('M-5 -10C-5 -17 5 -17 5 -10Z', '#24407a', 0.95, 0.9);
        t.disc(-1.8, -8, 0.8, '#20101a');
        t.disc(1.8, -8, 0.8, '#20101a');
      },
      { fine: fine * 1.2, reach: 1.5, steep: 1.6, hollow: 3 },
    ),
  );
  o.coin = book.make(
    18,
    18,
    (t) => {
      t.disc(0, 0, 8, '#ffc95c', 0.8, 0.96);
      t.disc(0, 0, 5.8, '#d9902e', 0.5, 0.9);
      t.fill('M-1.4 1A2.8 2.8 0 1 1 1.4 1L2.4 4.6H-2.4Z', '#fff0b8', 0.95, 0.96);
    },
    { fine: fine * 1.2, reach: 1.4 },
  );
  // a gate is an arch with a round eye, as a keyhole has, and its number on a glazed plate
  const gate = (ink) => (t) => {
    t.fill('M-48 40V-14C-48 -34 -30 -40 0 -40C30 -40 48 -34 48 -14V40H36V-6H-36V40Z', '#eab058', 0.6, 0.94);
    t.line('M-42 39V-14C-42 -30 -26 -35 0 -35C26 -35 42 -30 42 -14V39', 1.8, '#fff0c0', 0.95, 0.97);
    t.fill('M-34 -30H34C38 -30 38 -4 34 -4H-34C-38 -4 -38 -30 -34 -30Z', ink, 0.86, -1);
  };
  o.good = book.make(100, 84, gate('#0d6b62'), { fine, reach: 2.4, steep: 1.8, hollow: 4 });
  o.bad = book.make(100, 84, gate('#8c1537'), { fine, reach: 2.4, steep: 1.8, hollow: 4 });
  o.magnet = book.make(
    60,
    64,
    (t) => {
      const p = 'M-24 26V-4A24 24 0 0 1 24 -4V26H10V-4A10 10 0 0 0 -10 -4V26Z';
      t.fill(p, '#d61f45', 0.7, -1);
      t.line(p, 1.8, '#ffd08a', 0.95, 0.95);
      t.fill('M-24 14H-10V27H-24ZM10 14H24V27H10Z', '#e4eef6', 0.95, 0.98);
    },
    { fine, reach: 4, steep: 1.7 },
  );
  // round things for the ring
  o.ball = book.make(24, 24, (t) => t.disc(0, 0, 11, '#e6eef8', t.dome(0, 0, 11.4, 1, 0, 1)), {
    fine: fine * 1.2,
    reach: 1.4,
    steep: 2.4,
  });
  o.bolt = book.make(
    34,
    94,
    (t) => {
      // part of a ring, seen from its middle to the right
      const p = new Path2D();
      p.arc(-98, 0, 108, -0.4, 0.4);
      p.arc(-98, 0, 96, 0.4, -0.4, true);
      p.closePath();
      t.fill(p, '#dbe7f2', 0.6, 0.97);
      const q = new Path2D();
      q.arc(-98, 0, 102, -0.34, 0.34);
      t.line(q, 5, '#8fc1ff', 0.98, 0.98);
      t.line(q, 1.4, '#2a63a4', 0.6, 0.8);
    },
    { fine, reach: 2.4, steep: 1.8 },
  );
  o.gems = JEWELS.map((ink, k) =>
    [0, 1].map((broken) =>
      book.make(
        30,
        30,
        (t) => {
          // a cut stone: a table in the middle and facets round it, each at its own slant
          const n = 8;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + k,
              A = ((i + 1) / n) * TAU + k,
              p = `M${cos(a) * 13} ${sin(a) * 13}L${cos(A) * 13} ${sin(A) * 13}L${cos(A) * 6.5} ${sin(A) * 6.5}L${cos(a) * 6.5} ${sin(a) * 6.5}Z`;
            const m = (a + A) / 2;
            t.fill(p, ink, t.slope(cos(m) * 6.5, sin(m) * 6.5, cos(m) * 13, sin(m) * 13, 0.95, 0.2, -1));
            t.ink.globalAlpha = 0.18 + 0.3 * ((i * 5) % 3) * 0.5;
            t.fill(p, i % 2 ? '#ffffff' : '#12051a');
            t.ink.globalAlpha = 1;
          }
          t.disc(0, 0, 6.6, ink, 0.95, -1);
          t.ink.globalAlpha = 0.35;
          t.fill('M-5 -3L2 -6L5 1L-1 4Z', '#ffffff');
          t.ink.globalAlpha = 1;
          if (broken) t.line('M-11 -4L-3 -1L-5 5L3 3L6 11M-3 -1L4 -8', 1.4, '#fff4e0', 0.1, 0.9);
        },
        { fine: fine * 1.2, reach: 1.6, steep: 1.7 },
      ),
    ),
  );
  o.shard = JEWELS.map((ink) =>
    book.make(14, 14, (t) => t.fill('M-5 4L0 -6L6 2Z', ink, t.slope(-5, 4, 5, -4, 0.2, 1, -1)), {
      fine: fine * 1.2,
      reach: 1.4,
    }),
  );
  o.shackle = book.make(
    110,
    72,
    (t) => {
      const p = 'M-42 34V-2A42 31 0 0 1 42 -2V34';
      t.line(p, 15, '#5b6d82', 0.4, 0.9);
      t.line(p, 11, '#bccbdb', 0.7, 0.95);
      t.line(p, 5, '#eef5fc', 0.98, 0.98);
    },
    { fine, reach: 2.4, steep: 1.9 },
  );
  o.book = book;
  o.fine = fine;
  return o;
}

// a brass block with a letter on it, and a word for a gate: made when they are asked for
function tile(o, letter) {
  if (!o.letters.has(letter))
    o.letters.set(
      letter,
      o.book.make(
        44,
        46,
        (t) => {
          t.fill(
            'M-17 -21H17Q21 -21 21 -17V17Q21 21 17 21H-17Q-21 21 -21 17V-17Q-21 -21 -17 -21Z',
            '#e2a24a',
            0.55,
            0.92,
          );
          t.fill(
            'M-15 -18H15Q18 -18 18 -15V15Q18 18 15 18H-15Q-18 18 -18 15V-15Q-18 -18 -15 -18Z',
            '#2a1226',
            0.3,
            -0.9,
          );
          for (const c of [t.ink, t.up]) {
            c.font = FACE;
            c.textAlign = 'center';
          }
          t.ink.fillStyle = '#ffd481';
          t.ink.fillText(letter, 0, 11.5);
          t.up.fillStyle = 'rgb(245 255 0)';
          t.up.fillText(letter, 0, 11.5);
        },
        { fine: o.fine * 1.1, reach: 2, steep: 1.8, hollow: 4 },
      ),
    );
  return o.letters.get(letter);
}
function sign(o, text) {
  if (!o.signs.has(text))
    o.signs.set(
      text,
      o.book.make(
        70,
        30,
        (t) => {
          for (const c of [t.ink, t.up]) {
            c.font = "900 27px 'Piazzolla', Georgia, serif";
            c.textAlign = 'center';
          }
          t.ink.fillStyle = '#fff3cf';
          t.ink.fillText(text, 0, 9);
          t.up.fillStyle = 'rgb(255 250 0)';
          t.up.fillText(text, 0, 9);
        },
        { fine: o.fine, reach: 1.6 },
      ),
    );
  return o.signs.get(text);
}

// The filings lie in a picture of their own: four dots for each grain, and each grain leans its own way, so that they glitter
const SORTS = [
  [255, 196, 92],
  [104, 116, 142],
  [240, 132, 86],
  [190, 208, 226],
];
function heap(gl) {
  const K = 4;
  let w = 0,
    h = 0,
    inks,
    lifts,
    ink,
    lift,
    last = null;
  const layer = (t) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  };
  const start = (cols, rows) => {
    for (const t of [inks, lifts]) if (t) gl.deleteTexture(t);
    w = cols * K;
    h = rows * K;
    [inks, lifts] = [0, 1].map(() => {
      const t = gl.createTexture();
      layer(t);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, w, h, 1);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });
    ink = new Uint8Array(w * h * 4);
    lift = new Uint8Array(w * h * 4);
  };
  return {
    sheet(toy, wide, high) {
      const { cols, rows, field } = toy;
      if (w !== cols * K || h !== rows * K) start(cols, rows);
      if (last !== toy.poured + toy.moving * 0.5 + toy.turns || toy.moving) {
        last = toy.poured + toy.moving * 0.5 + toy.turns;
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++) {
            const c = field[y * cols + x],
              on = c && c !== WALL,
              // a grain keeps its look while it lies: the look belongs to the place and its colour
              r = Math.imul(x * 73856093 + c * 19, y * 19349663 + 7) >>> 8,
              s = SORTS[(max(1, c) - 1) % SORTS.length],
              light = 0.62 + (r % 97) / 160,
              nx = ((r >> 7) % 61) - 30,
              ny = ((r >> 13) % 61) - 30;
            for (let j = 0; j < K; j++)
              for (let i = 0; i < K; i++) {
                const q = ((y * K + j) * w + x * K + i) * 4;
                const corner = (i === 0 || i === K - 1) && (j === 0 || j === K - 1);
                const a = on ? 255 : 0,
                  l = light * (corner ? 0.5 : 1);
                ink[q] = min(255, s[0] * l) * (a / 255);
                ink[q + 1] = min(255, s[1] * l) * (a / 255);
                ink[q + 2] = min(255, s[2] * l) * (a / 255);
                ink[q + 3] = a;
                lift[q] = 128 + nx * 1.9 + (i - 1.5) * 26;
                lift[q + 1] = 128 + ny * 1.9 + (j - 1.5) * 26;
                lift[q + 2] = 232;
                lift[q + 3] = corner ? 150 : 255;
              }
          }
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        for (const [t, d] of [
          [inks, ink],
          [lifts, lift],
        ]) {
          layer(t);
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, d);
        }
      }
      return { book: { inks, lifts }, page: 0, w: wide, h: high, part: [0, 0, 1, 1] };
    },
  };
}

export function chamber(_, gl) {
  const sand = heap(gl),
    dice = random(41);
  let toy = null,
    shown = null,
    seed = 3;
  const st = { door: 0, going: null, next: null, blink: 0, drop: -1, oil: 0, bump: 0, latch: 0, spring: 0 };
  const load = (app) => {
    const { before, after } = spelling(app);
    toy = toyFor(app, {
      pair: after ? [before, after] : undefined,
      room: ROOM,
      level: level.now === 'full' ? 'full' : 'light',
      seed: seed++,
      after: toy,
      gates: ['+10', 'x3'],
      start: 3,
    });
    shown = app;
    st.latch = 0;
  };
  const it = {
    app(app) {
      if (app === shown) return;
      if (!shown) return load(app);
      st.next = app;
      st.going = 0;
    },
    start() {
      if (!shown && apps.app) load(apps.app);
      st.door = 0;
    },
    done() {
      if (!shown && apps.app) load(apps.app);
      toy?.settle();
      st.going = null;
      if (st.next) {
        load(st.next);
        toy.settle();
      }
      st.next = null;
      st.door = 0;
    },
    tap(x, y) {
      const X = (x - AT[0]) / ROOM[0] + 0.5,
        Y = (y - AT[1]) / ROOM[1] + 0.5;
      const into = X > 0 && X < 1 && Y > 0 && Y < 1;
      toy?.tap(into ? X : 0.5, into ? Y : 0.35);
      return into;
    },
    step(dt, said, s) {
      if (!toy) return;
      if (st.going !== null) {
        st.going += dt;
        if (st.next && st.going >= SHUT) {
          load(st.next);
          st.next = null;
          st.bump = 1;
          noise('clunk');
        }
        const t = st.going;
        st.door = t < SHUT ? (t / SHUT) ** 2 : 1 - ease((t - SHUT - 0.08) / (OPEN - SHUT));
        if (t > SHUT + OPEN) st.going = null;
      } else st.door = 0;
      const f = s?.frames[2];
      toy.go(
        f ? clip(0.2 + (s.u - 1.6) * 0.6 + (s.inside / max(1, f.end - f.top || 1)) * 0.3) : 0.3,
        s?.speed ?? 0,
      );
      if (st.door < 0.9) toy.step(dt);
      for (const e of toy.events) {
        if (e.what === 'pop' || e.what === 'shatter' || e.what === 'pull')
          st.bump = max(st.bump, min(1, e.power * 0.4));
        if (e.what === 'pop') st.spring = 1;
        if (!s?.held) {
          if (e.what === 'land') noise('tick');
          if (e.what === 'pop') noise(e.power > 2 ? 'spring' : 'clunk');
          if (e.what === 'gate') noise('ratchet');
          if (e.what === 'shatter') noise('star');
        }
      }
      const stands = toy.name === 'fall' && toy.word.length === toy.short && !toy.gone;
      st.latch += ((stands ? 1 : 0) - st.latch) * min(1, dt * 14);
      st.spring *= Math.exp(-dt * 3);
      st.bump *= Math.exp(-dt * 6);
      // a drop of oil every few seconds
      st.oil += dt;
      if (st.oil > 3.2) st.oil = 0;
      st.drop = st.oil > 1 ? (st.oil - 1) / 0.42 : -1;
      st.blink = max(0, st.blink - dt * 6);
      if (dice() < dt * 0.28) st.blink = 1;
    },
    draw(b, o, p, folk, { calm, t }) {
      const [w, h] = ROOM,
        [x, y] = AT;
      // wheels that show behind the plate, up on the right
      b.plate(96, -92, 150, 92, { round: 46, bevel: 5, ink: INK.brass, gloss: 0.95, shade: 5 });
      b.plate(96, -92, 134, 76, { round: 38, bevel: 6, ink: INK.hollow, gloss: -0.5 });
      const spin = calm ? 0.3 : t * 0.3;
      b.sheet(p.pinion, 66, -92, { turn: spin, size: 0.78, shade: { far: 5, soft: 2 } });
      b.sheet(p.pinion, 122, -98, {
        turn: -spin + 0.1,
        size: 0.62,
        tint: [1, 0.75, 0.5],
        shade: { far: 5, soft: 2 },
      });
      b.sheet(p.ruby, 66, -92, { size: 0.5 });
      b.sheet(p.ruby, 122, -98, { size: 0.4 });
      // the room
      b.plate(x, y, w + 34, h + 34, {
        round: 22,
        bevel: 8,
        ink: INK.brass,
        grain: BRUSHED,
        deep: 0.3,
        gloss: 0.95,
        shade: 9,
      });
      b.plate(x, y, w + 14, h + 14, { round: 14, bevel: 9, ink: INK.hollow, gloss: -0.6 });
      b.plate(x, y, w, h, {
        round: 8,
        bevel: 0,
        grain: toy?.name === 'rim' ? SUNRAY : CAST,
        deep: 0.5,
        ink: rgb('#3b2036'),
        gloss: 0.4,
      });
      b.within(mat.move(x, y, 0), () => toy && TOYS[toy.name]?.(b, o, toy, { t, calm, st, sand }));
      b.fog(x, y - h / 2 + 8, w + 6, 40, { soft: 22, round: 10, alpha: 0.7 });
      // the jaws
      if (st.door > 0.002)
        for (const k of [-1, 1]) {
          const s = k < 0 ? o.left : o.right,
            run = (1 - st.door) * (w / 2 + 16),
            hide = clip((run - 8) / s.w);
          b.sheet(s, x + k * (w / 4 + run), y, {
            cut: k < 0 ? [hide, 1] : [0, 1 - hide],
            shade: { far: 5, soft: 2 },
          });
        }
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        b.sheet(p.screw, x + sx * (w / 2 + 6), y + sy * (h / 2 + 6), {
          size: 0.56,
          turn: sx + sy * 2,
          shade: { far: 2, soft: 1 },
        });
      // Botch has the can, and the jaws have the oil
      const tip = st.oil < 1 ? ease(st.oil / 0.6) : 1 - ease((st.oil - 1.3) / 0.6),
        bx = -96,
        foot = y - h / 2 - 17;
      const can = [bx + 40, foot - 62 - tip * 8];
      if (st.drop >= 0 && st.drop < 1)
        b.sheet(o.drop, can[0] + 31, can[1] + 6 + st.drop ** 2 * (foot - can[1] - 4), { size: 1 });
      if (st.drop >= 1 && st.drop < 2)
        b.sheet(o.drop, can[0] + 31, foot + 1, {
          wide: 1 + (st.drop - 1) * 2,
          high: 0.3,
          alpha: 2 - st.drop,
        });
      botch(b, folk.botch, bx, foot + 2 - st.bump * 5, 0.94, {
        lean: 0.03 + tip * 0.07,
        tilt: 0.04 + tip * 0.08,
        left: [-24, -30 - st.bump * 16],
        right: [(can[0] - bx) / 0.94 - 2, -62 - tip * 8],
        look: st.door > 0.1 ? [0.4, 1] : [0.8, 0.5],
        shut: st.blink,
        glad: st.spring > 0.3,
        wag: st.bump * 0.4,
      });
      b.sheet(o.can, can[0] + 12, can[1], { wide: -1, turn: tip * 0.62, shade: { far: 3, soft: 1.4 } });
    },
  };
  return it;
}

/* ---- how each toy is dressed. 0, 0 is the middle of the room ---- */
const at = (x, y) => [(x - 0.5) * ROOM[0], (y - 0.5) * ROOM[1]];
const eight = (list, f) => {
  for (let i = 0; i < list.length; i += 8)
    f(...at(list[i], list[i + 1]), list[i + 2], list[i + 3] * ROOM[1], list[i + 4], list[i + 5], i / 8);
};
const TOYS = {
  fall(b, o, toy, { st }) {
    // a shelf for the word, and the shackle of a padlock above it
    b.plate(0, ROOM[1] / 2 - 3, ROOM[0], 10, { bevel: [0, 4], ink: INK.brass, gloss: 0.9 });
    const [a, , size] = toy.place(0),
      [z] = toy.place(toy.short - 1),
      s = size * ROOM[1],
      mid = ((a + z) / 2 / toy.wide - 0.5) * ROOM[0],
      wide = ((z - a) / toy.wide) * ROOM[0];
    const foot = ROOM[1] / 2 - 8 - s + 6,
      up = (1 - st.latch) * 26 + st.spring * 40;
    b.sheet(o.shackle, mid, foot - 30 - up, {
      wide: (wide + 14) / 84,
      high: 1,
      turn: st.spring * 0.24,
      shade: { far: 5, soft: 2 },
    });
    eight(toy.bodies, (x, y, turn, big, kind, life, k) => {
      if (kind === HAND) {
        b.glow(x, y + big * 0.3, big * 1.7, big * 1.7, { ink: [1, 0.7, 0.3], alpha: 0.35 * life });
        return;
      }
      if (kind === GUEST) return;
      const it = tile(o, toy.letters[kind] || '');
      b.sheet(it, x, y - 8, { size: big / 43, turn, shade: { far: 5, soft: 1.8 } });
      if (life > 0.02) b.glow(x, y - 8, big * 2.4, big * 2.4, { ink: [1, 0.62, 0.22], alpha: life * 0.55 });
      void k;
    });
    if (st.spring > 0.03) b.glow(0, 40, 380, 300, { ink: [1, 0.76, 0.42], alpha: st.spring * 0.8 });
  },
  crowd(b, o, toy, { t, calm }) {
    // the road is a rack: bars that lie across it and come nearer
    const n = 15,
      run = calm ? 0 : (toy.age * 0.2 * 6 * 0.5) % 1;
    for (let i = n; i >= 0; i--) {
      const far = (i - run) / n;
      if (far < 0 || far > 1) continue;
      const [lx, y0, k0] = toy.at(-1, far),
        [rx] = toy.at(1, far),
        [, y1] = toy.at(0, max(0, far - 0.62 / n));
      const [X, Y] = at((lx + rx) / 2, (y0 + y1) / 2);
      b.plate(X, Y, (rx - lx) * ROOM[0] * 1.02, max(1, (y1 - y0) * ROOM[1]), {
        bevel: [2 * k0, 3 * k0],
        ink: i % 2 ? INK.bronze : INK.brass,
        gloss: 0.7,
        alpha: clip(k0 * 4),
      });
    }
    b.glow(0, -ROOM[1] * 0.43, 260, 90, { ink: [1, 0.62, 0.3], alpha: 0.4 });
    eight(toy.bodies, (x, y, turn, big, kind, life, i) => {
      if (kind === RUNNER) {
        const who = toy.who[i],
          pose = Math.floor((calm ? 0 : t * 7) + who * 0.7) & 1;
        b.sheet(o.man[pose], x, y, {
          size: (big / 30) * 1.25,
          turn,
          tint: who % 3 ? undefined : [0.75, 1, 1.15],
        });
      } else if (kind === COIN) b.sheet(o.coin, x, y, { size: big / 16, wide: max(0.15, abs(cos(turn))) });
      else {
        const g = toy.gates.find((q) => q.who === toy.who[i]);
        if (!g) return;
        const w = g.wide * ROOM[0];
        b.sheet(g.good ? o.good : o.bad, x, y - big * 0.2, {
          size: w / 98,
          high: ((big * 1.7) / 82 / w) * 98,
          shade: { far: 3, soft: 1.2 },
        });
        b.sheet(sign(o, g.text), x, y - big * 0.2 - big * 0.36, { size: min(w / 74, big / 42), glow: 0.35 });
        if (life > 0.03) b.glow(x, y, w * 1.6, big * 3, { ink: [0.4, 1, 0.8], alpha: life * 0.8 });
      }
    });
    if (toy.force?.what === 'magnet') {
      const [x, y] = at(toy.force.x, toy.force.y);
      b.glow(x, y, 230, 200, { ink: [0.5, 0.7, 1], alpha: 0.35 });
      b.sheet(o.magnet, x, max(-ROOM[1] / 2 + 36, y - 66), { size: 0.95, shade: { far: 6, soft: 2 } });
    }
  },
  rim(b, o, toy) {
    const { ring } = toy,
      R = ring.r * ROOM[1];
    b.plate(0, 0, R * 2 + 26, R * 2 + 26, { round: R + 13, bevel: 6, ink: INK.brass, gloss: 0.96, shade: 6 });
    b.plate(0, 0, R * 2 + 10, R * 2 + 10, { round: R + 5, bevel: 5, ink: INK.hollow, gloss: -0.7 });
    b.plate(0, 0, R * 2, R * 2, { round: R, bevel: 0, grain: SUNRAY, ink: rgb('#223a66'), gloss: 0.5 });
    if (toy.flash > 0.02) b.glow(0, 0, R * 3, R * 3, { ink: [1, 0.86, 0.6], alpha: toy.flash * 0.5 });
    eight(toy.bodies, (x, y, turn, big, kind, life, i) => {
      if (kind === TRAIL) b.glow(x, y, big * 2.2, big * 2.2, { ink: [0.5, 0.78, 1], alpha: life * 0.8 });
      else if (kind === BALL) {
        b.glow(x, y, big * 5, big * 5, { ink: [0.5, 0.75, 1], alpha: 0.5 });
        b.sheet(o.ball, x, y, { size: (big / 22) * 1.35, shade: { far: 4, soft: 1.2 } });
      } else if (kind === PADDLE)
        b.sheet(o.bolt, x + cos(turn) * 3, y + sin(turn) * 3, {
          turn,
          size: big / 80,
          shade: { far: 4, soft: 1.4 },
        });
      else if (kind === CRYSTAL)
        b.sheet(o.gems[toy.who[i] % 5][life < 0.75 ? 1 : 0], x, y, {
          turn,
          size: big / 24,
          shade: { far: 4, soft: 1.4 },
        });
      else b.sheet(o.shard[toy.who[i] % 5], x, y, { turn, size: big / 10, alpha: min(1, life * 1.6) });
    });
    if (toy.force?.what === 'blast') {
      const [x, y] = at(toy.force.x, toy.force.y),
        r = toy.force.reach * ROOM[1] * 2;
      b.glow(x, y, r, r, { ink: [0.6, 0.8, 1], alpha: toy.force.power * 0.5 });
    }
  },
  grains(b, o, toy, { sand }) {
    b.within(mat.turn(0), () => {
      // the mouth it pours from
      b.plate(0, -ROOM[1] / 2 + 9, 46, 22, {
        bevel: [16, 4],
        round: 3,
        ink: INK.brass,
        gloss: 0.94,
        shade: 4,
      });
      const pile = sand.sheet(toy, ROOM[0], ROOM[1]);
      b.sheet(pile, 4, 5, { tint: [0.1, 0.04, 0.12], alpha: 0.5 });
      b.sheet(pile, 0, 0);
      const c = SORTS;
      eight(toy.bodies, (x, y, _, big, kind) => {
        const s = c[(kind - 1) % c.length];
        b.plate(x, y, max(2, big), max(2, big) * 1.3, {
          bevel: 1,
          round: 1,
          ink: s.map((v) => v / 255),
          gloss: 0.9,
        });
      });
    });
  },
};
