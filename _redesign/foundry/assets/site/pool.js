/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water in the tank, behind its pane of glass. It has no lamp of its own: it is black until something hot goes in.
import { FRAG, HOT, LIGHT, VERT, out } from './glsl.js';

const PANE = `${VERT}
in vec2 at;
uniform vec4 box; // left, low, width, height
out vec2 q;
out vec3 p;
void main() {
  q = at;
  p = vec3(box.xy + at * box.zw, 0.0);
  gl_Position = seen(p);
}`;
const WATER = (fine) => `${FRAG}
in vec2 q;
in vec3 p;
out vec4 o;
${HOT}${LIGHT}${out(fine)}
uniform sampler2D crust;
uniform vec4 box, bell; // the hot thing: where, how large, how deep in the water
uniform float px, time, boil;
void main() {
  vec4 n = texture(crust, p.xy / (260.0 * px) + vec2(time * 0.03, time * 0.05)), m = texture(crust, p.xy / (120.0 * px) - vec2(time * 0.05, time * 0.02) + n.a * 0.2);
  float wave = (n.a - 0.5) * (7.0 + 26.0 * boil) * px + (m.b - 0.5) * 12.0 * boil * px, top = box.y + box.w * 0.86 + wave - p.y;
  float in1 = smoothstep(-1.0, 1.0, top / px);
  vec2 s = spot(p.xy), d = (p.xy - bell.xy) / bell.z;
  vec3 l = (texture(tight, s).rgb * 0.05 + texture(mid, s).rgb * 0.12 + texture(wide, s).rgb * 0.4) * scale.x;
  float net = pow(1.0 - abs(n.a + m.b - 1.0), 7.0), deep = clamp(top / box.w, 0.0, 1.0);
  // water lets green and blue through, and gives the rest back as steam
  vec3 c = vec3(0.10, 0.62, 0.60) * dot(l, vec3(0.5, 0.4, 0.4)) * (0.5 + 1.3 * net) * (1.0 - deep * 0.35) + vec3(0.05, 0.02, 0.0) * l + cold * vec3(0.5, 1.4, 1.2) * (1.2 - deep * 0.7);
  c += vec3(0.35, 0.8, 0.8) * dot(l, vec3(0.4)) * exp(-top / px * 0.24) * 0.5;
  // what rises from the iron: a skin of steam around it, and a column of bubbles
  vec2 b = vec2(p.x, p.y - time * 210.0 * px) / (74.0 * px);
  vec4 w = texture(crust, b * vec2(0.8, 0.5)), z = texture(crust, b * vec2(1.7, 1.2) + 0.4);
  float way = smoothstep(1.15 + 0.35 * d.y, 0.1, abs(d.x)) * smoothstep(-1.1, 0.0, d.y);
  float foam = smoothstep(0.66, 0.95, w.a * 0.6 + z.b * 0.55 + way * 0.25) * way * boil * smoothstep(-0.2, 0.9, d.y), ball = smoothstep(0.16, 0.05, z.r) * smoothstep(0.5, 0.7, w.a) * way * min(boil * 2.0, 1.0);
  c += (vec3(0.5, 0.75, 0.8) * (0.3 + dot(l, vec3(0.7))) + l * 0.4) * foam + vec3(0.6, 0.9, 0.9) * (0.15 + l) * ball * 0.4;
  float a = in1 * (0.34 + 0.4 * deep + 0.4 * foam);
  // the pane: a streak of what is in the room
  c += (cold * 1.6 + l * 0.05) * smoothstep(0.02, 0.0, abs(fract(q.x * 0.8 + q.y * 0.35) - 0.5) - 0.06) * 0.6;
  c = mix(vec3(0), c + air(p.xy) * 0.5, in1);
  o = give(c, clamp(a, 0.0, 1.0));
}`;

export function pool(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(WATER(fine), PANE, ['at']);
  const pane = gl.createVertexArray();
  gl.bindVertexArray(pane);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    draw(common, t) {
      kit.use(look, {
        ...common,
        box: [t.x - t.w / 2, t.y - t.h / 2, t.w, t.h],
        bell: [...t.bell, t.size * 0.7, t.dip],
        boil: t.boil,
      });
      gl.bindVertexArray(pane);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
}
