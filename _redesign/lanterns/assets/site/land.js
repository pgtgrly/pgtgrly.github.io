/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mountains round the lake. Their shape is worked out once by the card and kept in two small pictures: how high the ground
// is, and which way it faces, how much sky it sees and from which height of the sun on it is lit. A net that is closest near
// the lake is lifted by the first and lit with the second.
import { FRAG, NOISE, SKY, VERT, out } from './glsl.js';
import { sin, cos, PI } from './paintbox.js';

export const SIDE = 2300, // metres that the pictures cover
  TALL = 460; // the highest that can be written down
const LOW = -20;
const READ = `
float ground(sampler2D t, ivec2 q) {
  vec2 c = texelFetch(t, clamp(q, ivec2(0), textureSize(t, 0) - 1), 0).rg;
  return (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0 * ${TALL}.0 + ${LOW}.0;
}
`;
const SHAPE = `${FRAG}
in vec2 v;
out vec4 o;
${NOISE}
float ridge(vec2 p) {
  float sum = 0.0, a = 0.55, was = 1.0;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 9; i++) {
    float n = 1.0 - abs(hills(p, 0.0));
    n *= n;
    sum += n * a * was;
    was = clamp(n * 1.35, 0.0, 1.0);
    a *= 0.5;
    p = turn * p * 2.07 + 3.1;
  }
  return sum;
}
float peak(vec2 p, vec2 at, float wide) {
  vec2 d = (p - at) / wide;
  return exp(-dot(d, d));
}
void main() {
  vec2 p = (v - 0.5) * ${SIDE}.0;
  vec2 q = p + 34.0 * vec2(hills(p * 0.007 + 9.0, 0.0), hills(p * 0.007 + 31.0, 0.0));
  float r = length(q * vec2(1.0, 0.92)), shore = 225.0 + 40.0 * hills(p * 0.0052 + 4.0, 0.0);
  float rise = smoothstep(shore, shore + 620.0, r);
  float h = ridge(q * 0.0034 + vec2(2.6, 7.3));
  // two great peaks and a gap between them, where the sun comes up
  float great = 0.95 * peak(p, vec2(-250.0, -690.0), 210.0) + 0.75 * peak(p, vec2(330.0, -760.0), 230.0)
    + 0.6 * peak(p, vec2(-640.0, -430.0), 220.0) + 0.5 * peak(p, vec2(700.0, -420.0), 230.0);
  float gap = peak(p * vec2(1.0, 0.4), vec2(66.0, -300.0), 120.0);
  float up = rise * (36.0 + 170.0 * h * (0.55 + great) + 190.0 * great * (0.45 + 0.75 * h)) * (1.0 - 0.72 * gap);
  up += smoothstep(shore - 6.0, shore + 40.0, r) * (5.0 + 14.0 * h);
  h = mix(-12.0, up, smoothstep(shore - 34.0, shore + 4.0, r));
  float k = clamp((h - ${LOW}.0) / ${TALL}.0, 0.0, 1.0) * 65535.0;
  o = vec4(floor(k / 256.0) / 255.0, mod(floor(k), 256.0) / 255.0, 0.0, 1.0);
}`;
const SKIN = `${FRAG}
in vec2 v;
out vec4 o;
uniform sampler2D tall;
uniform vec3 sunWay;
${READ}
void main() {
  ivec2 q = ivec2(gl_FragCoord.xy);
  float n = float(textureSize(tall, 0).x), step1 = ${SIDE}.0 / n, h = ground(tall, q);
  vec2 slope = vec2(ground(tall, q + ivec2(1, 0)) - ground(tall, q - ivec2(1, 0)),
                    ground(tall, q + ivec2(0, 1)) - ground(tall, q - ivec2(0, 1))) / (2.0 * step1);
  vec3 up = normalize(vec3(-slope.x, 1.0, -slope.y));
  // how high the sun has to be before it gets here
  float edge = 0.0, open = 0.0;
  for (int i = 1; i < 40; i++) {
    float l = float(i) * float(i) * 0.55 + 2.0;
    vec2 to = vec2(q) + sunWay.xz * l / step1 * 1.0;
    edge = max(edge, (ground(tall, ivec2(to)) - h) / l);
  }
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.399963, l = 6.0 + float(i) * float(i) * 0.62;
    open += clamp(0.5 - 0.62 * (ground(tall, q + ivec2(vec2(cos(a), sin(a)) * l / step1)) - h) / l, 0.0, 1.0);
  }
  o = vec4(up.xz * 0.5 + 0.5, clamp(edge, 0.0, 1.0), open / 16.0);
}`;
const NET = (fine) => `${VERT}
in vec2 at;
uniform sampler2D tall;
out vec3 p;
${READ}
${fine ? '' : `out vec4 haze; // on a weak card the air between is worked out at the corners of the net\n${SKY}`}
void main() {
  vec2 q = (at / ${SIDE}.0 + 0.5) * float(textureSize(tall, 0).x) - 0.5, f = fract(q);
  ivec2 i = ivec2(floor(q));
  float h = mix(mix(ground(tall, i), ground(tall, i + ivec2(1, 0)), f.x),
                mix(ground(tall, i + ivec2(0, 1)), ground(tall, i + ivec2(1, 1)), f.x), f.y);
  p = vec3(at.x, h, at.y);
  ${fine ? '' : 'haze = vec4(air(eye, p), veil(eye, p));'}
  gl_Position = seen(p);
}`;
const face1 = (fine) => `${FRAG}
in vec3 p;
${fine ? '' : 'in vec4 haze;'}
out vec4 o;
uniform vec3 eye;
uniform sampler2D skin, tile;
uniform float cut;
uniform vec4 crowd; // where the fires are, and how strong they are together
${SKY}
${out(fine)}
void main() {
  ${fine ? 'if (p.y < cut) discard;' : ''}
  vec4 s = texture(skin, p.xz / ${SIDE}.0 + 0.5);
  vec3 n;
  n.xz = s.xy * 2.0 - 1.0;
  n.y = sqrt(max(0.02, 1.0 - dot(n.xz, n.xz)));
  float away = length(p - eye), near = 1.0 / (1.0 + away * 0.0022);
  // the small shapes that the net doesn't have
  vec4 a = texture(tile, vec2(p.x + p.z * 0.4, p.y * 1.3 + p.z * 0.6) / 61.0), b = texture(tile, vec2(p.x - p.y * 0.7, p.z + p.y * 0.5) / 17.0),
    big = texture(tile, p.xz / 420.0);
  vec3 m = normalize(n + (vec3(a.x, a.y, b.x) - 0.5) * vec3(0.95, 0.5, 0.95) * near + (vec3(b.y, 0.5, b.z) - 0.5) * 0.5 * near);
  float steep = 1.0 - n.y;
  float line = 118.0 + 90.0 * (big.x - 0.5) + 40.0 * (a.x - 0.5);
  float snow = smoothstep(line - 14.0, line + 46.0, p.y) * (1.0 - smoothstep(0.40, 0.62, steep + 0.24 * (a.y - 0.5)));
  float wood = (1.0 - smoothstep(line - 50.0, line - 4.0, p.y + 26.0 * (b.z - 0.5))) * (1.0 - smoothstep(0.30, 0.52, steep)) * smoothstep(3.0, 9.0, p.y);
  vec3 c = mix(vec3(0.085, 0.082, 0.092), vec3(0.15, 0.135, 0.13), a.z);
  c = mix(c, mix(vec3(0.010, 0.022, 0.016), vec3(0.035, 0.055, 0.032), b.x * a.y * 2.2), wood);
  c = mix(c, vec3(0.80, 0.84, 0.92), snow);
  m = normalize(mix(m, n, snow * 0.55));
  float sun = max(0.0, dot(m, sunDir)) * smoothstep(s.z - 0.012, s.z + 0.035, sunDir.y / max(0.05, length(sunDir.xz)));
  vec3 light = sunCol * sun * 2.4 + moonCol * max(0.0, dot(m, moonDir)) * 1.5;
  light += (zenith * 0.9 + horizon * 0.5) * s.w * (0.65 + 0.35 * m.y) + glowCol * 0.28 * s.w * max(0.0, 0.45 + 0.55 * dot(m, normalize(vec3(sunDir.x, 0.25, sunDir.z))));
  // the warm light of all the lanterns together
  vec3 to = crowd.xyz - p;
  float l = length(to);
  light += vec3(1.0, 0.42, 0.12) * crowd.w * (0.3 + 0.7 * max(0.0, dot(m, to / l))) / (1.0 + l * l / 5200.0);
  c = ${fine ? 'far(c * light, eye, p)' : 'mix(c * light, haze.rgb, haze.a)'};
  // seen from under the water it goes soft towards its peaks
  if (eye.y < 0.0) c = mix(c, ${fine ? 'air(eye, p)' : 'haze.rgb'}, smoothstep(12.0, 120.0, p.y));
  o = give(c, 1.0);
}`;

export function land(kit, { fine }) {
  const { gl } = kit;
  const shape = kit.program(SHAPE),
    skin = kit.program(SKIN),
    face = kit.program(face1(fine), NET(fine));
  // rings round the lake, closer where they are near, only on the side that is ever seen
  const [round, deep] = fine ? [420, 92] : [190, 44];
  const from = 172,
    to = 1130,
    turn = PI * 1.16;
  const at = new Float32Array((round + 1) * (deep + 1) * 2),
    order = new Uint32Array(round * deep * 6);
  let k = 0;
  for (let j = 0; j <= deep; j++) {
    const r = from + (to - from) * (j / deep) ** 1.35;
    for (let i = 0; i <= round; i++) {
      const a = (i / round - 0.5) * turn;
      at[k++] = sin(a) * r;
      at[k++] = -cos(a) * r;
    }
  }
  k = 0;
  // the nearest ring first: what is behind it need not be painted
  for (let j = 0; j < deep; j++)
    for (let i = 0; i < round; i++) {
      const a = j * (round + 1) + i,
        b = a + round + 1;
      for (const v of [a, a + 1, b, b, a + 1, b + 1]) order[k++] = v;
    }
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const size = fine ? 1024 : 512;
  const tall = kit.target(size, size),
    lit = kit.target(size, size);
  return {
    tall,
    *make(sunWay) {
      kit.onto(tall);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      // in stripes, so that no weak card stands still over it
      const STRIPES = 8;
      for (const [to, program, values] of [
        [tall, shape, {}],
        [lit, skin, { tall, sunWay }],
      ])
        for (let i = 0; i < STRIPES; i++) {
          kit.onto(to);
          gl.enable(gl.SCISSOR_TEST);
          gl.disable(gl.BLEND);
          gl.disable(gl.DEPTH_TEST);
          gl.scissor(0, (i * size) / STRIPES, size, size / STRIPES);
          kit.use(program, values);
          kit.fill();
          gl.disable(gl.SCISSOR_TEST);
          yield;
        }
      gl.bindTexture(gl.TEXTURE_2D, lit.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    },
    draw(values) {
      kit.use(face, { ...values, tall, skin: lit });
      gl.bindVertexArray(all);
      gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_INT, 0);
    },
  };
}
