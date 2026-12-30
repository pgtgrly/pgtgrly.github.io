/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third door, in the afternoon: a safe whose door is a flower of enamel. The dial in its middle has a window, and the apps run
// behind it. Scrolling turns the dial right, left, right. Then it pops out like a cork, and the petals swing open.
import { mat, rgb } from './metal.js';
import { chamber, makeChamber, ROOM } from './chamber.js';
import { china, ruby, GOLD, PALE, WHITE } from './trim.js';
import { CHINA } from './metal.js';
import { BRUSHED } from './finish.js';
import { clip, ease, mix, sin, cos, max, min, TAU, PI } from './art.js';

const N = 9, // petals
  LONG = 640, // of the sheet that a petal is painted on
  RING = 178; // the dial, from its middle to its edge
const INK = rgb('#24314f');

export function makeDial(book, fine) {
  const o = makeChamber(book, fine);
  // one petal: its tip lies in the middle of the flower, and it gets wider on the way out
  o.petal = book.make(
    430,
    LONG,
    (t) => {
      const h = LONG / 2,
        p = `M6 ${h - 4}C-40 ${h - 90} -96 ${h - 210} -128 ${h - 330}C-158 ${h - 440} -196 ${-h + 90} -206 ${-h + 4}H212C206 ${-h + 200} 150 ${h - 200} 6 ${h - 4}Z`;
      const g = t.ink.createLinearGradient(-200, 0, 190, -60);
      for (const [at, ink] of [
        [0, '#37c66b'],
        [0.35, '#1fa95a'],
        [0.62, '#0d7a47'],
        [0.85, '#07502f'],
        [1, '#053a24'],
      ])
        g.addColorStop(at, ink);
      t.line(p, 9, '#ffcf6b', 0.95, 0.95);
      t.fill(p, g, t.slope(-210, 0, 200, 0, 0.8, 0.35, -0.9), -0.9);
      // cut under the glass: rays that sway, and arcs across
      t.within(p, () => {
        for (let i = -9; i <= 12; i++) {
          const x = i * 21,
            d = `M6 ${h}C${x * 0.2} ${h - 120} ${x * 0.5 - 26} ${h - 260} ${x * 0.72} ${h - 380}S${x - 16} ${-h + 120} ${x * 1.05} ${-h}`;
          t.line(d, 5, null, 0.62, -0.95);
          t.line(d, 1.2, '#b9ffd0', 0.9, -0.95);
        }
        for (let i = 1; i < 9; i++) {
          const y = h - 60 - i * 66;
          t.line(`M-230 ${y + 34}Q0 ${y - 34} 230 ${y + 34}`, 1.6, '#0a5a36', 0.3, -0.9);
        }
      });
      t.line(
        `M6 ${h - 4}C-40 ${h - 90} -96 ${h - 210} -128 ${h - 330}C-158 ${h - 440} -196 ${-h + 90} -206 ${-h + 4}`,
        3,
        '#fff0b8',
        1,
        0.98,
      );
    },
    { fine: fine * 0.72, reach: 5, steep: 1.5, hollow: 8 },
  );
  // what lies round the window and keeps its corners shut
  o.frame = book.make(
    312,
    312,
    (t) => {
      const hole =
        'M-104 -96H104A36 36 0 0 1 137 -60V60A36 36 0 0 1 104 96H-104A36 36 0 0 1 -137 60V-60A36 36 0 0 1 -104 -96Z';
      t.disc(0, 0, 153, '#ffc258', 0.5, 0.94);
      t.disc(0, 0, 148, '#ffdf96', 0.42, 0.9);
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * TAU;
        t.line(
          `M${cos(a) * 90} ${sin(a) * 90}L${cos(a + 0.1) * 147} ${sin(a + 0.1) * 147}`,
          2,
          i % 2 ? '#e8a743' : '#fff0bd',
          i % 2 ? 0.3 : 0.46,
          0.9,
        );
      }
      t.line(hole, 13, '#ffc95f', 0.85, 0.95);
      t.line(hole, 4, '#fff2c4', 1, 0.98);
      t.hole(hole);
    },
    { fine, reach: 3, steep: 1.8, hollow: 5 },
  );
  o.digit = [...'0123456789'].map((c) =>
    book.make(
      18,
      24,
      (t) => {
        t.ink.font = "850 23px 'Piazzolla', Georgia, serif";
        t.ink.textAlign = 'center';
        t.ink.fillStyle = '#24314f';
        t.ink.fillText(c, 0, 8);
        t.up.fillStyle = 'rgb(120 30 0)';
        t.up.fillRect(-20, -20, 40, 40);
      },
      { fine: fine * 1.2, reach: 1 },
    ),
  );
  return o;
}

export function dial(gl) {
  const room = chamber(0, gl);
  let push = 0,
    speed = 0; // how far a finger has turned the dial
  // right, left, right, and then it clicks
  const turns = (w) => {
    const k = clip(w / 0.17);
    return k < 0.4
      ? 1.9 * ease(k / 0.4)
      : k < 0.75
        ? 1.9 - 3.1 * ease((k - 0.4) / 0.35)
        : -1.2 + 1.2 * ease((k - 0.75) / 0.25);
  };
  const it = {
    room,
    goes: 0.42,
    light: {
      sun: [1, 0.92, 0.68],
      sky: [0.86, 1, 0.92],
      low: [0.8, 0.85, 0.4],
      mood: [1.2, 1.05, 0.8, 0.0001],
      far_: [0.8, 0.98, 0.7, 0],
      beam: 0.35,
    },
    // how far the dial has come out, and how far the petals are open
    out: (w) => clip((w - 0.17) / 0.24) ** 1.8,
    open: (w) => ease(clip((w - 0.2) / 0.44)),
    middle(s, past) {
      const f = s.frames[2];
      return [f.x + f.w / 2 - s.W / 2, f.y + f.h / 2 - s.H / 2 - past];
    },
    size: (s) => min(s.frames[2].w / 360, s.frames[2].h / (RING * 2 + 8)),
    step(dt, s, near, noise) {
      room.step(dt, noise, s);
      speed += (-push * 60 - speed * 5) * dt;
      push += speed * dt;
    },
    tap(s, x, y) {
      const [mx, my] = it.middle(s, s.inside),
        g = it.size(s) * 0.9;
      if (room.tap((x - mx) / g, (y - my) / g)) return '';
      speed += 6;
      return 'ratchet';
    },
    draw(b, o, { s, w, z, past, k }) {
      const { W, H } = s,
        [mx, my] = it.middle(s, past),
        g = it.size(s),
        open = it.open(w);
      // the flower
      const big = max(g * 1.02, (Math.hypot(W / 2 + Math.abs(mx), H / 2 + Math.abs(my)) + 30) / LONG),
        sway = s.calm ? 0 : sin(s.t * 0.4) * 0.012;
      const petal = (i, cut) => {
        const a = (i / N) * TAU + 0.35 + sway - open * 0.5,
          hinge = LONG * 0.74;
        b.m = mat.mul(
          mat.move(mx, my, z),
          mat.size(big),
          mat.turn(a),
          mat.move(-open * 60, -hinge - open * LONG * 0.3, 0),
          mat.turn(open * 1.15),
          mat.move(0, hinge - LONG / 2 + 20, 0),
        );
        b.sheet(o.petal, 0, 0, { cut });
      };
      for (let i = 0; i < N; i++) petal(i);
      petal(0, [0, 0.52]);
      b.m = mat.move(mx, my, z);
      if (open > 0.02) return;
      void k;
    },
    // the dial with its window, and the plate with the words that hangs on it
    front(b, o, { s, w, z, past, t }) {
      const f = s.frames[2],
        [mx, my] = it.middle(s, past),
        g = it.size(s),
        out = it.out(w);
      if (out >= 1) return;
      const how = it.flies(s, out),
        base = mat.mul(mat.move(how.x, how.y, z + how.z), mat.turn(how.turn));
      b.m = mat.mul(base, mat.move(mx, my, 0), mat.size(g));
      const turn = turns(w) + push + (s.calm ? 0 : sin(s.t * 0.55) * 0.06);
      b.fog(8, 14, RING * 2 + 30, RING * 2 + 30, { round: RING + 15, soft: 34, alpha: 0.55 });
      b.plate(0, 0, RING * 2, RING * 2, {
        round: RING,
        bevel: 9,
        ink: GOLD,
        grain: BRUSHED,
        deep: 0.2,
        gloss: 0.94,
      });
      b.plate(0, 0, RING * 2 - 12, RING * 2 - 12, {
        round: RING - 6,
        bevel: 3,
        ink: WHITE,
        gloss: CHINA(0.6),
        glow: 0.3,
      });
      for (let i = 0; i < 100; i++) {
        const a = (i / 100) * TAU + turn;
        const long = i % 10 ? (i % 5 ? 5 : 8) : 11,
          r = RING - 8 - long / 2;
        b.plate(sin(a) * r, -cos(a) * r, i % 10 ? 1.3 : 2.6, long, {
          turn: a,
          bevel: 0,
          ink: INK,
          gloss: CHINA(0),
        });
        if (i % 10) continue;
        const R = RING - 32,
          text = `${i}`;
        [...text].forEach((c, j) => {
          const q = a + (j - (text.length - 1) / 2) * 0.072;
          b.sheet(o.digit[c], sin(q) * R * 1.06, -cos(q) * R * 1.06, { turn: q, size: 0.72 });
        });
      }
      b.within(mat.size(0.9), () => room.draw(b, o, { calm: s.calm, t, shut: ease(clip((w - 0.1) / 0.06)) }));
      b.sheet(o.frame, 0, 0, { size: 0.93, shade: { far: 5, soft: 2, alpha: 0.5 } });
      // the mark that the numbers run past
      b.plate(0, -RING - 1, 17, 17, { turn: PI / 4, round: 3, bevel: 4, ink: GOLD, gloss: 0.95, shade: 4 });
      ruby(b, 0, -RING - 1, 6);
      // the plate, on two gold links
      const p = f.plate,
        x = p.x + p.w / 2 - s.W / 2,
        y = p.y + p.h / 2 - s.H / 2 - past;
      b.m = base;
      china(b, x, y, p.w, p.h, { round: 18 });
      for (const q of [-1, 1]) ruby(b, x + q * (p.w / 2 - 12), y - p.h / 2 + 12, 6);
    },
    // out like a cork, turning
    flies: (s, out) => ({
      x: out * s.W * 0.12,
      y: -out * s.H * 0.06,
      z: out * s.eye * 0.93,
      turn: out * -0.9,
    }),
    words(s, { w, k, z, past }, show) {
      const f = s.frames[2],
        how = it.flies(s, it.out(w)),
        K = s.eye / max(1, s.eye - z - how.z);
      for (const q of [f.plate])
        show(q.e, {
          k: K,
          x: how.x * K,
          y: how.y * K,
          turn: how.turn,
          box: q,
          past,
          faint: 1 - clip((it.out(w) - 0.2) / 0.3),
        });
      void k;
      return w < 0.17;
    },
    seats(s) {
      const f = s.frames[2],
        p = f.plate,
        y = p.y - s.H / 2 - 5,
        size = min(0.8, 0.62 * it.size(s) + 0.1);
      return {
        dog: [p.x + p.w - s.W / 2 - 44 * size, y, size, -1],
        man: [p.x - s.W / 2 + 30 * size, y, size, 1],
      };
    },
  };
  void mix;
  void PALE;
  void ROOM;
  return it;
}
