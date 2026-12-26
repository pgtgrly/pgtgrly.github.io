/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// No page here: a black plate that everybody has left. Only their outlines are still in the copper.
import { Body } from '../folio/body.js';
import { beetle, moth } from '../folio/letters/land.js';
import { runaway } from '../folio/runaway.js';

export default function (press) {
  const { gl } = press;
  const who = [{ make: beetle }, { make: runaway, walks: true }, { make: moth }];
  return {
    dark: 0.97,
    guard: false,
    needs: who.map((a) => () => (a.body = new Body(gl, a.make()))),
    lay(w, h) {
      const s = Math.min(h * 0.62, w * 0.3);
      return who.map(({ body, walks }, i) => {
        const x = w * [0.2, 0.52, 0.81][i];
        const y = h * [0.46, 0.56, 0.5][i];
        return {
          name: `gone${i}`,
          body,
          hollow: true,
          c: walks ? [0, 0, 0] : [body.wide / 2, 0.5, 0],
          rot: [0, 0, walks ? 0.9 : [0.12, 0, -0.1][i]],
          put: [x, y, walks ? s * 1.25 : s, 0.5],
          box: [x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6],
          delay: 0.2 + i * 0.5,
          holds: true,
        };
      });
    },
  };
}
