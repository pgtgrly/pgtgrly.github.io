/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Soft edges for a card that can't smooth them itself: the picture is drawn beside the page first, then every step in an edge
// is found, followed to both its ends, and rubbed out along the way.
import { HEAD } from './stage/card.js';

const FAST = 0.72;

const RUB = `${HEAD}
uniform sampler2D pic;
uniform vec2 one;
uniform float part;
float l(vec2 q) { return dot(textureLod(pic, min(q, part - 0.5 * one), 0.0).rgb, vec3(0.30, 0.59, 0.11)); }
void main() {
  vec2 here = v * part;
  vec3 c = textureLod(pic, here, 0.0).rgb;
  o = vec4(c, 1.0);
  float m = dot(c, vec3(0.30, 0.59, 0.11)), n = l(here + vec2(0.0, one.y)), s = l(here - vec2(0.0, one.y)),
    e = l(here + vec2(one.x, 0.0)), w = l(here - vec2(one.x, 0.0));
  float hi = max(m, max(max(n, s), max(e, w))), span = hi - min(m, min(min(n, s), min(e, w)));
  if (span < max(0.035, hi * 0.09)) return;
  float ne = l(here + one), nw = l(here + vec2(-one.x, one.y)), se = l(here + vec2(one.x, -one.y)), sw = l(here - one);
  float level = abs(nw + sw - 2.0 * w) + 2.0 * abs(n + s - 2.0 * m) + abs(ne + se - 2.0 * e),
    upright = abs(nw + ne - 2.0 * n) + 2.0 * abs(w + e - 2.0 * m) + abs(sw + se - 2.0 * s);
  bool lies = level >= upright;
  float a = lies ? s : w, b = lies ? n : e, ga = abs(a - m), gb = abs(b - m), over = lies ? one.y : one.x;
  float mean = 0.5 * ((ga >= gb ? a : b) + m), least = 0.25 * max(ga, gb);
  if (ga >= gb) over = -over;
  vec2 along = lies ? vec2(one.x, 0.0) : vec2(0.0, one.y), at = here + (lies ? vec2(0.0, over) : vec2(over, 0.0)) * 0.5;
  vec2 p = at - along, q = at + along;
  float x = l(p) - mean, y = l(q) - mean, pace = 1.0;
  for (int i = 0; i < 7; i++) {
    bool far = abs(x) >= least, near = abs(y) >= least;
    if (far && near) break;
    pace = i < 3 ? 1.0 : pace * 1.6;
    if (!far) { p -= along * pace; x = l(p) - mean; }
    if (!near) { q += along * pace; y = l(q) - mean; }
  }
  float dp = lies ? here.x - p.x : here.y - p.y, dq = lies ? q.x - here.x : q.y - here.y;
  float slide = ((dp < dq ? x : y) < 0.0) != (m < mean) ? 0.5 - min(dp, dq) / (dp + dq) : 0.0;
  // a single dot that stands out is rubbed as well
  float odd = clamp(abs((2.0 * (n + s + e + w) + ne + nw + se + sw) / 12.0 - m) / span, 0.0, 1.0);
  odd = (3.0 - 2.0 * odd) * odd * odd;
  slide = max(slide, odd * odd * 0.7);
  o.rgb = textureLod(pic, here + (lies ? vec2(0.0, over) : vec2(over, 0.0)) * slide, 0.0).rgb;
}`;

export function soft(kit) {
  const { gl } = kit,
    rub = kit.program(RUB),
    deep = gl.createRenderbuffer();
  let to,
    part = 1;
  return {
    // everything after this lands beside the page. While the page flies past, a smaller picture will do
    begin(fast) {
      const { width: w, height: h } = gl.canvas;
      if (!to || to.w !== w || to.h !== h) {
        to = kit.target(w, h, { reuse: to });
        gl.bindRenderbuffer(gl.RENDERBUFFER, deep);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deep);
      }
      kit.onto(to);
      part = fast ? FAST : 1;
      if (fast) gl.viewport(0, 0, Math.round(to.w * part), Math.round(to.h * part));
    },
    end() {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      kit.onto(null);
      kit.use(rub, { pic: to, one: [1 / to.w, 1 / to.h], part });
      kit.fill();
    },
  };
}
