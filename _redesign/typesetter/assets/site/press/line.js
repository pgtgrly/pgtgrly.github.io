/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end. The sheet is lifted off the press and the eye goes back, until it sees what it has been all the time: one sheet of paper with
// four pages on it, on a line in the drying room, with every thumb and every paw. The hundred behind it are clean.
//
// The sheet is laid out in px of its own pages. `f` is how much smaller it hangs there in the end. On the way the eye starts so near to
// it that the fourth page lies exactly where it lay in the press, and then goes back.
import { random } from '../paintbox.js';
import { blink, clamp, jump, mix, smooth } from './ease.js';
import { botch, fetch } from './cast.js';
import { ALL, FIELD, INKS, LAMP, PAINT, TINTS } from './colours.js';
import { level } from '../stage/levels.js';

const PLANKS = [
  [0.27, 0.165, 0.105],
  [0.2, 0.12, 0.08],
  [0.32, 0.2, 0.125],
  [0.235, 0.135, 0.09],
  [0.29, 0.185, 0.12],
];
const PAWS = 15; // prints on the floor
const EYE = 900,
  ROWS = [0, 330, 700, 1150, 1700, 2400, 3300, 4400],
  WOOD = { tint: [0.4, 0.22, 0.11], gloss: 0.3, wear: 0, r: 4 },
  ROPE = { tint: [0.62, 0.5, 0.34], gloss: 0.1, wear: 0, free: true },
  BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0 },
  PEG = { tint: [0.86, 0.62, 0.34], gloss: 0.35, wear: 0, r: 2.5 };

// where the flat colour lies on a page, in px or in shares of it
export function field({ stop, relief }, shares) {
  const [w, h] = [relief?.wide ?? innerWidth, stop.high],
    box = [FIELD, FIELD, w - FIELD, h - FIELD];
  return shares ? [box[0] / w, box[1] / h, box[2] / w, box[3] / h] : box;
}

export function line({ s, noise }) {
  let sheet = null, // where everything is on it
    clean = null, // how the others look
    gust = { at: -9, x: 0, power: 0 },
    draught = 0,
    life = 0,
    pegs = [];

  const crewSize = (e) => clamp(s.phone ? sheet.ticket * 0.2 : s.H * 0.19, 84 * e, 150 * e);
  // four pages, two by two
  function fit(pages, ticket) {
    const { W, H, phone } = s,
      pad = H * 0.09,
      rows = [0, 2].map((a) => Math.max(pages[a].stop.high, pages[a + 1].stop.high) + pad * 2),
      whole = [W * 2, rows[0] + rows[1]];
    // on a wide screen the ticket lies beside it, and it can be as large as it likes
    const f = Math.min((phone ? ticket * 1.06 : H * 0.8) / whole[1], (W * (phone ? 0.62 : 0.53)) / whole[0]),
      left = phone ? W * 0.5 - W * f : W * 0.305 - W * f;
    sheet = {
      pad,
      f,
      whole,
      x: left,
      y: ticket * 0.045 + 8,
      ticket,
      parts: pages.map((page, i) => ({
        page,
        x: (i % 2) * W,
        y: i > 1 ? rows[0] : 0,
        w: W,
        h: rows[i >> 1],
      })),
    };
    const r = random(41),
      [w, h] = whole.map((q) => q * f),
      out = [];
    ROWS.forEach((z, n) => {
      if (level.now !== 'full' && n > 4) return;
      const k = (EYE + z) / EYE,
        step = w * (1.12 + 0.05 * n),
        many = Math.ceil((W * k * 0.62) / step);
      for (let i = -many; i <= many; i++) {
        if (!n && !i) continue; // that is the one
        const x = left + w / 2 + (i + (n % 2 ? 0.42 : 0)) * step + (r() - 0.5) * w * 0.05;
        if (Math.abs((x - W / 2) / k) > W * 0.5 + w / k) continue;
        out.push([x, sheet.y - (n ? h * 0.05 * (n % 3) : 0), z, r()]);
      }
    });
    sheet.others = out.slice(0, 60);
    pegs = [[left + w / 2, sheet.y, 0, 0.5], ...sheet.others.filter((q) => q[2] < 800)];
  }

  // how far the eye still has to go back: [x, y, z] that everything is moved by
  function moved(k, down) {
    const { f, x, y, parts, pad } = sheet,
      { W, H } = s,
      e = smooth((k - 0.34) / 0.5),
      far = Math.exp(Math.log(1 / f) * (1 - e)), // so many times larger than when all of it can be seen
      // on a phone the eye goes up to the name again once the whole sheet has been seen
      m = far * mix(1, s.phone ? 1.75 : 1, smooth((k - 0.8) / 0.2)),
      still = (far - 1) / (1 / f - 1),
      own = [-parts[3].x, down - pad - parts[3].y]; // where the whole sheet begins in the window, as it lay in the press
    return {
      e,
      m,
      to: [
        ((own[0] - W / 2) * f + W / 2 - x) * still,
        ((own[1] - H / 2) * f + H / 2 - y) * still + (H / 2 - y) * (1 - far / m),
        EYE / m - EYE,
      ],
    };
  }

  const own = {
    fit,
    get sheet() {
      return sheet;
    },
    // the others are printed from the same pages, without what happened to this one
    *print(R, pages, blank) {
      const { parts, whole, pad } = sheet;
      const wide = level.now === 'full' ? 512 : 256;
      clean = yield* R.small(
        parts.map(({ page, x, y, w, h }) => [
          page.relief ?? blank,
          INKS[page.i].flat(),
          [x / whole[0], y / whole[1], w / whole[0], h / whole[1]],
          {
            part: page.relief ? [0, -pad / page.stop.high, 1, h / page.stop.high] : [2, 2, 1, 1],
            tint: TINTS[page.i],
            field: field(page, true),
            black: page.forme?.night ? 1 : 0,
          },
        ]),
        wide,
        Math.round((wide * whole[1]) / whole[0]),
        LAMP.stock,
        clean ?? undefined,
      );
    },
    tick(dt) {
      life = s.u > 3.72 ? (s.still ? 9 : life + dt) : 0;
      const since = s.time - gust.at;
      draught +=
        (Math.min(1, Math.abs(s.speed) * 0.5) + (since < 0.5 ? gust.power : 0) - draught) *
        Math.min(1, dt * 2.6);
    },
    tap(x) {
      gust = { at: s.time, x, power: 1.6 };
      noise('wind');
    },
    // from a place in the window to one on a page
    under(x, y) {
      if (!sheet || !own.last) return null;
      const { W, H } = s,
        { to, m } = own.last,
        q = [
          (W / 2 + (x - W / 2) / m - to[0] - sheet.x) / sheet.f,
          (H / 2 + (y - H / 2) / m - to[1] - sheet.y) / sheet.f,
        ],
        part = sheet.parts.find((p) => q[0] >= p.x && q[0] < p.x + p.w && q[1] >= p.y && q[1] < p.y + p.h);
      return part && { page: part.page, x: q[0] - part.x, y: q[1] - part.y - sheet.pad };
    },
    put({ R, B, back, glow, blank }, look, k, down, there, act) {
      // two pegs for a sheet. The two on ours are orange
      const clip = ([a, b, z, own_], w, unit) => {
        const first = z === 0 && own_ === 0.5;
        for (const side of [-1, 1]) {
          B.save();
          B.move(a + side * w * 0.42, b, z - 7 * unit);
          B.turn('z', 0.05 * Math.sin(s.time * 1.3 + (own_ + side) * 5));
          B.block(
            0,
            2 * unit,
            0,
            8 * unit,
            25 * unit,
            8 * unit,
            first ? { ...PEG, tint: PAINT.orange } : { ...PEG, simple: true, free: true },
          );
          B.restore();
        }
      };
      const { W, H, e: unit, time } = s,
        { x, y, f, whole, parts, pad } = sheet;
      const at = (own.last = moved(k, down)),
        [dx, dy, dz] = at.to,
        [w, h] = whole.map((q) => q * f),
        near = (EYE + dz) / EYE;
      const floor = y + h * 1.13 + 30 * unit;
      const swing = (9 + 30 * draught) * unit;

      /* ---- the room ---- */
      B.save();
      B.move(dx, dy, dz);
      const rich = level.now === 'full',
        planks = rich ? 66 : 24;
      for (let i = 0; i < planks; i++) {
        const wide = 88 * unit,
          joint = 300 + ((i * 0.618) % 1) * 1500;
        for (const [a, b] of [
          [-700, joint],
          [joint + 5, 4900],
        ])
          B.block(
            W / 2 + (i - (planks - 1) / 2) * wide,
            floor + 10 * unit,
            (a + b) / 2,
            wide - 2.4 * unit,
            20 * unit,
            b - a,
            {
              tint: PLANKS[(i * 7 + (a < 0 ? 0 : 2)) % PLANKS.length],
              gloss: 0.62,
              wear: 0.25,
              r: 3,
              free: true,
              simple: true,
            },
          );
      }
      // tall windows in the far wall, and the evening behind them
      for (let i = -2; i <= 2; i++)
        for (let k = 0; k < 6; k++)
          B.block(
            W / 2 + i * 1700 * unit + (k % 2 ? 1 : -1) * 215 * unit,
            H / 2 - (250 + 620 * (k >> 1)) * unit,
            4700,
            400 * unit,
            580 * unit,
            20,
            { tint: [0.5, 0.98 - k * 0.05, 1.12 - k * 0.03], r: 4, glow: 1, free: true, simple: true },
          );
      stores(B, W, floor, unit, rich, s.phone ? 0.66 : 1);
      // the dog comes along between the sheets, from far behind
      const gone = clamp((k - 0.1) / 0.65),
        [px, pz] = trail(PAWS * (1 - gone), W, unit);
      own.dog = [px + dx, floor + dy, pz + dz];
      paws(B, W, floor, unit, PAWS * (1 - gone));
      const here = !life && gone > 0;
      const comes = () =>
        fetch(B, {
          x: px,
          y: floor,
          z: pz,
          size: crewSize(unit) * 0.84,
          face: 0.36 * Math.cos(gone * 5.6),
          step: gone < 1 ? gone * PAWS * 0.5 : null,
          look: [0.25 * Math.sin(time * 1.3), 0.22],
          wag: Math.sin(time * 13) * 0.8,
          blink: blink(time, 1),
          paws: INKS[3][2],
        });
      if (here) {
        const r = crewSize(unit) * 0.27;
        B.rod(px, floor - 1.6 * unit, pz, px, floor - unit, pz, r, {
          tint: [0.09, 0.04, 0.03],
          r: 1,
          butt: true,
          free: true,
        });
        if (pz > 0) comes();
      }
      for (const [n, z] of ROWS.entries()) {
        if (level.now !== 'full' && n > 4) break;
        B.rod(-W * 3, y - 3 * unit, z, W * 4, y - 3 * unit, z, 1.9 * unit, ROPE);
        if (n % 2)
          for (const side of [-1, 1])
            B.block(W / 2 + side * (W * 0.56 + z * 0.36), y + h * 0.5, z, 26 * unit, h * 2.6, 26 * unit, {
              ...WOOD,
              free: true,
            });
      }
      const bulb = [W * (s.phone ? 0.16 : 0.68) + dx, y + h * 0.2 + dy, 560 + dz];
      B.rod(bulb[0] - dx, -H * 2, 560, bulb[0] - dx, y + h * 0.2 - 30 * unit, 560, 2 * unit, {
        ...ROPE,
        tint: PAINT.dark,
      });
      B.block(bulb[0] - dx, y + h * 0.2, 560, 34 * unit, 40 * unit, 34 * unit, {
        tint: [1, 0.84, 0.55],
        r: 17 * unit,
        glow: 1,
        free: true,
      });
      B.block(W / 2, H / 2, 9000, 90000, 90000, 10, { tint: PAINT.dark, free: true });
      for (const at of pegs.slice(1)) clip(at, w, unit);
      B.restore();
      if (clean)
        R.hang(
          clean,
          sheet.others.map(([a, b, z, own_]) => [a + dx, b + dy, z + dz, own_]),
          [w, h],
          {
            ...look,
            deep: 5200,
            bulb: [...bulb, 1.0],
            air: [swing * 1.25, time * 1.25, 26 * unit * Math.max(0, draught - 0.4), 0],
          },
        );
      B.draw({ ...look, deep: 5200, second: [...bulb, 0.95] });
      const g = (EYE + bulb[2]) / EYE;
      if (g > 0.1) {
        back.put(glow, W / 2 + (bulb[0] - W / 2) / g, H / 2 + (bulb[1] - H / 2) / g, {
          size: (3.4 * unit) / g,
          add: 1,
          lit: 0,
          alpha: 0.46,
        });
        back.draw(W, H);
      }

      /* ---- what is on the sheet and in front of it ---- */
      const four = parts[3];
      if (there && at.e < 0.8) {
        // they lose their hold when it is lifted
        const falls = 2600 * Math.max(0, at.e - 0.06) ** 2 * unit;
        B.save();
        B.move(x + four.x * f + dx, y + (four.y + pad) * f + dy, dz);
        B.zoom(f);
        there.put(B, falls, four.page, here); // the dog has gone ahead
        B.restore();
      }
      B.save();
      B.move(dx, dy, dz);
      clip(pegs[0], w, unit);
      B.restore();
      // he is on this side of it now
      if (here && pz <= 0) {
        B.save();
        B.move(dx, dy, dz);
        comes();
        B.restore();
      }
      own.crew(B, act, unit);
      // the lamp stands by the window, and what is in the window can be a long way in front of it
      const lamp = [
        W / 2 + (look.lamp[0] - W / 2) * near,
        H / 2 + (look.lamp[1] - H / 2) * near,
        look.lamp[2] * near,
        look.lamp[3],
      ];
      return {
        lamp,
        near,
        away: dz,
        // the sheet itself, in four pieces
        sheet(veil, wetness) {
          for (const { page, x: px, y: py, w: pw, h: ph } of parts) {
            const a = [x + px * f + dx, y + py * f + dy, pw * f, ph * f],
              part = [0, -pad, pw, ph];
            const out = [px ? -1e5 : 14, py ? -1e5 : 10 - pad, px ? pw - 14 : 1e5, py ? ph - pad - 10 : 1e5];
            R.paper(page.relief && page.ready ? page.relief : blank, a, part, {
              ...look,
              veil,
              rim: out,
              wave: [0, 0, 0, 0],
              ...ALL,
              shine: page.i === 3 ? 0.4 : 1,
              lid: [-1e4, 1],
              over: [1e5, 0],
              inks: INKS[page.i].flat(),
              tint: TINTS[page.i],
              field: field(page),
              wet: wetness(page),
              dent: mix(1, 0.6, at.e),
              sweep: 0.75,
              fade: 1,
              whole: [x + dx, y + dy, w, h],
              air: [swing * at.e, time * 1.25, 0, 0],
              z: dz,
            });
          }
        },
      };
    },
    // the two of them sit on the ticket, and look at it as well
    crew(b, from, unit) {
      const { W, time, phone } = s,
        top = from + 2;
      if (!life || top > s.H + 40) return;
      const size = crewSize(unit),
        since = time - gust.at,
        drop = (wait) =>
          s.still ? 0 : -s.H * 0.9 * (1 - clamp((life - wait) / 0.42)) - jump(life - wait - 0.42, size * 0.1),
        up = jump(since - 0.05, size * 0.2);
      const right = phone ? W * 0.86 : W * 0.93,
        left = phone ? W * 0.135 : W * 0.68;
      botch(b, {
        x: left,
        y: top - up + drop(0.05),
        size,
        face: 0.5,
        look: [0.35 + 0.1 * Math.sin(time * 0.6), 0.32],
        blink: blink(time),
        arms: [
          [-12, 20, -10],
          [16, -10 + Math.sin(time * 1.4) * 2, -13],
        ],
        hold: peg,
      });
      // the dog jumps up from the floor
      const t = s.still ? 1 : clamp(life / 0.55),
        [fx, fy, fz] = own.dog ?? [right, top, 0];
      fetch(b, {
        x: mix(fx, right, t),
        y: mix(fy, top, t) - Math.sin(t * Math.PI) * s.H * 0.16 + jump(life - 0.55, -size * 0.1),
        z: mix(fz, 0, t),
        up: jump(since - 0.1, size * 0.24),
        size: size * 0.84,
        face: -0.85,
        sit: clamp((life - 0.7) * 4),
        look: [-0.2 + 0.25 * Math.sin(time * 0.8), 0.34],
        wag: Math.sin(time * 11) * 0.8,
        blink: blink(time, 1),
        paws: INKS[3][2],
      });
    },
  };
  return own;
}
// what stands about on the floor: paper that is still white, tins of ink, and a box of letters
function stores(b, W, floor, e, rich, near) {
  const dark = { tint: [0.1, 0.05, 0.035], gloss: 0.1, wear: 0, free: true, butt: true };
  const reams = (x, z, many, turned) => {
    b.save();
    b.move(x, floor, z);
    b.turn('y', turned);
    b.block(0, -1 * e, 0, 262 * e, 3 * e, 196 * e, { ...dark, r: 1 });
    for (const side of [-1, 0, 1])
      b.block(side * 92 * e, -11 * e, 0, 30 * e, 20 * e, 170 * e, { ...WOOD, free: true });
    for (let i = 0; i < many; i++) {
      b.save();
      b.move(Math.sin(i * 5.1) * 5 * e, -(35 + i * 27) * e, Math.cos(i * 3.7) * 4 * e);
      b.turn('y', Math.sin(i * 9.7) * 0.07);
      b.block(0, 0, 0, 226 * e, 25 * e, 158 * e, {
        tint: i % 3 ? [1, 0.94, 0.82] : [0.95, 0.85, 0.7],
        gloss: 0.08,
        wear: 0,
        r: 4 * e,
        free: true,
      });
      b.block(0, 1 * e, 0, 229 * e, 9 * e, 40 * e, {
        tint: PAINT.wheel,
        gloss: 0.2,
        wear: 0,
        r: 1,
        simple: true,
        free: true,
      });
      b.restore();
    }
    b.restore();
  };
  const tin = (x, z, ink, open) => {
    b.rod(x, floor - 1.5 * e, z, x, floor - 1 * e, z, 47 * e, dark);
    b.rod(x, floor, z, x, floor - 62 * e, z, 38 * e, {
      tint: PAINT.steel,
      metal: 0.95,
      gloss: 0.6,
      wear: 0,
      butt: true,
      free: true,
    });
    b.rod(x, floor - 11 * e, z, x, floor - 48 * e, z, 39 * e, {
      tint: ink,
      gloss: 0.5,
      wear: 0.4,
      butt: true,
      free: true,
    });
    b.rod(
      x,
      floor - 60 * e,
      z,
      x,
      floor - 67 * e,
      z,
      (open ? 33 : 39.5) * e,
      open ? { tint: ink, gloss: 1, wear: 0, butt: true, free: true } : { ...BRASS, butt: true, free: true },
    );
  };
  reams(W * 0.5 - 330 * near * e, 250, 5, 0.25);
  reams(W * 0.5 + 420 * near * e, 900, 7, -0.3);
  tin(W * 0.5 + 170 * near * e, 170, INKS[1][0], true);
  tin(W * 0.5 + 262 * near * e, 230, INKS[0][0], false);
  tin(W * 0.5 + 205 * near * e, 330, INKS[2][0], false);
  if (rich) {
    reams(W * 0.5 - 900 * e, 1100, 8, 0.1);
    reams(W * 0.5 + 1000 * e, 500, 4, -0.2);
  }
}
// where the dog walks on the floor, the first print nearest to you
const trail = (i, W, e) => [W * 0.5 + (120 * Math.sin(i * 0.42) - 60) * e, (i * 92 - 400) * e];
function paws(b, W, floor, e, from) {
  for (let i = Math.ceil(from); i < PAWS; i++) {
    const [x, z] = trail(i, W, e),
      side = (i % 2 ? 13 : -13) * e;
    for (const [px, pz, r] of [
      [0, 0, 9],
      [-8, -13, 4],
      [0, -17, 4],
      [8, -13, 4],
    ])
      b.rod(
        x + side + px * e,
        floor - 1 * e,
        z + pz * e,
        x + side + px * e,
        floor + 1 * e,
        z + pz * e,
        r * e,
        {
          tint: INKS[3][2],
          gloss: 0.7,
          wear: 0,
          butt: true,
          free: true,
        },
      );
  }
}
function peg(b) {
  b.save();
  b.move(41, -72, -14);
  b.turn('z', 0.2);
  b.block(0, 0, 0, 7, 30, 7, PEG);
  b.restore();
}
