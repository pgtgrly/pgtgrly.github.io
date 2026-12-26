/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, engraved and coloured by hand like the rest of the map: Fetch, loose on the ice, and Botch, rowing after him.
import { TAU } from '../kit/shape.js';

const NAVY = '#17325f',
  BLUE = '#3f93b8',
  PALE = '#f3f1e2',
  GOLD = '#f2b233',
  MINT = '#bdf0dc',
  ORANGE = '#e8692c',
  WOOD = '#b9824a';
const box = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;

// four pictures of Fetch and one of Botch. x: the canvas; cell, path, hatch: the engraver's tools from stamps.js
export function crew(x, { cell, path, hatch }) {
  const oval = (cx, cy, rx, ry, fill, w = 5, turn = 0) => {
    x.save();
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, turn, 0, TAU);
    x.fillStyle = fill;
    x.fill();
    x.lineWidth = w;
    if (w) x.stroke();
    x.restore();
  };
  // a round limb: a thick dark line with a coloured one inside
  const limb = (d, w, fill) => {
    const p = new Path2D(d);
    x.save();
    x.lineWidth = w + 9;
    x.stroke(p);
    x.strokeStyle = fill;
    x.lineWidth = w;
    x.stroke(p);
    x.restore();
  };
  const glad = (cx, y, r, pig) => {
    x.save();
    x.strokeStyle = pig;
    x.lineWidth = 5;
    x.beginPath();
    x.arc(cx, y, r, Math.PI, TAU);
    x.stroke();
    x.restore();
  };
  const dog = (n, { turn = 0, y = 0, ear = 0.1, wag = 0, paw = 0, shut = false }) =>
    cell(n, () => {
      x.translate(124, 140 + y);
      x.rotate(turn);
      x.strokeStyle = NAVY;
      x.lineWidth = 5;
      limb(`M42 62Q${78 + wag} 58 ${76 + wag} ${16 - Math.abs(wag) * 0.4}`, 10, BLUE);
      oval(0, 58, 54, 32, PALE);
      for (const s of [-1, 1]) oval(s * 48, 84, 21, 10, BLUE);
      path('M-36 10C-44 40 -38 78 0 80C38 78 44 40 36 10Z', PALE, 5);
      hatch('M-36 10C-44 40 -38 78 0 80C-26 66 -30 40 -24 10Z', 5, 0.3, 1.4, NAVY, -80, 40);
      for (const s of [-1, 1]) {
        const up = s > 0 ? paw : 0;
        limb(`M${s * 16} 34L${s * (17 + up * 0.4)} ${80 - up}`, 17, PALE);
        oval(s * (18 + up * 0.45), 86 - up, 16, 9, BLUE);
      }
      path(box(-36, -6, 72, 15, 6), GOLD, 4);
      oval(0, 13, 8, 8, GOLD, 4);
      x.save();
      x.lineWidth = 5;
      path('M8 -86Q10 -100 16 -104');
      oval(18, -108, 7, 7, GOLD, 4);
      x.restore();
      path(box(-58, -88, 116, 84, 26), PALE, 5);
      path(box(-42, -76, 84, 44, 12), NAVY, 0);
      for (const s of [-1, 1]) {
        if (shut) glad(s * 18, -50, 9, MINT);
        else path(box(s * 18 - 5, -66, 10, 24, 5), MINT, 0);
        x.save();
        x.translate(s * 54, -78);
        x.rotate(-s * ear);
        x.scale(s, 1);
        path('M-6 -4C18 -10 30 14 26 48C22 62 4 60 0 42Z', BLUE, 5);
        x.restore();
      }
      oval(0, -19, 27, 17, PALE, 4);
      oval(0, -26, 10, 7, NAVY, 0);
      path('M0 -20v6M-9 -10Q0 -4 9 -10', null, 3);
    });
  dog('stand', {});
  dog('step', { turn: 0.06, y: -2, ear: 0.3, wag: 16, paw: 18 });
  dog('slide', { turn: 1.3, y: 12, ear: 1.5, wag: 10, shut: true });
  dog('cheer', { turn: -0.08, y: -10, ear: 1.1, wag: 18, paw: 26, shut: true });
  cell('row', () => {
    x.translate(128, 128);
    x.strokeStyle = NAVY;
    x.lineWidth = 5;
    // Botch, who is a set with arms
    path(box(-34, 14, 68, 60, 16), ORANGE, 5);
    path('M-4 -86Q-2 -104 14 -108');
    path(box(10, -116, 13, 13, 3), GOLD, 4);
    for (const s of [-1, 1]) path(box(s * 60 - 7, -54, 14, 30, 5), GOLD, 4);
    path(box(-56, -84, 112, 86, 22), ORANGE, 5);
    hatch(box(-54, -22, 108, 23, 10), 5, 0.3, 1.4, NAVY, -130, 60);
    path(box(-40, -70, 80, 46, 10), NAVY, 0);
    for (const s of [-1, 1]) path(box(s * 17 - 5, -60, 10, 25, 4), PALE, 0);
    // the boat, and the oars he has
    path('M-98 48C-60 66 60 66 98 48C92 84 70 104 40 104L-40 104C-70 104 -92 84 -98 48Z', WOOD, 5);
    hatch(
      'M-98 48C-60 66 60 66 98 48C92 84 70 104 40 104L-40 104C-70 104 -92 84 -98 48Z',
      6,
      0.5,
      1.6,
      NAVY,
      -200,
      100,
    );
    path('M-94 66C-58 80 58 80 94 66', null, 3);
    for (const s of [-1, 1]) {
      limb(`M${s * 34} 28Q${s * 62} 24 ${s * 60} 46`, 12, ORANGE);
      limb(`M${s * 44} 34L${s * 104} 88`, 4, PALE);
      oval(s * 108, 92, 15, 8, PALE, 4, s * 0.75);
    }
    x.strokeStyle = BLUE;
    path('M-120 112Q-100 104 -80 112T-40 112T0 112T40 112T80 112T120 112', null, 4);
  });
}
