/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot, painted by the same hand: a square on a square, orange earth, a window scraped white, two black eyes. His
// legs stand still. It is his arms that were painted eight times: one waves, one reaches for the fuse.
import { curve } from '../hand/sheet.js';

const { sin, cos, PI } = Math;
const box = (cx, cy, w, h, r = 0.03) => {
  const [a, b] = [w / 2, h / 2];
  return curve(
    [
      [cx - a, cy - b + r],
      [cx - a * 1.02, cy],
      [cx - a, cy + b - r],
      [cx - a + r, cy + b],
      [cx, cy + b * 1.03],
      [cx + a - r, cy + b],
      [cx + a, cy + b - r],
      [cx + a * 1.03, cy],
      [cx + a, cy - b + r],
      [cx + a - r, cy - b],
      [cx, cy - b * 1.02],
      [cx - a + r, cy - b],
    ],
    4,
    true,
  );
};
const [BODY, HEAD, PANE] = [
  box(0, 0.36, 0.46, 0.36),
  box(0, 0.735, 0.44, 0.3),
  box(-0.02, 0.735, 0.32, 0.17),
];
const foot = (b) =>
  curve(
    [
      [b - 0.075, 0],
      [b - 0.07, 0.055],
      [b, 0.075],
      [b + 0.075, 0.05],
      [b + 0.08, 0],
    ],
    5,
    true,
  );
// an arm from the shoulder: a and b are the angles of its two halves, from straight down
const arm = (side, a, b) => {
  const from = [side * 0.235, 0.47];
  const elbow = [from[0] + sin(a) * 0.18, from[1] - cos(a) * 0.18];
  return { from, elbow, hand: [elbow[0] + sin(b) * 0.17, elbow[1] - cos(b) * 0.17], way: [sin(b), -cos(b)] };
};
function drawArm(coal, side, a, b) {
  const { from, elbow, hand, way } = arm(side, a, b);
  coal.line(curve([from, elbow, hand]), 0.044, (u) => 1.02 - 0.2 * sin(u * 9) ** 2);
  for (const d of [-0.55, 0, 0.55])
    coal.line(
      [hand, [hand[0] + way[0] * 0.075 - way[1] * d * 0.09, hand[1] + way[1] * 0.075 + way[0] * d * 0.09]],
      0.027,
    );
}
// his shape, for paint that is blown past him
export const shape = (a = [-2.3, -2.7], b = [2.2, 2.6]) => {
  const thick = ([x, y], [z, w], t) => {
    const d = Math.hypot(z - x, w - y) || 1;
    const [n, m] = [(-(w - y) / d) * t, ((z - x) / d) * t];
    return [
      [x + n, y + m],
      [z + n, w + m],
      [z - n, w - m],
      [x - n, y - m],
    ];
  };
  const arms = [arm(-1, ...a), arm(1, ...b)].flatMap(({ from, elbow, hand, way }) => [
    thick(from, elbow, 0.026),
    thick(elbow, hand, 0.024),
    ...[-0.55, 0, 0.55].map((d) =>
      thick(
        hand,
        [hand[0] + way[0] * 0.08 - way[1] * d * 0.1, hand[1] + way[1] * 0.08 + way[0] * d * 0.1],
        0.015,
      ),
    ),
  ]);
  const legs = [-1, 1].flatMap((s) => [thick([s * 0.12, 0.2], [s * 0.15, 0.05], 0.03), foot(s * 0.15)]);
  return [
    BODY,
    HEAD,
    thick([0, 0.52], [0, 0.6], 0.05),
    thick([0.05, 0.87], [0.1, 1.02], 0.014),
    curve(
      [
        [0.05, 1.05],
        [0.1, 1.1],
        [0.15, 1.05],
        [0.1, 1],
      ],
      5,
      true,
    ),
    ...arms,
    ...legs,
  ];
};
export const botch = {
  box: [-0.62, -0.04, 1.24, 1.2],
  legs: [],
  over: 0, // his arms pass in front of him
  bulge: [
    [0, 0.38, 0.36, 0.3, 1.3],
    [0, 0.74, 0.32, 0.24, 1.3],
  ],
  moving({ coal }, t) {
    const wave = sin(t * 2 * PI);
    drawArm(coal, -1, -1.72 + wave * 0.05, -1.74 + wave * 0.12);
    drawArm(coal, 1, 2.25 + wave * 0.12, 2.75 + wave * 0.42);
  },
  body({ red, coal, pale }) {
    for (const [i, side] of [-1, 1].entries()) {
      const [a, b] = [side * 0.12, side * 0.13 + (i ? 0.03 : -0.02)];
      coal.line(
        [
          [a, 0.2],
          [b, 0.05],
        ],
        0.05,
        () => 1,
      );
      coal.fill(foot(b), 0.98, 0.006);
    }
    coal.line(
      [
        [0, 0.53],
        [0, 0.6],
      ],
      0.07,
      () => 0.95,
    );
    red.blow(BODY, 0.9, 0.05, 500);
    red.blow(HEAD, 0.9, 0.05, 500);
    coal.line(BODY.slice(0, 40), 0.03, (u) => 0.75 + 0.4 * sin(u * 9) ** 2);
    coal.line(HEAD.slice(6, 47), 0.032, (u) => 0.75 + 0.4 * sin(u * 8 + 1) ** 2);
    // a door in his belly, open a finger wide
    coal.line(
      [
        [-0.1, 0.28],
        [-0.105, 0.44],
        [0.08, 0.445],
        [0.085, 0.28],
      ],
      0.02,
      () => 0.75,
    );
    coal.fill(
      curve(
        [
          [0.05, 0.35],
          [0.065, 0.365],
          [0.08, 0.35],
          [0.065, 0.335],
        ],
        4,
        true,
      ),
      1,
      0.003,
    );
    red.clear(PANE, 0, 0.006);
    pale.fill(PANE, 1, 0.008);
    coal.line([...PANE, PANE[0]], 0.017, (u) => 0.6 + 0.35 * sin(u * 12));
    for (const e of [-0.1, 0.03])
      coal.fill(
        curve(
          [
            [e - 0.028, 0.74],
            [e, 0.785],
            [e + 0.028, 0.74],
            [e, 0.69],
          ],
          6,
          true,
        ),
        1,
        0.004,
      );
    // what he hears with, and the bolts at the side of his head
    coal.line(
      curve([
        [0.05, 0.885],
        [0.06, 0.96],
        [0.1, 1.02],
      ]),
      0.02,
      () => 0.95,
    );
    red.blow(
      curve(
        [
          [0.05, 1.05],
          [0.1, 1.1],
          [0.15, 1.05],
          [0.1, 1],
        ],
        5,
        true,
      ),
      1,
      0.03,
      80,
    );
    for (const side of [-1, 1]) coal.fill(box(side * 0.245, 0.735, 0.045, 0.1, 0.012), 0.95, 0.005);
  },
};
