/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything solid: steel, chains, brick, the two of them. All of it is lit by the iron alone, and steel mirrors it. Things in
// front of the iron are black with a bright edge, things behind it have the light in their face, and what is far away sinks
// into the haze.
import { FRAG, HOT, LIGHT, VERT, out } from './glsl.js';
import { STRIDE } from './clay.js';

export const BONES = 44;
const SOLID = `${VERT}
in vec3 at;
in vec4 way4;
in vec4 tint;
in vec4 stuff;
in float bone;
uniform vec4 bones[${BONES * 3}];
uniform vec3 shift;
out vec3 p, n;
out vec4 c, s;
out float open;
void main() {
  int i = int(bone + 0.5) * 3;
  vec4 q = vec4(at, 1.0);
  p = vec3(dot(bones[i], q), dot(bones[i + 1], q), dot(bones[i + 2], q)) + shift;
  n = vec3(dot(bones[i].xyz, way4.xyz), dot(bones[i + 1].xyz, way4.xyz), dot(bones[i + 2].xyz, way4.xyz));
  c = tint;
  s = stuff;
  open = max(way4.w, 0.0);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 p, n;
in vec4 c, s;
in float open;
out vec4 o;
${HOT}${LIGHT}${out(fine)}
uniform sampler2D crust;
uniform float px, warm;
void main() {
  vec3 nn = normalize(n), v = normalize(p - eye);
  vec4 dirt = texture(crust, (p.xy + p.zx * 0.7) / (210.0 * px));
  vec3 base = c.rgb * c.rgb * mix(1.0, 0.45 + dirt.b, s.a);
  float deep = p.z, haze = 1.0 - exp(min(deep, 0.0) / (1500.0 * px));
  // where it stands in the window, which is where the smoke before it is
  vec2 here = eye.xy + (p.xy - eye.xy) * eye.z / (eye.z - deep);
  Glow g = glow(here);
  vec3 veil = air(g) * (1.0 - haze * 0.3), fog = g.w * vec3(0.05, 0.035, 0.035) + cold * 0.62, col;
  if (abs(deep) > 60.0 * px) g = glow(p.xy);
  float far = exp(min(deep, 0.0) / (1100.0 * px));
  col = base * (lit(g, nn, deep, px) * (0.35 + 0.65 * open) * 2.3 + back1(p.xy, g.d.zw, nn) * open * open * far * 2.1) * (1.0 - s.g * 0.55) + base * cold * (1.6 + 1.7 * nn.y) * open;
  if (deep > NEAR * px) {
    // what its skin mirrors: the glowing plane, where the mirrored look meets it
    float rough = clamp(s.r + (dirt.a - 0.5) * 0.5 * s.a, 0.05, 1.0), metal = s.g;
    vec3 r = reflect(v, nn);
    float to = deep < 0.0 ? r.z : -r.z, reach = min(abs(deep) / max(to, 0.12), 340.0 * px) + 24.0 * px;
    vec2 m = spot(p.xy + r.xy / max(length(r.xy), 0.3) * reach);
    float away = exp(-abs(deep) / (900.0 * px)), edge = pow(1.0 - abs(dot(nn, v)), 4.0);
    vec3 mir = MIRROR * scale.x * smoothstep(-0.55, 0.35, to) * away;
    col += mix(vec3(0.04), base * 1.3 + 0.03, metal) * mir * (1.25 - rough * 0.9) * open * (1.0 + 2.0 * edge);
    col += edge * RIM * away * open;
  }
  // iron that is hot itself, with a bright line where the scale has split
  float t = c.a * warm;
  if (t > 0.02) {
    float split = smoothstep(0.35, 0.05, dirt.r);
    col = mix(col, vec3(0.0), min(t * 2.0, 0.8)) + hot(t - 0.14 * (1.0 - split) * smoothstep(1.0, 0.7, t) + (dirt.b - 0.5) * 0.3 - (1.0 - abs(dot(nn, v))) * 0.24);
  }
  col += c.rgb * c.rgb * s.b * 5.0;
  o = give(mix(col, fog, haze) + veil, 1.0);
}`;

const SAME = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function solid(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(
      LOOK(fine)
        .replace('NEAR', fine ? '-1500.0' : '-600.0')
        .replace(
          'RIM',
          fine ? 'lit(g, normalize(vec3(nn.xy, 0.0) + 1e-4), 10.0 * px, px) * 0.10' : '(g.m + g.w) * 0.05',
        )
        .replace(
          'MIRROR',
          fine
            ? 'mix(texture(mid, m).rgb, texture(wide, m).rgb, clamp(rough * 1.6, 0.0, 1.0))'
            : '(rough > 0.55 ? texture(wide, m).rgb : mix(texture(mid, m).rgb, g.w / scale.x, rough))',
        ),
      SOLID,
      ['at', 'way4', 'tint', 'stuff', 'bone'],
    );
  const still = new Float32Array(BONES * 12);
  for (let i = 0; i < BONES; i++) still.set(SAME, i * 12);
  return {
    // a lump of clay, sent to the card. `old` is thrown away
    lump(clay, more = {}) {
      const { vertices, corners } = clay.done();
      const vao = gl.createVertexArray(),
        buffers = [gl.createBuffer(), gl.createBuffer()];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
      [
        [3, gl.FLOAT, false, 0],
        [4, gl.BYTE, true, 12],
        [4, gl.UNSIGNED_BYTE, true, 16],
        [4, gl.UNSIGNED_BYTE, true, 20],
        [1, gl.UNSIGNED_SHORT, false, 24],
      ].forEach(([n, kind, whole, at], i) => {
        // prettier-ignore
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, kind, whole, STRIDE, at);
      });
      gl.bindVertexArray(null);
      return {
        ...more,
        vao,
        n: corners.length,
        drop() {
          gl.deleteVertexArray(vao);
          buffers.forEach((b) => gl.deleteBuffer(b));
        },
      };
    },
    bones: () => still.slice(),
    draw(list, common) {
      kit.use(look, { ...common, bones: still, shift: [0, 0, 0], warm: 1 });
      const at = look.where;
      let moved = false;
      for (const b of list) {
        if (b.bones) gl.uniform4fv(at.bones.at, b.bones);
        else if (moved) gl.uniform4fv(at.bones.at, still);
        moved = !!b.bones;
        gl.uniform3fv(at.shift.at, b.shift ?? [0, 0, 0]);
        gl.uniform1f(at.warm.at, b.warm ?? 1);
        gl.bindVertexArray(b.vao);
        gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_INT, 0);
      }
      gl.bindVertexArray(null);
    },
  };
}
