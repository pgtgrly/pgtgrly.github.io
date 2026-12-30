/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third door, in the afternoon: a safe whose door is a flower of enamel. The dial in its middle has a window, and the apps run
// behind it. Scrolling turns the dial right, left, right. Then it pops out like a cork, and the petals swing open.
import { level } from './stage/levels.js';
import { mat, rgb, GLASS, CHINA } from './metal.js';
import { chamber, makeChamber } from './chamber.js';
import { china, ruby, GOLD, WHITE } from './trim.js';
import { BRUSHED, RAYS } from './finish.js';
import { around, clip, ease, sin, cos, max, min, TAU, PI } from './art.js';

const N = 9, // petals
  LONG = 640, // of the sheet that a petal is painted on
  RING = 178; // the dial, from its middle to its edge
const INK = rgb('#24314f');

export function makeDial(book, fine) {
  const o = {},
    h = LONG / 2,
    leaf = `M6 ${h - 4}C-40 ${h - 90} -96 ${h - 210} -128 ${h - 330}C-158 ${h - 440} -196 ${-h + 90} -206 ${-h + 4}H212C206 ${-h + 200} 150 ${h - 200} 6 ${h - 4}Z`;
  // one petal: its tip lies in the middle of the flower, and it gets wider on the way out
  o.petal = book.make(
    430,
    LONG,
    [
      (t) => {
        const g = t.ink.createLinearGradient(-200, 0, 190, -60);
        for (const [at, ink] of [
          [0, '#2fae72'],
          [0.35, '#168a58'],
          [0.62, '#0b6a47'],
          [0.85, '#074a35'],
          [1, '#04331f'],
        ])
          g.addColorStop(at, ink);
        t.line(leaf, 9, '#ffcf6b', 0.95, 0.95);
        t.fill(leaf, g, t.slope(-210, 0, 200, 0, 0.8, 0.35, -0.9), -0.9);
      },
      // cut under the glass: rays that sway, and arcs across
      ...[-9, -2, 5].map((from) => (t) => {
        t.within(leaf, () => {
          for (let i = from; i < from + 7; i++) {
            const x = i * 21,
              d = `M6 ${h}C${x * 0.2} ${h - 120} ${x * 0.5 - 26} ${h - 260} ${x * 0.72} ${h - 380}S${x - 16} ${-h + 120} ${x * 1.05} ${-h}`;
            t.line(d, 5, null, 0.62, -0.95);
            t.line(d, 1.2, '#a9f0c8', 0.9, -0.95);
          }
        });
      }),
      (t) => {
        t.within(leaf, () => {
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
    ],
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
  return Object.assign(o, makeChamber(book, fine));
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
    goes: 0.44,
    runs: 0.4,
    climbs: true, // they come up behind the plate
    light: {
      sun: [1, 0.95, 0.8],
      sky: [0.86, 1, 0.92],
      low: [0.8, 0.85, 0.4],
      mood: [1.2, 1.05, 0.8, 0.0001],
      far_: [0.8, 0.98, 0.7, 0],
      beam: 0.35,
    },
    // how far the dial has come out, and how far the petals are open
    out: (w) => clip((w - 0.16) / 0.24) ** 1.6,
    open: (w) => ease(clip((w - 0.22) / 0.5)),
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
        g = it.size(s) * 0.87;
      if (room.tap((x - mx) / g, (y - my) / g)) return '';
      speed += 6;
      return 'ratchet';
    },
    big(s, mx, my) {
      return max(it.size(s) * 1.02, (Math.hypot(s.W / 2 + Math.abs(mx), s.H / 2 + Math.abs(my)) + 30) / LONG);
    },
    hole(s, w, go, past) {
      const open = it.open(w),
        [mx, my] = it.middle(s, past).map((v) => v * (1 - open)),
        r = it.big(s, mx, my) * LONG * open * 1.2;
      return open > 0 ? [mx - r, my - r, mx + r, my + r] : null;
    },
    draw(b, o, { s, w, z, past }) {
      const { W, H } = s,
        [mx, my] = it.middle(s, past),
        open = it.open(w);
      // the flower
      const big = it.big(s, mx, my),
        sway = s.calm ? 0 : sin(s.t * 0.4) * 0.012;
      // the dial covers the middle
      const hide = max(0, (RING * it.size(s) * (1 - it.out(w) * 8)) / big - 40) / LONG;
      const petal = (i, cut) => {
        const a = (i / N) * TAU + 0.35 + sway - open * 0.5,
          hinge = LONG * 0.74;
        b.m = mat.mul(
          mat.move(mx * (1 - open), my * (1 - open), z),
          mat.size(big),
          mat.turn(a),
          mat.move(-open * 60, -hinge - open * LONG * 0.3, 0),
          mat.turn(open * 1.15),
          mat.move(0, hinge - LONG / 2 + 20, 0),
        );
        b.sheet(o.petal, 0, 0, { cut, slim: cut ? 0 : 0.58, hide });
      };
      const flower = () => {
        // from far away there is more to be seen than the petals cover, and they may not be painted yet
        if (z < 0 || !o.petal?.part) {
          b.m = mat.move(mx, my, z);
          const ink = rgb('#0f7a50');
          if (level.now === 'full' || !o.petal?.part)
            b.plate(0, 0, W * 3, H * 3, { bevel: 0, ink, grain: RAYS, deep: 0.6, gloss: GLASS(0.7) });
          else b.fog(0, 0, W * 3, H * 3, { ink: rgb('#2fa866'), alpha: 1, soft: 1 });
        }
        for (let i = 0; i < N; i++) petal(i);
        petal(0, [0, 0.52]);
      };
      // the dial and the plate hang in front of most of it: only what is seen round them
      const out = it.out(w),
        holes = [],
        all = b.bounds;
      if (out <= 0.86) {
        const how = it.flies(s, out);
        b.m = mat.mul(mat.move(how.x, how.y, z + how.z), mat.turn(how.turn));
        const [x, y, k] = b.seen(mx, my),
          inner = RING * it.size(s) * k * 0.7;
        holes.push([x - inner, y - inner, x + inner, y + inner]);
        if (!out) {
          const p = s.frames[2].plate,
            [l, t] = b.seen(p.x - W / 2 + 16, p.y - H / 2 - past + 16),
            [r, d] = b.seen(p.x + p.w - W / 2 - 16, p.y + p.h - H / 2 - past - 16);
          holes.push([l, t, r, d]);
        }
      }
      around(all ?? [-W / 2, -H / 2, W / 2, H / 2], holes, (part) => {
        b.only(part);
        flower();
      });
      b.only(all);
    },
    // the dial with its window, and the plate with the words that hangs on it
    front(b, o, { s, w, z, past, t }) {
      const f = s.frames[2],
        [mx, my] = it.middle(s, past),
        g = it.size(s),
        out = it.out(w);
      // most of it is behind you by then
      if (out > 0.86) return;
      const how = it.flies(s, out),
        base = mat.mul(mat.move(how.x, how.y, z + how.z), mat.turn(how.turn));
      b.m = mat.mul(base, mat.move(mx, my, 0), mat.size(g));
      const turn = turns(w) + push + (s.calm ? 0 : sin(s.t * 0.55) * 0.06);
      b.fog(8, 14, RING * 2 + 30, RING * 2 + 30, { round: RING + 15, soft: 34, alpha: 0.55 });
      b.plate(0, 0, RING * 2, RING * 2, {
        round: RING,
        bevel: 9,
        hollow: 10,
        ink: GOLD,
        grain: BRUSHED,
        deep: 0.2,
        gloss: 0.94,
      });
      b.plate(0, 0, RING * 2 - 12, RING * 2 - 12, {
        round: RING - 6,
        bevel: 3,
        hollow: o.frame?.part ? 36 : 0, // its middle lies behind the window
        ink: WHITE,
        gloss: CHINA(0.6),
        glow: 0.55,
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
          b.sheet(o.digit?.[c], sin(q) * R * 1.06, -cos(q) * R * 1.06, { turn: q, size: 0.64 });
        });
      }
      b.within(mat.size(0.87), () =>
        room.draw(b, o, { calm: s.calm, t, shut: ease(clip((w - 0.1) / 0.06)) }),
      );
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
    // they hold on to the plate, and come back at a run
    ride: (s, w) => {
      const how = it.flies(s, it.out(w));
      return mat.mul(mat.move(how.x, how.y, how.z), mat.turn(how.turn));
    },
    leave: (s) => ({ dog: [s.W / 2 + 70, s.H / 2], man: [s.W / 2 + 120, s.H / 2] }),
    // out like a cork, and away over your shoulder
    flies: (s, out) => ({
      x: out * max(s.W, s.H * 0.7) * 1.5,
      y: -out * s.H * 0.34,
      z: out * s.eye * 0.45,
      turn: out * 1.7,
    }),
    words(s, { w, z, past }, show) {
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
          faint: 1 - clip((it.out(w) - 0.5) / 0.3),
        });
      return w < 0.17;
    },
    // he listens to the lock, as they do in films
    pose: (t) => ({
      man: { lean: 0.1 + 0.02 * sin(t * 1.4), right: [34, -80], left: [-26, -34], look: [0.9, -0.7] },
    }),
    seats(s) {
      const f = s.frames[2],
        p = f.plate,
        y = p.y - s.H / 2 - 5,
        size = min(1, 0.62 * it.size(s) + 0.1);
      return {
        dog: [p.x + p.w - s.W / 2 - 56 * size, y, size, -1],
        man: [p.x - s.W / 2 + 34 * size, y, size, 1],
      };
    },
  };
  return it;
}
