/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the small orange robot, and Fetch, the robot dog, in as few strokes as will hold them. They are drawn again many times a second, so they can do things.
import { BODY, BROAD, FACES, HUSH, LINE, SWELL, TAPER, pigment } from './brush.js';
import { dice } from './chance.js';
import { AWAKE } from './wake.js';

const ORANGE = pigment('#e8843a');
const RUST = pigment('#b9551f');
const CREAM = pigment('#f7e6bd');
const IVORY = pigment('#f8f2e2');
const TEAL = pigment('#1f7a76');
const SCREEN = pigment('#1d2430');
const GLOW = pigment('#f4fbe9');
const SOOT = pigment('#26242a');
const FLAME = pigment('#f0a530');

// 'x,y,press x,y,press …' to places
const kept = new Map();
const read = (text) => {
  if (!kept.has(text))
    kept.set(
      text,
      text.split(' ').map((p) => p.split(',').map(Number)),
    );
  return kept.get(text);
};

// a small sheet standing in the valley and facing us: x to the right, y up, in body heights; near lifts a part towards us
class Figure {
  constructor(
    pad,
    { at, size, flip = 1, seed = 1, id = 120, awake = 0, sooty = 0, lean = 0, hop = 0, stretch = 0 },
  ) {
    this.pad = pad;
    this.roll = dice(seed);
    this.o = { at: awake ? AWAKE : undefined, pivot: at, asleep: 0.9 };
    Object.assign(this, { size, flip, id, sooty, hop, stretch });
    this.turns = [[lean, 0, 0]];
  }
  // turn everything that follows round a point
  turned(angle, x, y, draw) {
    this.turns.push([angle, x, y]);
    draw();
    this.turns.pop();
  }
  place([x, y, press = 1], near) {
    for (let i = this.turns.length - 1; i >= 0; i--) {
      const [a, px, py] = this.turns[i];
      if (!a) continue;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      [x, y] = [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c];
    }
    const k = this.size;
    return [
      x * this.flip * k * (1 - this.stretch * 0.5),
      (y * (1 + this.stretch) + this.hop) * k,
      near * k,
      press,
    ];
  }
  places(shape, near) {
    return (typeof shape === 'string' ? read(shape) : shape).map((p) => this.place(p, near));
  }
  // a filled shape made with the belly of the brush
  fill(shape, w, dye, near, more) {
    this.pad.put(this.places(shape, near), {
      ...this.o,
      w: w * this.size,
      kind: BROAD,
      flags: BODY | HUSH | FACES,
      dye: this.sooty && dye !== GLOW ? SOOT : dye,
      load: 1.5,
      id: (this.id += 3),
      seed: this.roll(),
      ...more,
    });
  }
  line(shape, w, near, more) {
    this.pad.put(this.places(shape, near), {
      ...this.o,
      w: w * this.size,
      kind: LINE,
      flags: FACES,
      tone: 1.5,
      load: 1.25,
      seed: this.roll(),
      ...more,
    });
  }
  // two eyes on a dark window. how: open, shut, glad, wide. look: which way, -1 to 1
  eyes(how, [x, y], apart, w, near, look = [0, 0]) {
    for (const s of [-1, 1]) {
      const [cx, cy] = [x + s * apart + look[0] * w * 0.9, y + look[1] * w * 0.9];
      const o = { load: 1.6 };
      if (how === 'open' || how === 'wide') {
        const h = w * (how === 'wide' ? 1.9 : 1.25);
        this.fill(
          [
            [cx, cy + h],
            [cx, cy - h],
          ],
          w * (how === 'wide' ? 1.15 : 1),
          GLOW,
          near,
          o,
        );
      } else {
        const up = how === 'glad' ? 1 : -0.7;
        const arc = [
          [cx - w * 1.4, cy - w * 0.5 * up],
          [cx, cy + w * 0.9 * up],
          [cx + w * 1.4, cy - w * 0.5 * up],
        ];
        this.fill(arc, w * 0.5, GLOW, near, o);
      }
    }
  }
}

// arms: where the elbow and the hand are, first the one on the left. holds: 'mug', 'stick', 'match', 'paddle' or 'line', in the right hand
export function botch(pad, o) {
  const f = new Figure(pad, { seed: 5, ...o });
  const {
    arms = [
      [-0.24, 0.3, -0.23, 0.18],
      [0.24, 0.29, 0.31, 0.35],
    ],
    eyes = 'open',
    look,
    tilt = 0,
    holds,
    step = 0,
    t = 0,
  } = o;
  // feet and legs; a step lifts one of them
  for (const s of [-1, 1]) {
    const up = Math.max(0, s * step) * 0.07;
    f.fill(
      [
        [s * 0.1, 0.17],
        [s * 0.115, 0.06 + up],
      ],
      0.05,
      RUST,
      0.02,
    );
    f.fill(
      [
        [s * 0.09, 0.04 + up],
        [s * 0.17, 0.04 + up],
      ],
      0.045,
      ORANGE,
      0.05,
    );
    f.line(
      [
        [s * 0.05, up, 0.6],
        [s * 0.14, up - 0.012, 1.3],
        [s * 0.22, up + 0.02, 0.7],
      ],
      0.013,
      0.1,
    );
  }
  // body, then the pale round tummy
  f.fill('0,.4 0,.18', 0.155, ORANGE, 0.1);
  f.fill('.02,.31 .02,.24', 0.082, CREAM, 0.16);
  f.line('-.15,.4,.5 -.178,.28,1 -.13,.13,1.2 0,.095,.9 .11,.12,.5', 0.016, 0.2);
  f.line('.15,.4,.4 .175,.3,.9 .15,.19,.5', 0.012, 0.2);
  for (const [i, [ex, ey, hx, hy]] of arms.entries()) {
    const s = i ? 1 : -1;
    const near = i ? 0.24 : 0.12;
    f.fill(
      [
        [s * 0.14, 0.375],
        [ex, ey],
        [hx, hy],
      ],
      0.037,
      ORANGE,
      near,
    );
    f.line(
      [
        [s * 0.15, 0.335, 0.5],
        [ex, ey - 0.045, 1.2],
        [hx + s * 0.02, hy - 0.04, 0.7],
      ],
      0.013,
      near + 0.08,
    );
    if (i && holds) held(f, holds, hx, hy, t);
  }
  // the head: one fat stroke from ear to ear, and a dark window in it
  f.turned(tilt, 0, 0.44, () => {
    f.fill('-.285,.63 -.24,.63', 0.075, RUST, 0.28);
    f.fill('.24,.63 .285,.63', 0.075, RUST, 0.28);
    f.fill('-.24,.635,.94 0,.65,1.04 .24,.635,.94', 0.19, ORANGE, 0.32);
    f.fill('-.15,.635 .03,.642,1.02 .19,.635', 0.13, SCREEN, 0.38);
    f.eyes(eyes, [0.03, 0.64], 0.078, 0.034, 0.44, look);
    f.line('-.25,.5,.4 -.315,.63,1 -.235,.8,.8 .02,.85,.7 .2,.81,.4', 0.015, 0.46);
    f.line('.235,.78,.5 .295,.63,1.2 .2,.47,1.5 -.02,.435,1.2 -.2,.465,.5', 0.02, 0.46);
    f.line('.295,.7,.6 .36,.63,1.2 .3,.56,.6', 0.014, 0.46);
    // the bent antenna and its square orange tip
    f.line('.05,.84,1.1 .035,.94,.8 .115,1.01,.8', 0.017, 0.46);
    f.fill('.1,1.04 .155,1.06', 0.045, ORANGE, 0.48);
    f.line('.08,1.08,.6 .12,1.115,1 .185,1.09,.6', 0.012, 0.52);
  });
}

function held(f, what, x, y, t) {
  const near = 0.3;
  if (what === 'mug') {
    f.fill(
      [
        [x + 0.05, y + 0.1],
        [x + 0.05, y],
      ],
      0.06,
      IVORY,
      near,
    );
    f.line(
      [
        [x - 0.01, y + 0.11, 0.8],
        [x - 0.005, y - 0.01, 1],
        [x + 0.05, y - 0.025, 1.1],
        [x + 0.11, y - 0.005, 0.9],
        [x + 0.115, y + 0.11, 0.7],
      ],
      0.012,
      near + 0.06,
    );
    f.line(
      [
        [x - 0.01, y + 0.11, 0.6],
        [x + 0.05, y + 0.095, 1],
        [x + 0.115, y + 0.11, 0.6],
      ],
      0.01,
      near + 0.06,
    );
    f.line(
      [
        [x + 0.115, y + 0.08, 0.8],
        [x + 0.165, y + 0.05, 1],
        [x + 0.115, y + 0.01, 0.6],
      ],
      0.012,
      near + 0.06,
    );
    const s = Math.sin(t * 2.1) * 0.025;
    f.line(
      [
        [x + 0.04, y + 0.15, 0.5],
        [x + 0.02 - s, y + 0.21, 1],
        [x + 0.07 + s, y + 0.27, 0.8],
        [x + 0.04, y + 0.34, 0.3],
      ],
      0.014,
      near,
      { load: 0.55, tone: 0.6, kind: SWELL },
    );
  }
  if (what === 'stick')
    f.line(
      [
        [x - 0.05, y - 0.06, 1],
        [x + 0.2, y + 0.3, 0.8],
        [x + 0.36, y + 0.52, 0.5],
      ],
      0.016,
      near,
    );
  if (what === 'match') {
    f.line(
      [
        [x - 0.06, y - 0.03, 1],
        [x + 0.3, y + 0.1, 0.9],
        [x + 0.62, y + 0.2, 0.7],
      ],
      0.014,
      near,
    );
    const s = Math.sin(t * 19) * 0.03;
    f.fill(
      [
        [x + 0.63, y + 0.2, 1],
        [x + 0.65 + s, y + 0.34, 0.3],
      ],
      0.045,
      FLAME,
      near + 0.04,
      { sooty: 0 },
    );
    f.line(
      [
        [x + 0.6, y + 0.2, 0.6],
        [x + 0.62 + s, y + 0.36, 0.3],
      ],
      0.012,
      near + 0.08,
    );
  }
  if (what === 'paddle') {
    const s = Math.sin(t * 1.8) * 0.14;
    f.line(
      [
        [x - 0.1 - s * 0.4, y + 0.3, 1],
        [x, y, 1],
        [x + 0.16 + s, y - 0.5, 1],
      ],
      0.018,
      near,
    );
    f.fill(
      [
        [x + 0.12 + s * 0.8, y - 0.36],
        [x + 0.18 + s, y - 0.54],
      ],
      0.04,
      RUST,
      near,
    );
  }
}

// how: 'sit', 'walk' or 'lie'. tail: how far it swings; ears: how far they fly up; brings: something in the mouth
export function fetch(pad, o) {
  const f = new Figure(pad, { seed: 8, id: 20, ...o });
  const { how = 'sit', eyes = 'open', look, tilt = 0, tail = 0, ears = 0, step = 0, brings } = o;
  const s = Math.sin(step * 6.283);
  let [hx, hy] = [0, 0]; // where the head goes
  if (how === 'sit') {
    f.fill('.02,.48,.92 -.06,.34,1.08 -.16,.19,1.12', 0.135, IVORY, 0.08);
    f.fill('-.19,.17 -.11,.15', 0.125, TEAL, 0.14);
    f.fill('-.185,.165 -.115,.165', 0.02, IVORY, 0.2);
    f.fill('-.15,.2 -.15,.13', 0.02, IVORY, 0.21);
    f.fill('-.12,.045 .02,.04', 0.04, IVORY, 0.18);
    f.fill('.08,.42 .11,.05', 0.042, IVORY, 0.17);
    f.fill('.1,.035 .17,.035', 0.036, TEAL, 0.2);
    f.line('-.09,.52,.4 -.2,.42,.9 -.31,.25,1.3 -.32,.1,1.4 -.22,.02,.8', 0.018, 0.26);
    f.line('.15,.44,.5 .155,.28,1 .16,.08,.9 .215,.02,1.3', 0.015, 0.26);
    f.line('.045,.3,.6 .06,.15,1 .065,.03,1.2', 0.012, 0.26);
    f.line('-.17,.0,.7 -.03,-.01,1.3 .06,.02,.7', 0.014, 0.26);
  } else if (how === 'walk') {
    [hx, hy] = [0.24, 0.02 + Math.abs(s) * 0.02];
    for (const [x, k] of [
      [-0.24, s],
      [-0.16, -s],
      [0.14, -s],
      [0.22, s],
    ]) {
      f.fill(
        [
          [x, 0.26],
          [x + k * 0.07, 0.05 + Math.max(0, k) * 0.03],
        ],
        0.036,
        x < -0.2 || x > 0.2 ? IVORY : TEAL,
        0.04,
      );
      f.line(
        [
          [x + 0.03, 0.24, 0.6],
          [x + k * 0.07 + 0.035, 0.05, 1],
          [x + k * 0.07 + 0.07, 0.015, 1.2],
        ],
        0.013,
        0.12,
      );
    }
    f.fill('-.2,.34 .18,.36', 0.115, IVORY, 0.1);
    f.fill('-.21,.32 -.17,.32', 0.08, TEAL, 0.16);
    f.line('.16,.47,.5 -.05,.46,.9 -.25,.44,1 -.32,.33,1.1 -.27,.23,.6', 0.017, 0.24);
    f.line('-.12,.235,.5 .04,.225,1.2 .2,.24,.6', 0.016, 0.24);
  } else {
    [hx, hy] = [0.12, -0.36];
    f.fill('-.3,.1,.9 -.1,.13,1.1 .12,.12,1', 0.11, IVORY, 0.08);
    f.fill('-.28,.09 -.22,.08', 0.085, TEAL, 0.14);
    f.fill('.1,.035 .3,.03', 0.036, IVORY, 0.16);
    f.line('-.4,.03,.6 -.4,.16,1.1 -.24,.24,1 -.02,.25,.7', 0.017, 0.24);
    f.line('-.36,.0,.8 -.1,-.01,1.3 .2,.0,.8 .34,.02,1', 0.015, 0.24);
  }
  // the tail is a bent wire with a pale tip
  const root = how === 'lie' ? [-0.38, 0.08] : how === 'walk' ? [-0.3, 0.38] : [-0.31, 0.1];
  f.turned(tail, ...root, () => {
    const [x, y] = root;
    f.line(
      [
        [x, y, 1.1],
        [x - 0.11, y + 0.08, 0.9],
        [x - 0.08, y + 0.18, 0.8],
        [x - 0.19, y + 0.29, 0.9],
      ],
      0.018,
      0.06,
      { dye: f.sooty ? SOOT : TEAL },
    );
    f.fill(
      [
        [x - 0.2, y + 0.3],
        [x - 0.225, y + 0.345],
      ],
      0.032,
      IVORY,
      0.08,
    );
    f.line(
      [
        [x - 0.24, y + 0.28, 0.7],
        [x - 0.265, y + 0.35, 1],
        [x - 0.21, y + 0.385, 0.7],
      ],
      0.01,
      0.12,
    );
  });
  // the head, turned to us: a round box with a window, a nose in front, and an ear on each side
  const at = (text) => read(text).map(([x, y, p]) => [x + hx, y + hy, p]);
  f.turned(tilt, hx + 0.03, hy + 0.5, () => {
    f.fill(at('-.07,.52 .05,.5 .15,.52'), 0.032, ORANGE, 0.24);
    f.fill(at('-.07,.71 .12,.71'), 0.175, IVORY, 0.28);
    f.fill(at('-.07,.735 .14,.735'), 0.105, SCREEN, 0.36);
    f.eyes(eyes, [hx + 0.035, hy + 0.74], 0.07, 0.03, 0.42, look);
    f.fill(at('.05,.6 .13,.595'), 0.058, IVORY, 0.4);
    f.fill(at('.12,.635 .15,.635'), 0.027, SCREEN, 0.46);
    f.line(at('-.18,.6,.5 -.08,.535,1 .06,.52,1.2 .19,.56,1 .25,.65,.6'), 0.016, 0.44);
    f.line(at('-.2,.8,.6 -.08,.885,1 .1,.895,.9 .24,.83,.8 .275,.72,.5'), 0.015, 0.44);
    f.line(at('.04,.565,.6 .1,.55,1 .16,.575,.6'), 0.01, 0.48);
    for (const k of [-1, 1])
      f.turned(k * ears, hx + 0.03 + k * 0.17, hy + 0.84, () => {
        const ear = (text) => read(text).map(([x, y, p]) => [hx + 0.03 + k * x, hy + y, p]);
        f.fill(ear('.15,.855,.6 .235,.79,1.15 .26,.66,1.2 .24,.56,.6'), 0.06, TEAL, 0.38);
        f.line(ear('.14,.89,.7 .27,.84,1.2 .325,.68,1 .26,.52,.7'), 0.016, 0.45);
      });
    f.line(at('.02,.89,1 .035,.965,.8'), 0.014, 0.44);
    f.fill(at('.02,.99 .055,.995'), 0.034, ORANGE, 0.46);
    if (brings) brings(f, hx + 0.13, hy + 0.57);
  });
}

// someone from the valley under a wide straw hat, eight strokes. how far through a step, which way, and what they carry on a pole
export function villager(
  pad,
  { at, size, flip = 1, seed = 1, step = 0, bow = 0, coat = '#3f6478', pole = false },
) {
  const f = new Figure(pad, { at, size, flip, seed, id: 60 + ((seed * 40) | 0) });
  const s = Math.sin(step * 6.283);
  const cloth = pigment(coat);
  f.line(
    [
      [-0.03, 0.4],
      [-0.05 - s * 0.09, 0.02, 0.8],
    ],
    0.03,
    0.02,
  );
  f.line(
    [
      [0.03, 0.4],
      [0.05 + s * 0.09, 0.02, 0.8],
    ],
    0.03,
    0.03,
  );
  f.turned(-bow, 0, 0.4, () => {
    f.fill('0,.68,.7 .0,.36,1.1', 0.12, cloth, 0.05);
    f.line('-.09,.7,.5 -.14,.5,1 -.12,.3,1.1 .1,.29,.8', 0.017, 0.12);
    f.line(
      [
        [0.06, 0.66, 0.7],
        [0.15, 0.52, 1],
        [0.24, 0.46 + s * 0.04, 0.5],
      ],
      0.028,
      0.12,
      { dye: cloth },
    );
    if (pole) {
      f.line('-.5,.7,.5 0,.76,1 .5,.7,.5', 0.014, 0.14);
      for (const k of [-0.48, 0.48]) {
        f.line(
          [
            [k, 0.7, 0.6],
            [k, 0.4, 0.6],
          ],
          0.008,
          0.14,
        );
        f.fill(
          [
            [k - 0.07, 0.33],
            [k + 0.07, 0.33],
          ],
          0.065,
          CREAM,
          0.14,
        );
        f.line(
          [
            [k - 0.12, 0.4, 0.6],
            [k, 0.25, 1.2],
            [k + 0.12, 0.4, 0.6],
          ],
          0.012,
          0.18,
        );
      }
    }
    f.fill('-.17,.8,.5 0,.89,1 .17,.8,.5', 0.06, CREAM, 0.16);
    f.line('-.22,.77,.6 -.02,.955,1.2 .22,.775,.6', 0.018, 0.2, { kind: TAPER });
    f.line('-.23,.77,.7 0,.745,1.1 .23,.775,.7', 0.014, 0.2);
  });
}
