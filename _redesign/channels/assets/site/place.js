/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you sit. From far back the whole room can be seen; for a channel with words on it you lean in towards the set.
import { clamp } from './kit/shape.js';

const SCREEN = [0.64, 0.48], // the picture, in metres: K points on the page make one of them
  SET = 0.385; // half as wide as the cabinet

// the remote stands against the set on a table, and in your hand on a phone. Its keys are where the real buttons are
function remote(W, H, p, phone, keys) {
  const { K, cx, cy, eye, D } = p,
    deep = (phone ? 0.42 : 0.1) + 0.012,
    s = (D - deep) / D,
    x = (v) => eye[0] + ((v - cx) / K - eye[0]) * s,
    y = (v) => eye[1] + (-(v - cy) / K - eye[1]) * s,
    pad = 13,
    gap = 7,
    wide = phone ? Math.min(W - 40, 330) : 176,
    kw = (wide - pad * 2 - gap * 2) / 3,
    room = H - cy - 0.27 * K - 16 - pad * 2 - 6 - gap * 6, // from under the picture to the bottom of a phone
    kh = phone ? clamp((H - cy - 0.4 * K - 130) / 6, clamp(room / 6, 30, 40), 50) : 37,
    high = pad * 2 + 6 + kh * 6 + gap * 6,
    foot = phone ? H - 16 : cy - (eye[1] + (-0.386 - eye[1]) / s) * K,
    left = phone ? (W - wide) / 2 : Math.max(18, cx - SET * K - wide - Math.min(56, W * 0.03)),
    top = Math.min(foot, H - 10) - high;
  p.rem = [x(left + wide / 2), y(top + high / 2), (wide / 2 / K) * s, (high / 2 / K) * s];
  for (let i = 0; i < keys; i++) {
    const digit = i < 9,
      col = digit ? i % 3 : (i - 9) % 2,
      row = digit ? (i / 3) | 0 : 3 + (((i - 9) / 2) | 0),
      w = digit ? kw : (wide - pad * 2 - gap) / 2,
      a = left + pad + col * (w + gap),
      b = top + pad + 6 + row * (kh + gap) + (digit ? 0 : gap);
    p.at.push([a, b, w, kh]);
    p.keys.set([x(a + w / 2), y(b + kh / 2), (w / 2 / K) * s, (kh / 2 / K) * s], i * 4);
  }
}

export function place(W, H, { band, phone, near, keys }) {
  const p = { rem: [0, 0, 0, 0], keys: new Float32Array(60), at: [], phone: phone || band };
  if (band) {
    p.K = Math.min(H * 0.6, W * 0.52) / SCREEN[1];
    Object.assign(p, { cx: W / 2, cy: H * 0.5, eye: [0, 0.1], D: 1.9 });
  } else if (phone) {
    p.K = Math.min((W * 0.93) / SCREEN[0], (H * (H < 700 ? 0.33 : 0.345)) / SCREEN[1]);
    Object.assign(p, { cx: W / 2, cy: Math.max(58 + 0.44 * p.K, H * 0.335), eye: [0, 0.16], D: 1.7 });
  } else {
    const side = 176 + 18 + Math.min(56, W * 0.03);
    p.K = near
      ? Math.min((H * 0.65) / SCREEN[1], (W - side - 24) / (SET * 2))
      : Math.min((H * 0.53) / SCREEN[1], (W * 0.58) / 0.77);
    p.cx = near ? Math.max(W * 0.54, side + SET * p.K) : W * 0.53;
    p.cy = near ? H * 0.54 : H * 0.542;
    p.eye = [((W / 2 - p.cx) / p.K) * 0.5, near ? 0.09 : 0.15];
    p.D = 1.9;
  }
  if (!band) remote(W, H, p, phone, keys);
  return p;
}

// on the way from one seat to another: a straight walk, so that the picture grows round one point
export function between(a, b, e) {
  if (e <= 0 || a === b) return { K: a.K, cx: a.cx, cy: a.cy, eye: a.eye, D: a.D };
  const K = a.K * (b.K / a.K) ** e,
    k = Math.abs(b.K - a.K) < 1 ? e : (K - a.K) / (b.K - a.K),
    mid = (u, v) => u + (v - u) * k;
  return {
    ...{ K, cx: mid(a.cx, b.cx), cy: mid(a.cy, b.cy), D: a.D },
    eye: [mid(a.eye[0], b.eye[0]), mid(a.eye[1], b.eye[1])],
  };
}

export const screen = ({ K, cx, cy }) => [
  cx - (SCREEN[0] / 2) * K,
  cy - (SCREEN[1] / 2) * K,
  SCREEN[0] * K,
  SCREEN[1] * K,
];
