/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The six letters of the name as they are sawn out of coloured plastic: wide, round and heavy, 1.66 by 2.5 inches.
const { PI } = Math;
const poly = (c, ...p) => {
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};
// the bowl that P and R share
const bowl = (c, leg) => {
  c.moveTo(0, 0);
  c.lineTo(0.85, 0);
  c.arc(0.85, 0.81, 0.81, -PI / 2, leg ? 0.95 : PI / 2);
  if (leg) {
    c.lineTo(1.72, 2.5);
    c.lineTo(1.08, 2.5);
    c.lineTo(0.66, 1.64);
  }
  c.lineTo(0.56, 1.62);
  c.lineTo(0.56, 2.5);
  c.lineTo(0, 2.5);
  c.closePath();
  c.moveTo(0.56, 0.56);
  c.lineTo(0.56, 1.06);
  c.lineTo(0.86, 1.06);
  c.arc(0.86, 0.81, 0.25, PI / 2, -PI / 2, true);
  c.closePath();
};
const FORMS = {
  P: (c) => bowl(c, false),
  R: (c) => bowl(c, true),
  A(c) {
    c.moveTo(0, 2.5);
    c.lineTo(0, 0.83);
    c.arc(0.83, 0.83, 0.83, PI, 0);
    c.lineTo(1.66, 2.5);
    c.lineTo(1.11, 2.5);
    c.lineTo(1.11, 1.92);
    c.lineTo(0.55, 1.92);
    c.lineTo(0.55, 2.5);
    c.closePath();
    c.moveTo(0.55, 1.42);
    c.lineTo(1.11, 1.42);
    c.lineTo(1.11, 0.83);
    c.arc(0.83, 0.83, 0.28, 0, PI, true);
    c.closePath();
  },
  N: (c) =>
    poly(
      c,
      [0, 0],
      [0.56, 0],
      [1.14, 1.3],
      [1.14, 0],
      [1.66, 0],
      [1.66, 2.5],
      [1.12, 2.5],
      [0.52, 1.18],
      [0.52, 2.5],
      [0, 2.5],
    ),
  V: (c) => poly(c, [-0.04, 0], [0.55, 0], [0.84, 1.52], [1.12, 0], [1.7, 0], [1.16, 2.5], [0.52, 2.5]),
  G(c) {
    c.moveTo(1.66, 0.92);
    c.lineTo(1.66, 0.83);
    c.arc(0.83, 0.83, 0.83, 0, PI, true);
    c.lineTo(0, 1.67);
    c.arc(0.83, 1.67, 0.83, PI, 0, true);
    c.lineTo(1.66, 1.2);
    c.lineTo(0.78, 1.2);
    c.lineTo(0.78, 1.62);
    c.lineTo(1.12, 1.62);
    c.lineTo(1.12, 1.67);
    c.arc(0.83, 1.67, 0.29, 0, PI);
    c.lineTo(0.54, 0.83);
    c.arc(0.83, 0.83, 0.29, PI, 0);
    c.lineTo(1.12, 0.92);
    c.closePath();
  },
};

// one letter with its middle at x, z; fat: how much wider all round
export function letter(c, name, x, z, fat = 0) {
  c.save();
  c.translate(x - 0.83, z - 1.25);
  c.beginPath();
  FORMS[name](c);
  c.fill('evenodd');
  c.lineJoin = 'round';
  c.lineWidth = 0.06 + fat * 2;
  c.stroke();
  c.restore();
}
