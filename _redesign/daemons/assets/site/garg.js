/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The second line of the map, walked from right to left: the shaft, the terminals, the pumps and the clock. */
import { TINT as T } from './pal.js';
import { wall as W, floor as F } from './signs.js';
import { at, strip, leg } from './ground.js';
export function garg({ M, lamp, lampAbove, slime, crate, doorway, gee, things, signs }) {
  /* ========== the second line, walked from its last letter to its first ========== */
  const G4 = at(2258, 1),
    shaft = {
      f: -96,
      c: 190,
      fs: F('rusty'),
      cs: F('roof'),
      light: 11,
      wall: W('iron'),
      up: W('iron'),
      lo: W('step'),
    };
  {
    const x0 = 4860,
      x1 = 4965;
    let f = -20;
    const steps = 6;
    doorway([x0, 1200], [x0, 1242], [x1, 1242], [x1, 1200], { f: -20 });
    for (let i = 0; i < steps; i++) {
      f -= 12;
      M.room(
        [
          [x0, 1242 + i * 20],
          [x1, 1242 + i * 20],
          [x1, 1262 + i * 20],
          [x0, 1262 + i * 20],
        ],
        { ...shaft, f, c: f + 130, tie: true },
      );
    }
  }
  gee(G4, shaft, { left: { light: 13 }, tongue: { light: 9 } });
  M.room(
    G4([
      [250, 176],
      [660, 176],
      [660, 480],
      [350, 480],
      [350, 640],
      [504, 640],
      [504, 710],
      [430, 784],
      [250, 784],
      [176, 710],
      [176, 250],
    ]),
    {
      f: -330,
      c: 170,
      fs: F('slime0'),
      cs: F('roof'),
      light: 15,
      tint: T.toxic,
      wall: W('iron'),
      lo: W('rack'),
      up: W('iron'),
      yard: true,
      slime: true,
      pit: true,
    },
  );
  for (const [x, y, z, t] of [
    [455, 88, 20, T.sodium],
    [300, 88, 20, T.sodium],
    [120, 160, 20, T.cobalt],
    [88, 420, 20, T.sodium],
    [88, 640, 20, T.red],
    [130, 850, 20, T.sodium],
    [340, 870, 20, T.cobalt],
    [560, 830, 20, T.sodium],
    [560, 560, 20, T.toxic],
    [330, 380, -300, T.toxic],
  ])
    lamp(...G4([[x, y]])[0], z, 380, 25, t);
  things.push(
    ['fork', 2258 + 330, 90, 1],
    ['zombie', 2258 + 160, 160, 1],
    ['watchdog', 2258 + 90, 520, 1],
    ['racer0', 2258 + 330, 870, 1],
    ['racer1', 2258 + 360, 860, 1],
    ['leak', 2258 + 560, 560, 1],
  );
  /* ---------- R: the terminal room ---------- */
  const Q = at(1554, 1),
    term = {
      f: -96,
      c: 130,
      fs: F('tile'),
      cs: F('roof'),
      light: 12,
      tint: T.day,
      wall: W('iron'),
      up: W('iron'),
      lo: W('step'),
    };
  {
    const [a, d] = Q([
        [620, 262],
        [620, 318],
      ]),
      [b, c] = G4([
        [0, 262],
        [0, 318],
      ]);
    doorway(a, b, c, d, { f: -96 });
  }
  M.room(
    Q([
      [0, 0],
      [176, 0],
      [176, 176],
      [0, 176],
    ]),
    term,
  );
  M.room(
    Q([
      [0, 176],
      [176, 176],
      [176, 330],
      [0, 330],
    ]),
    { ...term, light: 14 },
  );
  const q3 = M.room(
    Q([
      [0, 330],
      [176, 330],
      [176, 506],
      [0, 506],
    ]),
    { ...term, light: 15 },
  );
  const q4 = M.room(
    Q([
      [0, 506],
      [176, 506],
      [176, 960],
      [0, 960],
    ]),
    { ...term, wall: W('rack'), light: 14 },
  );
  M.room(
    Q([
      [176, 0],
      [444, 0],
      [444, 176],
      [176, 176],
    ]),
    { ...term, wall: W('rack') },
  );
  M.room(
    Q([
      [444, 0],
      [620, 0],
      [620, 176],
      [444, 176],
    ]),
    { ...term, wall: W('rack') },
  );
  M.room(
    Q([
      [444, 176],
      [620, 176],
      [620, 330],
      [444, 330],
    ]),
    { ...term, wall: W('rack') },
  );
  M.room(
    Q([
      [444, 330],
      [620, 330],
      [620, 506],
      [440, 506],
    ]),
    { ...term, wall: W('rack') },
  );
  M.room(
    Q([
      [176, 330],
      [444, 330],
      [440, 506],
      [250, 506],
      [176, 506],
    ]),
    { ...term, light: 14 },
  );
  M.room(
    Q([
      [250, 506],
      [440, 506],
      [640, 960],
      [430, 960],
    ]),
    { ...term, wall: W('cable'), light: 9 },
  );
  M.room(
    Q([
      [176, 176],
      [444, 176],
      [444, 330],
      [176, 330],
    ]),
    {
      f: -56,
      c: 60,
      fs: F('slab'),
      cs: null,
      light: 22,
      tint: T.sodium,
      wall: W('stone'),
      lo: W('cool'),
      up: W('stone'),
      yard: true,
    },
  );
  {
    signs.writing = { S: strip(Q([[88, 330]])[0], Q([[88, 960]])[0]), a: 330, room: q3 };
    {
      const S = signs.writing.S;
      for (const a of [620, 800, 980]) for (const c of [-118, 118]) M.block(S.oct(a, c, 15), q4, W('post'));
      for (const a of [560, 760, 960]) lampAbove(q4, S, a, 0, 70, 90);
      slime(q4, S.box(1040, -60, 60, 120));
    }
    for (const [x, y, t] of [
      [532, 250, T.sodium],
      [532, 420, T.red],
      [330, 420, T.sodium],
      [100, 418, T.cobalt],
      [88, 250, T.sodium],
      [88, 640, T.sodium],
      [88, 850, T.red],
      [330, 90, T.toxic],
      [470, 760, T.toxic],
    ])
      lamp(...Q([[x, y]])[0], 40, 330, 24, t);
  }
  things.push(
    ['zombie', 1554 + 340, 420, 1],
    ['orphan', 1554 + 90, 100, 1],
    ['fork', 1554 + 90, 700, 1],
    ['leak', 1554 + 400, 640, 1],
    ['zombie', 1554 + 330, 90, 1],
  );
  /* ---------- A: the pump room ---------- */
  const C = at(730, 1),
    pump = {
      f: -96,
      c: 150,
      fs: F('grate'),
      cs: F('roof'),
      light: 10,
      tint: T.toxic,
      wall: W('cool'),
      up: W('cool'),
      lo: W('step'),
    };
  {
    const [b, c] = Q([
        [0, 850],
        [0, 920],
      ]),
      [a, d] = C([
        [726.8, 850],
        [748, 920],
      ]);
    doorway(a, b, c, d, { f: -96 });
  }
  M.room(C(leg(960, 760)), pump);
  M.room(C(leg(760, 600)), pump);
  M.room(C(leg(600, 331)), pump);
  M.room(
    C([
      [190, 331],
      [380, 331],
      [570, 331],
      [470, 0],
      [290, 0],
    ]),
    pump,
  );
  M.room(C(leg(331, 600, false)), pump);
  M.room(C(leg(600, 760, false)), pump);
  M.room(C(leg(760, 960, false)), pump);
  const c8 = M.room(
    C([
      [298.75, 600],
      [461.25, 600],
      [509.6, 760],
      [250.4, 760],
    ]),
    { ...pump, light: 12 },
  );
  M.room(
    C([
      [380, 331],
      [461.25, 600],
      [298.75, 600],
    ]),
    {
      f: -60,
      c: 80,
      fs: F('slime0'),
      cs: null,
      light: 22,
      wall: W('stone'),
      lo: W('stone'),
      up: W('stone'),
      yard: true,
      slime: true,
    },
  );
  slime(
    c8,
    C([
      [330, 630],
      [430, 630],
      [440, 664],
      [320, 664],
    ]),
  );
  for (const [x, y, t] of [
    [650, 880, T.sodium],
    [590, 680, T.toxic],
    [380, 710, T.sodium],
    [170, 680, T.red],
    [90, 850, T.sodium],
    [260, 440, T.cobalt],
    [500, 440, T.cobalt],
    [380, 140, T.toxic],
  ])
    lamp(...C([[x, y]])[0], 40, 330, 24, t);
  things.push(
    ['racer0', 730 + 590, 700, 1],
    ['racer1', 730 + 570, 720, 1],
    ['leak', 730 + 380, 690, 1],
    ['zombie', 730 + 170, 680, 1],
    ['fork', 730 + 380, 180, 1],
  );
  /* ---------- G: the clock room, and the one who let everybody out ---------- */
  const G = at(0, 1),
    den = {
      f: -96,
      c: 260,
      fs: F('rusty'),
      cs: F('roof'),
      light: 12,
      wall: W('iron'),
      up: W('iron'),
      lo: W('step'),
    };
  {
    const [a, d] = G([
        [680, 740],
        [680, 800],
      ]),
      [b, c] = C([
        [66.5, 740],
        [48.3, 800],
      ]);
    doorway(a, b, c, d, { f: -96 });
  }
  const g = gee(G, den, {
    left: { light: 13, wall: W('rack') },
    tl: { light: 15 },
    bl: { f: -36, fs: F('grate') },
    bottom: { f: -66, fs: F('grate') },
    top: { c: 180, light: 10, wall: W('cable') },
  });
  M.room(
    G([
      [250, 176],
      [660, 176],
      [660, 480],
      [350, 480],
      [350, 640],
      [504, 640],
      [504, 710],
      [430, 784],
      [250, 784],
      [176, 710],
      [176, 250],
    ]),
    {
      f: -50,
      c: 210,
      fs: F('slab'),
      cs: null,
      light: 22,
      tint: T.sodium,
      wall: W('stone'),
      lo: W('cool'),
      up: W('stone'),
      yard: true,
    },
  );
  {
    const S = strip(G([[88, 800]])[0], G([[88, 0]])[0]);
    signs.studio = { S, a: 420, room: g.left };
    for (const [a, c, z, t, p] of [
      [60, 0, 120, T.sodium, 22],
      [420, 70, 130, T.sodium, 28],
      [640, 60, 100, T.red, 24],
      [800, 0, 150, T.sodium, 24],
      [1100, 30, 150, T.sodium, 26],
    ])
      lamp(...S.P(a, c), z, 340, p, t);
    for (const [x, y, t] of [
      [340, 870, T.sodium],
      [560, 830, T.red],
      [350, 88, T.cobalt],
      [500, 88, T.sodium],
      [620, 88, T.toxic],
    ])
      lamp(...G([[x, y]])[0], 60, 300, 24, t);
  }
  {
    const S = strip(G([[88, 800]])[0], G([[88, 0]])[0]);
    for (const a of [740, 890]) lampAbove(g.left, S, a, -20, 90, 60, { tint: a > 800 ? T.cobalt : T.sodium });
    const S2 = strip(G([[250, 88]])[0], G([[660, 88]])[0]);
    for (const a of [120, 400]) lampAbove(g.top, S2, a, 0, 110, 60);
    for (const a of [250, 560]) for (const c of [-112, 112]) M.block(S2.oct(a, c, 16), g.top, W('post'));
    for (const [a, c, w, h, t] of [
      [820, 60, 70, 60, 'rack'],
      [905, 84, 56, 40, 'iron'],
    ])
      crate(g.left, S.box(a, c, w, w), h, W(t));
  }
  things.push(['boss', 151, 524, 1]);
}
