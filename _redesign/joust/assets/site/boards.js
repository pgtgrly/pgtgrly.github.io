/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words are written on. A big shield of painted planks, or a cloth on a pole: as wide and as long as its words, wherever
// the page has them. The words themselves stay on the page, so the middle is kept calm.
import { FRAG, SKY, ONLY, out } from './glsl.js';

const ROOM = 96; // px round the words, for the point below, the pole and the shadow
const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 box; // middle and half size, px, y down
uniform vec2 screen;
out vec2 q;
void main() {
  q = at * (box.zw + ${ROOM.toFixed(1)});
  vec2 p = (box.xy + q) / screen;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;
const COVER = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 box;
uniform vec2 screen;
void main() {
  vec2 p = (box.xy + at * box.zw) / screen;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, -1.0, 1.0);
}`;
const FRAGMENT = `${FRAG}
in vec2 q; // px from the middle, y down
out vec4 o;
uniform vec4 box;
uniform float is, time, own; // 0 a shield, 1 a cloth
uniform sampler2D air;
uniform vec3 dye, dye2, glow; // glow: how the light in this place falls on it
uniform vec2 from; // where that comes from
${SKY}
${out(false)}
float round1(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
void main() {
  vec2 h = box.zw, u = q / h;
  vec3 c = vec3(0.0), N = vec3(0.0, 0.0, 1.0);
  float a = 0.0, dark = 0.0, metal1 = 0.0;
  vec4 g = texture(air, q * vec2(0.0062, 0.00055) + own), k = texture(air, q * 0.0021 + own * 0.7), f1 = texture(air, q * 0.017);
  if (is < 0.5) {
    // straight sides, a low arch above and a blunt point below
    float x = clamp(u.x, -1.0, 1.0);
    vec2 v = q;
    v.y += q.y < 0.0 ? 20.0 * (1.0 - x * x) - 10.0 : 0.0;
    v.y -= q.y > 0.0 ? 44.0 * (1.0 - pow(abs(x), 1.5)) - 14.0 : 0.0;
    float d = round1(v, h, 26.0);
    a = smoothstep(0.8, -0.8, d);
    dark = 0.55 * smoothstep(34.0, -10.0, round1(v - vec2(10.0, 20.0), h, 34.0));
    // planks, bent round whoever holds it
    float plank = abs(fract(q.x / 58.0 + own * 3.0) - 0.5);
    float seam = smoothstep(0.022, 0.0, plank);
    vec3 paint = mix(vec3(0.83, 0.68, 0.42), vec3(0.93, 0.82, 0.6), k.x + 0.25 * g.y);
    paint *= 0.93 + 0.16 * (g.g - 0.5) - 0.2 * seam;
    paint = mix(paint, vec3(0.5, 0.31, 0.16), smoothstep(0.71, 0.76, g.g * 0.75 + k.y * 0.25) * 0.5);
    // painted bands along the edge, with stars where there is room
    float in1 = -d, e = 1.0;
    paint = mix(paint, dye, smoothstep(22.0 + e, 22.0 - e, in1));
    paint = mix(paint, dye2, smoothstep(1.2, 0.0, abs(in1 - 17.0) - 1.2));
    paint = mix(paint, dye * 0.7, smoothstep(1.2, 0.0, abs(in1 - 26.0) - 0.7));
    paint *= 0.9 + 0.25 * (f1.g - 0.5) * step(in1, 22.0) + 0.1;
    c = paint;
    N = normalize(vec3(u.x * 0.55, -u.y * 0.12, 1.0));
    // iron all round it, and nails
    if (in1 < 10.0) {
      metal1 = 1.0;
      float t = in1 / 10.0 * 2.0 - 1.0;
      vec2 grad = normalize(vec2(round1(v + vec2(1.0, 0.0), h, 26.0) - d, round1(v + vec2(0.0, 1.0), h, 26.0) - d) + 1e-4);
      N = normalize(vec3(-grad.x * t, grad.y * t, 0.75));
      c = vec3(0.86, 0.6, 0.26) * (0.8 + 0.3 * f1.g);
    }
    vec2 r = vec2(abs(abs(q.x) - h.x + 16.0), mod(q.y + 40.0, 80.0) - 40.0);
    float nail = length(r) - 4.0;
    if (nail < 0.0 && abs(q.y) < h.y - 20.0) { metal1 = 1.0; N = normalize(vec3(sign(q.x) * (h.x - 16.0 - abs(q.x)) * -0.18, -r.y * 0.18, 0.8)); c = vec3(0.86, 0.6, 0.26); }
    else c *= 1.0 - 0.4 * smoothstep(4.0, 0.0, nail) * step(abs(q.y), h.y - 20.0);
  } else {
    // cloth: folds at the sides and below, calm where the words are
    float y = u.y, loose = smoothstep(0.45, 1.0, abs(u.x)) * 0.8 + smoothstep(0.75, 1.1, y) * 0.8;
    float sway = sin(time * 1.1 + y * 2.2) * 5.0 * smoothstep(-1.0, 1.0, y);
    vec2 v = q - vec2(sway * smoothstep(0.2, 1.1, y), 0.0);
    float fold = sin(q.x * 0.045 + sin(q.y * 0.004 + time * 0.7) * 1.4 + time * 0.5), fold2 = cos(q.x * 0.045 + sin(q.y * 0.004 + time * 0.7) * 1.4 + time * 0.5);
    float bottom = h.y + 26.0 + 26.0 * abs(fract(q.x / 72.0) - 0.5) * -2.0 + 26.0 + 4.0 * fold;
    float side = h.x + 5.0 + 3.0 * sin(q.y * 0.012 + time * 0.8);
    float d = max(abs(v.x) - side, max(v.y - bottom, -h.y - 14.0 - v.y));
    a = smoothstep(0.8, -0.8, d);
    dark = 0.4 * smoothstep(30.0, -10.0, max(abs(v.x - 14.0) - side, max(v.y - bottom - 26.0, -h.y - v.y)));
    float weave = 0.97 + 0.05 * sin(q.x * 2.1) * sin(q.y * 2.1);
    vec3 linen = mix(vec3(0.86, 0.73, 0.5), vec3(0.95, 0.86, 0.66), k.x) * weave;
    float in1 = min(side - abs(v.x), bottom - v.y);
    linen = mix(linen, dye, smoothstep(22.0, 20.5, in1));
    linen = mix(linen, dye2, smoothstep(1.0, 0.0, abs(in1 - 21.0) - 2.0) + smoothstep(7.0, 6.0, in1));
    float top = v.y + h.y;
    linen = mix(linen, dye2 * 0.8, smoothstep(5.0, 0.0, abs(top - 4.0) - 3.0) * 0.6);
    N = normalize(vec3(fold2 * 0.75 * loose, -0.1 - 0.1 * fold * loose, 1.0));
    c = linen * (1.0 + 0.16 * fold * loose);
    // the pole it hangs on, with a gold ball at each end
    float bar = abs(q.y + h.y + 20.0) - 9.0, ends = abs(q.x) - h.x - 22.0;
    if (max(bar, ends) < 0.0) { a = 1.0; float t = (q.y + h.y + 20.0) / 9.0; N = normalize(vec3(0.0, -t, 0.7)); c = mix(vec3(0.42, 0.22, 0.1), vec3(0.6, 0.35, 0.17), texture(air, q * vec2(0.002, 0.03)).g); }
    vec2 ball = vec2(abs(q.x) - h.x - 30.0, q.y + h.y + 20.0);
    if (length(ball) < 16.0) { a = 1.0; metal1 = 1.0; N = normalize(vec3(ball.x * sign(q.x), -ball.y, 9.0)); c = vec3(0.95, 0.62, 0.2); }
    // it hangs on rings
    if (abs(top + 6.0) < 12.0 && abs(fract(q.x / 48.0) - 0.5) < 0.09 && abs(q.x) < h.x) { a = 1.0; c = dye * 0.8; }
  }
  vec3 key = normalize(vec3(from, 0.9));
  float lit = max(0.0, dot(N, key));
  vec3 light = glow * (0.42 + 0.72 * lit) + mix(skyLow, skyHigh, 0.5) * 0.14;
  vec3 col = c * light;
  if (metal1 > 0.5) { float s = pow(lit, 22.0); col = c * glow * (0.12 + 0.55 * lit * lit + 1.8 * s) + c * skyLow * 0.12; }
  else col *= 0.96 + 0.05 * u.x;
  dark *= 1.0 - a;
  if (a + dark < 0.004) discard;
  vec4 r = give(col, 1.0);
  o = vec4(r.rgb * a, a + dark);
}`;

export function boards(kit) {
  const { gl } = kit,
    look = kit.program(FRAGMENT, VERTEX, ['at']),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  // Nothing has to be drawn behind a board. Its middle goes in front of everything first, seen by nobody
  const flat = kit.program(ONLY, COVER, ['at']);
  const inside = (b, H) => b.y < H + ROOM && b.y + b.h > -ROOM;
  // only the dots of the window it stands on
  function cut(b, W, H, more) {
    const k = gl.canvas.width / W,
      x0 = Math.max(0, Math.floor((b.x - more) * k)),
      x1 = Math.min(gl.canvas.width, Math.ceil((b.x + b.w + more) * k)),
      y0 = Math.max(0, Math.floor((H - b.y - b.h - more) * k)),
      y1 = Math.min(gl.canvas.height, Math.ceil((H - b.y + more) * k));
    gl.scissor(x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0));
  }
  function hide(list, W, H) {
    gl.enable(gl.SCISSOR_TEST);
    gl.colorMask(false, false, false, false);
    for (const b of list) {
      if (!inside(b, H)) continue;
      kit.use(flat, { screen: [W, H], box: [b.x + b.w / 2, b.y + b.h / 2, b.w / 2 - 8, b.h / 2 - 24] });
      cut(b, W, H, 0);
      gl.bindVertexArray(all);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.colorMask(true, true, true, true);
  }
  // `list`: { x, y, w, h, cloth, dye, dye2, own } in px of the window
  function draw(v, list, W, H) {
    let begun = false;
    for (const b of list) {
      if (!inside(b, H)) continue;
      if (!begun) {
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.SCISSOR_TEST);
        gl.bindVertexArray(all);
        begun = true;
      }
      kit.use(look, { ...v, screen: [W, H], box: [b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2], is: b.cloth ? 1 : 0, dye: b.dye, dye2: b.dye2, own: b.own }); // prettier-ignore
      cut(b, W, H, ROOM);
      gl.bindVertexArray(all);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!begun) return;
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  }
  return { hide, draw };
}
