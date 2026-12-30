/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What keeps the words readable whatever goes by behind them: thin paper laid under dark ones, shade under light ones. It
// leaves a part of the picture through, so that a shadow that crosses the words can still be seen.
import { HEAD } from './stage/card.js';

const SOFT = 46; // px, at its edges
const VEIL = `${HEAD}
uniform vec4 tint; // its colour, and how much it hides
uniform vec2 size;
void main() {
  vec2 p = v * size, e = min(p, size - p) / ${SOFT.toFixed(1)};
  float k = smoothstep(0.0, 1.0, min(1.0, e.x)) * smoothstep(0.0, 1.0, min(1.0, e.y));
  o = vec4(tint.rgb * k, 1.0 - tint.a * k);
}`;
export const PAPER = {
    0: [0.93, 0.6, 0.3],
    1: [1, 0.62, 0.42],
    2: [0.72, 0.74, 0.44],
    3: [1, 0.62, 0.52],
  },
  SHADE = [0.034, 0.008, 0.016];

export function veil(kit) {
  const { gl } = kit,
    program = kit.program(VEIL);
  return {
    // `list`: [left, top, right, bottom, colour, how much it hides] in px of the window
    draw(list, W, H, sharp) {
      if (!list.length) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
      gl.enable(gl.SCISSOR_TEST);
      for (const [l, t, r, b, colour, hides] of list) {
        const x0 = Math.max(-SOFT, l - SOFT * 0.8),
          y0 = Math.max(-SOFT, t - SOFT * 0.8),
          x1 = Math.min(W + SOFT, r + SOFT * 0.8),
          y1 = Math.min(H + SOFT, b + SOFT * 0.8);
        if (x1 <= x0 || y1 <= y0) continue;
        // its soft edge may lie outside of the window
        const [l0, t0, r0, b0] = [Math.max(0, x0), Math.max(0, y0), Math.min(W, x1), Math.min(H, y1)];
        if (r0 <= l0 || b0 <= t0) continue;
        gl.scissor(Math.round(l0 * sharp), Math.round((H - b0) * sharp), Math.round((r0 - l0) * sharp), Math.round((b0 - t0) * sharp)); // prettier-ignore
        gl.viewport(Math.round(x0 * sharp), Math.round((H - y1) * sharp), Math.round((x1 - x0) * sharp), Math.round((y1 - y0) * sharp)); // prettier-ignore
        kit.use(program, { size: [x1 - x0, y1 - y0], tint: [...colour.map((c) => c * hides), hides] });
        kit.fill();
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    },
  };
}
