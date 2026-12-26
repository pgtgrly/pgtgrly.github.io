/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts an animal on its sheets: what always stays (trunk, neck, head) and eight positions of the legs, each painted anew.
import { Sheet, curve } from '../hand/sheet.js';
import { joints } from './gait.js';

export const POSES = 8;
// the front and the back outline of a leg. where: [which bone, how far down it, how far to the front, how far to the back]
export function limb(pts, where) {
  const dir = pts.slice(1).map((p, i) => {
    const [x, y] = [p[0] - pts[i][0], p[1] - pts[i][1]];
    const d = Math.hypot(x, y) || 1;
    return [x / d, y / d];
  });
  const [front, back] = [[], []];
  for (const [i, t, f, b] of where) {
    // near a joint it looks half way between the two bones
    const next = t > 0.75 && i < dir.length - 1 ? ((t - 0.75) / 0.25) * 0.5 : 0;
    const last = t < 0.25 && i > 0 ? ((0.25 - t) / 0.25) * 0.5 : 0;
    const o = next ? dir[i + 1] : last ? dir[i - 1] : dir[i];
    const m = next || last;
    const [x, y] = [dir[i][0] * (1 - m) + o[0] * m, dir[i][1] * (1 - m) + o[1] * m];
    const d = Math.hypot(x, y) || 1;
    const at = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    front.push([at[0] - (y / d) * f, at[1] + (x / d) * f]);
    back.push([at[0] + (y / d) * b, at[1] - (x / d) * b]);
  }
  return { front: curve(front, 5), back: curve(back, 5) };
}
// a hoof or a paw: small, with its toe to the front
function foot(sheets, [x, y], a, kind, size) {
  const [s, c] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
  const p = (u, v) => [x + (u * c + v * s) * size, y + (u * s - v * c) * size];
  if (kind === 'paw') {
    const pts = curve(
      [p(-0.03, -0.01), p(0.03, -0.02), p(0.072, 0.012), p(0.07, 0.04), p(-0.022, 0.042)],
      5,
      true,
    );
    sheets.red.fill(pts, 0.7, 0.005);
    for (const u of [0.03, 0.052, 0.07]) sheets.coal.line([p(u, 0.018), p(u + 0.006, 0.04)], 0.008);
    return pts;
  }
  const pts = [p(-0.026, 0), p(0.028, 0), p(0.05, 0.046), p(-0.012, 0.046)];
  sheets.coal.fill(pts, 0.62, 0.004);
  sheets.coal.line([p(0.03, 0.004), p(0.05, 0.044), p(-0.01, 0.046)], 0.01);
  return pts;
}
function leg(sheets, spec, l, t, i) {
  const { pts, sole } = joints(l.gait, t - l.when, l.from, l.bones, spec.swing);
  const { front, back } = limb(pts, l.where);
  const all = [...front, ...back.slice().reverse()];
  if (l.near) {
    // the far leg stops short of the near one: a strip of bare rock keeps them apart
    sheets.red.clear(all, 0.02);
    sheets.coal.clear(all, 0.026);
  }
  const from = Math.floor(front.length * l.cut); // above this it is trunk
  const much = (l.near ? 0.74 : 0.6) * (spec.wash ?? 1);
  // it grows out of the trunk: no colour at the hip, all of it where the leg stands alone
  const [a, b] = [
    sheets.red.px(...pts[0]),
    sheets.red.px((front[from][0] + back[from][0]) / 2, (front[from][1] + back[from][1]) / 2),
  ];
  const grow = sheets.red.x.createLinearGradient(...a, ...b);
  grow.addColorStop(0.1, '#fff0');
  grow.addColorStop(0.8, '#fff');
  sheets.red.fill(all, much, 0.0075, grow);
  foot(sheets, pts.at(-1), sole, spec.foot ?? 'hoof', spec.shoe ?? 1);
  // the black goes down the back of the leg only: hard at the joints, hardly there between them
  const line = back.slice(from);
  const skip = (((i * 5 + (l.near ? 0 : 3)) % 7) / 7) * 0.35;
  sheets.coal.line(line, 0.021 * (spec.stick ?? 1), (u) => {
    let near = 0;
    for (const j of l.press) near = Math.max(near, 1 - Math.min(1, Math.abs(u - j) / 0.17));
    return (l.near ? 0.32 : 0.16) + 0.85 * near - (Math.abs(u - 0.3 - skip) < 0.07 ? 0.5 : 0);
  });
}
// one moment of the stride, 0 to POSES - 1: { red, coal }
export function pose(spec, i, w) {
  const sheets = { red: new Sheet(w, spec.box, 40 + i), coal: new Sheet(w, spec.box, 60 + i) };
  const t = i / POSES;
  const legs = [...spec.legs].sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0));
  for (const l of legs) leg(sheets, spec, l, t, i);
  // nothing of a far leg crosses the belly
  if (spec.trunk) sheets.coal.clear(curve(spec.trunk, 8, true), 0.012, 0.008);
  spec.moving?.(sheets, t);
  sheets.red.wear(16, 0.12, 0.42);
  return sheets;
}
// what always stays: { red, coal, pale, ghost }. ghost holds all eight leg positions at once, faintly
export function body(spec, w, poses) {
  const s = {};
  ['red', 'coal', 'pale', 'ghost'].forEach((k, i) => (s[k] = new Sheet(w, spec.box, 11 + i)));
  spec.body(s);
  s.red.wear(12, 0.2, 0.3);
  const { x } = s.ghost;
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.36;
  for (const p of poses) x.drawImage(p.red.c, 0, 0, s.ghost.w, s.ghost.h);
  return s;
}
// the four legs from two descriptions
export const four = (gait, fore, hind) =>
  gait.when.map((when, i) => {
    const d = i < 2 ? fore : hind;
    const near = i % 2 === 0;
    return {
      ...d,
      gait: i < 2 ? gait.fore : gait.hind,
      when,
      near,
      from: near ? d.from : [d.from[0] + d.far, d.from[1]],
    };
  });
