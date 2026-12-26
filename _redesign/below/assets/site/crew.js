/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch with his lamp, and Fetch in front of him, in the same ink as everything else but in colours of their own.
// They stand on y = 0 and look to the right. Botch is about 1.2 high.
import { box, ring, through, trace } from './curve.js';
import { Pen } from './pen.js';

const { PI } = Math;
const ORANGE = [
  [24, 13, 20],
  [150, 52, 26],
  [238, 112, 42],
  [255, 206, 128],
];
const IVORY = [
  [24, 16, 24],
  [140, 116, 104],
  [232, 215, 184],
  [255, 250, 232],
];
const TEAL = [
  [16, 16, 28],
  [16, 66, 74],
  [38, 126, 124],
  [158, 226, 204],
];
const DARK = [
  [14, 11, 20],
  [20, 20, 36],
  [42, 48, 70],
  [150, 170, 190],
];
const FLAME = [
  [60, 20, 10],
  [255, 176, 66],
  [255, 224, 130],
  [255, 250, 220],
];
const MINT = [
  [180, 240, 190],
  [200, 250, 205],
  [222, 255, 220],
  [245, 255, 240],
];

class Colours extends Pen {
  ramp = ORANGE;
  use(ramp) {
    this.ramp = ramp;
    return this;
  }
  paint(tone, lit, glow, a = 1) {
    const t = Math.max(0, Math.min(1, tone)) * 3;
    const i = Math.min(2, Math.floor(t));
    const [p, q] = [this.ramp[i], this.ramp[i + 1]];
    return `rgba(${p.map((v, k) => Math.round(v + (q[k] - v) * (t - i))).join(',')},${a})`;
  }
}

const rounded = (x, y, w, h, r) =>
  trace(x + r, y)
    .to(x + w - r, y)
    .bend(x + w, y, x + w, y + r)
    .to(x + w, y + h - r)
    .bend(x + w, y + h, x + w - r, y + h)
    .to(x + r, y + h)
    .bend(x, y + h, x, y + h - r)
    .to(x, y + r)
    .bend(x, y, x + r, y).p;
const limb = (p, pts, w, ramp, tone = 0.55) => {
  const line = through(pts);
  p.use(ramp);
  p.ink(line, w + 0.03, { from: 1, till: 1 });
  p.ink(line, w, { from: 1, till: 1, tone });
  p.ink(
    line.map(([x, y]) => [x + w * 0.16, y - w * 0.2]),
    w * 0.28,
    { from: 0.4, till: 0.4, tone: 0.95, a: 0.7 },
  );
};
const ground = (p, x, r) =>
  [1, 0.8, 0.6].forEach((k) => p.use(DARK).blot(ring(x, 0.01, r * k, 0.055 * k), 0, { a: 0.2 }));
const eyes = (p, x, y, w, h, gap, blink) => {
  p.use(MINT);
  for (const k of [0, 1])
    p.blot(
      rounded(
        x + k * gap,
        y + (h * blink) / 2,
        w,
        Math.max(0.012, h * (1 - blink)),
        Math.min(w, h * (1 - blink)) * 0.35,
      ),
      0,
      { tone: 0.7 },
    );
};

// step: where his feet are, look: up or down, lift: the lamp, reach: his other hand (0 to 1, up), duck: how small he makes himself, sit
export const botch = ({ step = 0, blink = 0, look = 0, lift = 0, reach = 0, duck = 0, sit = 0 } = {}) => ({
  colour: true,
  box: [-0.75, -1.75, 1.15, 0.1],
  pen: Colours,
  draw(p) {
    if (!sit) ground(p, 0.02, 0.4);
    p.at(0, sit * 0.16, 0, () => this.stand(p), 1 + duck * 0.12, 1 - duck * 0.3);
  },
  stand(p) {
    const s = Math.sin(step);
    const bob = Math.abs(Math.cos(step)) * 0.02;
    const [out, up] = [sit * 0.24, sit * 0.1];
    limb(
      p,
      [
        [-0.1, -0.24],
        [-0.1 - s * 0.05 + out, -0.12 - up],
        [-0.1 - s * 0.1 + out, -0.06 - up * 0.4],
      ],
      0.11,
      ORANGE,
      0.42,
    );
    limb(
      p,
      [
        [0.09, -0.24],
        [0.09 + s * 0.05 + out, -0.12 - up],
        [0.09 + s * 0.1 + out, -0.06 - up * 0.4],
      ],
      0.11,
      ORANGE,
    );
    p.use(ORANGE);
    for (const [x, t] of [
      [-0.09 - s * 0.1 + out * 1.3, 0.44],
      [0.11 + s * 0.1 + out * 1.3, 0.58],
    ])
      p.solid(
        trace(x - 0.11, 0)
          .bend(x - 0.11, -0.12, x + 0.02, -0.12)
          .bend(x + 0.16, -0.1, x + 0.16, 0)
          .to(x - 0.11, 0).p,
        { tone: t, deep: 0.02, line: 0.018 },
      );
    p.at(0, -bob, 0, () => {
      if (reach < 0.5)
        limb(
          p,
          [
            [-0.15, -0.48],
            [-0.27, -0.38],
            [-0.24, -0.27],
          ],
          0.085,
          ORANGE,
          0.42,
        );
      p.use(ORANGE).solid(
        trace(-0.13, -0.6)
          .bend(-0.27, -0.36, -0.2, -0.2)
          .bend(0, -0.13, 0.2, -0.2)
          .bend(0.27, -0.36, 0.13, -0.6)
          .to(-0.13, -0.6).p,
        { tone: 0.66, foot: 0.4, deep: 0.05, line: 0.022, ticks: 1 },
      );
      p.use(IVORY).solid(ring(0.05, -0.35, 0.115, 0.13), { tone: 0.8, foot: 0.6, deep: 0.025, line: 0.013 });
      p.use(MINT).blot(rounded(0.035, -0.39, 0.035, 0.07, 0.015), 0, { tone: 0.5 });
      p.use(DARK).solid(box(-0.08, -0.66, 0.16, 0.08), { tone: 0.5, deep: 0.02, line: 0.014 });
      // the head
      p.at(0, -0.62, -0.05 + look * 0.08, () => {
        const mast = through([
          [-0.12, -0.5],
          [-0.15, -0.64],
          [-0.08, -0.74],
          [-0.14, -0.88],
        ]);
        p.use(DARK)
          .ink(mast, 0.045, { from: 1, till: 0.8 })
          .ink(mast, 0.018, { from: 1, till: 0.8, tone: 0.8 });
        p.at(-0.145, -0.92, -0.22, () =>
          p
            .use(ORANGE)
            .solid(box(-0.05, -0.05, 0.1, 0.1), { tone: 0.95, foot: 0.7, deep: 0.02, line: 0.016 }),
        );
        p.use(ORANGE).solid(rounded(-0.35, -0.53, 0.7, 0.55, 0.2), {
          tone: 0.72,
          foot: 0.42,
          deep: 0.075,
          line: 0.028,
          ticks: 1.3,
        });
        p.solid(ring(-0.33, -0.24, 0.1, 0.12), { tone: 0.62, deep: 0.03, line: 0.02 });
        p.solid(ring(-0.345, -0.24, 0.045, 0.055), { tone: 0.92, deep: 0.01, line: 0.012 });
        p.use(DARK).solid(rounded(-0.18, -0.43, 0.49, 0.35, 0.1), {
          tone: 0.24,
          foot: 0.12,
          deep: -0.03,
          shade: 0.4,
          line: 0.02,
          rim: 0,
        });
        eyes(p, -0.03 + look * 0.03, -0.36, 0.075, 0.2, 0.17, blink);
        p.use(DARK).ink(trace(0.12, -0.4).bend(0.26, -0.4, 0.27, -0.3).p, 0.018, { tone: 0.9, a: 0.5 });
      });
      if (reach >= 0.5) {
        limb(
          p,
          [
            [-0.17, -0.5],
            [-0.42, -0.62],
            [-0.46, -0.74 - reach * 0.34],
          ],
          0.085,
          ORANGE,
          0.55,
        );
        p.use(ORANGE).solid(ring(-0.46, -0.78 - reach * 0.34, 0.062), { tone: 0.8, deep: 0.02, line: 0.016 });
      }
      // the arm and the lamp on its stick
      const hand = [0.36, -0.46 - lift];
      p.at(hand[0], hand[1], 0.06, () => {
        const end = p
          .use(DARK)
          .hook(-0.06, 0.45, -PI / 2, 1.55, 1, {
            w: 0.042,
            wind: 0.5,
            lean: 0.06,
            tight: 6,
            tone: 0.5,
            line: 0.012,
            drop: 0.5,
          })
          .at(-1);
        p.ink(
          [
            [end[0], end[1]],
            [end[0], end[1] + 0.06],
          ],
          0.018,
          { from: 1, till: 1 },
        );
        p.at(end[0], end[1] + 0.05, 0, () => {
          p.use(DARK).solid(trace(-0.03, 0).to(-0.1, 0.06).to(0.1, 0.06).to(0.03, 0).to(-0.03, 0).p, {
            tone: 0.6,
            deep: 0.01,
            line: 0.012,
          });
          p.use(FLAME).solid(
            trace(-0.085, 0.06)
              .bend(-0.11, 0.16, -0.06, 0.24)
              .to(0.06, 0.24)
              .bend(0.11, 0.16, 0.085, 0.06)
              .to(-0.085, 0.06).p,
            { tone: 0.9, foot: 0.7, shade: 0, rim: 0, line: 0.014 },
          );
          p.use(DARK).solid(box(-0.07, 0.24, 0.14, 0.03), { tone: 0.5, deep: 0.01, line: 0.012 });
        });
      });
      limb(p, [[0.14, -0.5], [0.25, -0.41], hand], 0.085, ORANGE, 0.62);
      p.use(ORANGE).solid(ring(...hand, 0.062), { tone: 0.8, deep: 0.02, line: 0.016 });
    });
  },
});

// dig: 1 and -1 are the two halves of digging, sit: 1 sits up
export const fetch = ({ step = 0, blink = 0, tail = 0, look = 0, dig = 0, sit = 0, duck = 0 } = {}) => ({
  colour: true,
  box: [-0.95, -1.3, 0.85, 0.16],
  pen: Colours,
  draw(p) {
    ground(p, 0, 0.5);
    if (sit) p.at(-0.2, 0.02, -0.42, () => p.at(0.2, 0.1, 0, () => this.stand(p)));
    else if (dig) p.at(-0.25, -0.02, 0.2, () => p.at(0.25, 0.02, 0, () => this.stand(p)));
    else p.at(0, 0, 0, () => this.stand(p), 1 + duck * 0.14, 1 - duck * 0.34);
  },
  stand(p) {
    const s = Math.sin(step);
    p.use(TEAL).hook(-0.34, -0.42, PI + 0.95 + tail * 0.12, 0.62, 1, {
      w: 0.042,
      wind: 0.75,
      lean: 0.35,
      tone: 0.55,
      line: 0.012,
      drop: 0,
    });
    const leg = (x, k, far) => {
      const f = far ? 0.36 : 0.66;
      limb(
        p,
        [
          [x, -0.3],
          [x - 0.03 + k * 0.05, -0.17],
          [x + k * 0.1, -0.05],
        ],
        0.07,
        IVORY,
        f,
      );
      p.use(IVORY).solid(
        trace(x + k * 0.1 - 0.05, 0)
          .bend(x + k * 0.1 - 0.05, -0.075, x + k * 0.1 + 0.02, -0.075)
          .bend(x + k * 0.1 + 0.1, -0.065, x + k * 0.1 + 0.1, 0)
          .to(x + k * 0.1 - 0.05, 0).p,
        { tone: f, deep: 0.015, line: 0.015 },
      );
    };
    const paw = dig * 1.6;
    leg(-0.2, dig ? 0 : s, true);
    leg(0.2, dig ? -paw : -s, true);
    p.use(TEAL).solid(
      trace(-0.36, -0.36)
        .bend(-0.34, -0.22, -0.1, -0.23)
        .to(0.16, -0.23)
        .bend(0.3, -0.26, 0.28, -0.46)
        .to(-0.3, -0.48)
        .bend(-0.37, -0.46, -0.36, -0.36).p,
      { tone: 0.5, foot: 0.3, deep: 0.04, line: 0.022, ticks: 1 },
    );
    p.use(IVORY).solid(
      trace(-0.36, -0.4)
        .bend(-0.34, -0.56, -0.12, -0.55)
        .to(0.12, -0.55)
        .bend(0.32, -0.56, 0.3, -0.42)
        .bend(0, -0.33, -0.36, -0.4).p,
      { tone: 0.8, foot: 0.6, deep: 0.03, line: 0.022 },
    );
    leg(-0.29, dig ? 0 : -s, false);
    leg(0.24, dig ? paw : s, false);
    p.use(IVORY).solid(ring(-0.25, -0.35, 0.1, 0.1), { tone: 0.76, deep: 0.02, line: 0.016 });
    p.use(TEAL)
      .ink(
        [
          [-0.25, -0.4],
          [-0.25, -0.3],
        ],
        0.026,
        { from: 1, till: 1, tone: 0.4 },
      )
      .ink(
        [
          [-0.3, -0.35],
          [-0.2, -0.35],
        ],
        0.026,
        { from: 1, till: 1, tone: 0.4 },
      );
    limb(
      p,
      [
        [0.24, -0.46],
        [0.29, -0.56],
      ],
      0.12,
      TEAL,
      0.45,
    );
    p.use(ORANGE).ink(trace(0.18, -0.54).bend(0.28, -0.5, 0.37, -0.56).p, 0.055, {
      from: 1,
      till: 1,
      tone: 0.66,
    });
    p.at(0.29, -0.6, -0.16 - look * 0.2, () => {
      p.use(DARK).ink(
        through([
          [0.03, -0.26],
          [0.06, -0.33],
          [0.03, -0.38],
        ]),
        0.026,
        { from: 1, till: 1, tone: 0.3 },
      );
      p.use(ORANGE).solid(box(-0.005, -0.43, 0.065, 0.065), { tone: 0.95, deep: 0.01, line: 0.012 });
      p.use(IVORY).solid(
        trace(-0.17, -0.06)
          .bend(-0.19, -0.29, 0.02, -0.3)
          .bend(0.16, -0.3, 0.18, -0.17)
          .bend(0.3, -0.15, 0.36, -0.09)
          .bend(0.38, 0, 0.27, 0.03)
          .to(-0.03, 0.05)
          .bend(-0.16, 0.04, -0.17, -0.06).p,
        { tone: 0.84, foot: 0.58, deep: 0.035, line: 0.022, ticks: 1 },
      );
      p.use(DARK).solid(rounded(-0.03, -0.245, 0.2, 0.16, 0.05), {
        tone: 0.2,
        foot: 0.1,
        shade: 0,
        rim: 0,
        line: 0.014,
      });
      eyes(p, 0.025, -0.215, 0.036, 0.1, 0.075, blink);
      p.use(DARK).blot(ring(0.35, -0.09, 0.028, 0.022), 0, { tone: 0 });
      p.ink(trace(0.34, -0.03).bend(0.24, 0.0, 0.15, -0.03).p, 0.014);
      p.use(TEAL).solid(
        trace(-0.09, -0.27)
          .bend(-0.24, -0.27, -0.25, -0.06)
          .bend(-0.24, 0.06, -0.16, 0.04)
          .bend(-0.1, -0.02, -0.08, -0.12)
          .bend(-0.04, -0.22, -0.09, -0.27).p,
        { tone: 0.58, foot: 0.36, deep: 0.03, line: 0.018 },
      );
    });
  },
});
