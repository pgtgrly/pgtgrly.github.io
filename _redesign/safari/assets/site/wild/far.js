/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same animals as seen from the air: two hundred triangles each, so that there can be hundreds of them. They hang on the
// bones of the large ones and run like them.
import { clay } from '../sculpt.js';
import { FUR, HARD, STRIPES } from '../stuffs.js';
import * as gnu from './gnu.js';
import * as zebra from './zebra.js';
import * as impala from './impala.js';

// four legs, each of two pieces: where they hang, how thick they are
function legs(m, { x, front, hind, high, knee, thick, ink, low }) {
  m.pair(() => {
    const put = (z, back, up, down) => {
      m.tube([[x, high, z], [x, knee, z + back]], [thick, thick * 0.55], { ink, kind: FUR, bone: up, round: 4, open: 0.7 }); // prettier-ignore
      m.tube([[x, knee + 0.03, z + back], [x, 0, z + back * 0.8]], [thick * 0.5, thick * 0.36], { ink: low, kind: FUR, bone: down, round: 3, open: 0.6 }); // prettier-ignore
    };
    put(front, 0.02, [8, 10], [9, 11]);
    put(hind, -0.13, [12, 14], [13, 15]);
  });
}
function* gnus() {
  const m = clay(),
    slate = '#5d4f52',
    dark = '#231a1e',
    a = { ink: slate, kind: FUR, round: 7, open: 0.95 };
  m.tube([[0, 1.02, -0.78], [0, 1.03, -0.62], [0, 0.98, -0.2], [0, 1.04, 0.25], [0, 1.13, 0.52], [0, 1.2, 0.74]], [0.05, 0.22, 0.28, 0.34, 0.31, 0.14], a); // prettier-ignore
  m.tube([[0, 1.2, 0.55], [0, 1.24, 0.92], [0, 1.02, 1.1], [0, 0.78, 1.22]], [0.2, 0.13, 0.1, 0.06], { ...a, tip: dark, bones: [1, 3, 3, 3], round: 5 }); // prettier-ignore
  legs(m, { x: 0.15, front: 0.44, hind: -0.55, high: 0.95, knee: 0.5, thick: 0.11, ink: slate, low: '#6a5648' }); // prettier-ignore
  m.pair(() => m.tube([[0.04, 1.33, 0.95], [0.32, 1.3, 0.98], [0.3, 1.55, 0.96]], [0.05, 0.045, 0.004], { ink: '#3b2f2b', kind: HARD, bone: 3, round: 3 })); // prettier-ignore
  m.tube(
    [
      [0, 1.48, 0.3],
      [0, 1.44, 0.8],
    ],
    [0.06, 0.05],
    { ink: dark, kind: FUR, bones: [0, 1], round: 3 },
  );
  m.tube([[0, 0.98, 0.45], [0, 0.72, 0.62], [0, 0.95, 0.9]], [0.05, 0.05, 0.02], { ink: '#8a765f', kind: FUR, bone: 1, round: 3 }); // prettier-ignore
  m.tube([[0, 1.1, -0.76], [0, 0.72, -0.95], [0, 0.36, -0.92]], [0.03, 0.055, 0.004], { ink: dark, kind: FUR, bone: 7, round: 3 }); // prettier-ignore
  yield;
  return m.done();
}
function* zebras() {
  const m = clay(),
    white = '#efe4d2',
    a = { ink: white, kind: STRIPES, round: 7, open: 0.95 };
  m.tube([[0, 1.06, -0.78], [0, 1.04, -0.6], [0, 0.95, -0.15], [0, 0.99, 0.28], [0, 1.08, 0.56]], [0.06, 0.29, 0.33, 0.3, 0.16], a); // prettier-ignore
  m.tube([[0, 1.08, 0.45], [0, 1.38, 0.74], [0, 1.62, 0.92]], [0.21, 0.15, 0.12], { ...a, bones: [0, 1, 2], round: 6 }); // prettier-ignore
  m.tube([[0, 1.64, 0.88], [0, 1.52, 1.14], [0, 1.34, 1.38]], [0.12, 0.09, 0.055], { ...a, tip: '#241a1c', bone: 3, round: 5 }); // prettier-ignore
  legs(m, { x: 0.16, front: 0.44, hind: -0.52, high: 0.98, knee: 0.5, thick: 0.11, ink: white, low: '#8a7c74' }); // prettier-ignore
  m.tube([[0, 1.3, 0.42], [0, 1.68, 0.76], [0, 1.8, 0.96]], [0.05, 0.05, 0.02], { ink: '#241a1c', kind: FUR, bones: [0, 1, 2], round: 3 }); // prettier-ignore
  m.tube([[0, 1.18, -0.76], [0, 0.8, -0.92], [0, 0.44, -0.9]], [0.025, 0.045, 0.004], { ink: '#241a1c', kind: FUR, bone: 7, round: 3 }); // prettier-ignore
  yield;
  return m.done();
}
function* impalas() {
  const m = clay(),
    rust = '#b8713f',
    a = { ink: rust, kind: FUR, round: 6, open: 0.95 };
  m.tube([[0, 0.8, -0.5], [0, 0.78, -0.36], [0, 0.74, 0], [0, 0.77, 0.3], [0, 0.86, 0.42]], [0.04, 0.17, 0.17, 0.18, 0.09], a); // prettier-ignore
  m.tube([[0, 0.82, 0.3], [0, 1.02, 0.49], [0, 1.24, 0.6], [0, 1.12, 0.85]], [0.12, 0.07, 0.065, 0.025], { ...a, bones: [0, 1, 3, 3], round: 4 }); // prettier-ignore
  legs(m, { x: 0.09, front: 0.3, hind: -0.32, high: 0.7, knee: 0.38, thick: 0.065, ink: rust, low: '#c99a6c' }); // prettier-ignore
  m.pair(() => m.tube([[0.03, 1.29, 0.62], [0.13, 1.52, 0.44], [0.14, 1.8, 0.42]], [0.022, 0.018, 0.003], { ink: '#2a1c18', kind: HARD, bone: 3, round: 3 })); // prettier-ignore
  yield;
  return m.done();
}
export const FAR = {
  gnu: { model: gnus, bones: gnu.bones, pose: gnu.pose, eyes: gnu.eyes },
  zebra: { model: zebras, bones: zebra.bones, pose: zebra.pose, eyes: zebra.eyes },
  impala: { model: impalas, bones: impala.bones, pose: impala.pose, eyes: impala.eyes },
};
