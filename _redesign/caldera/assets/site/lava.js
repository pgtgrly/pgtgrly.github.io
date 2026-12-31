/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lava. Its skin is plates that drift apart on what flows below them: the seams open, a plate turns over, glows all over and
// gets dark again. In the middle it runs fast, at the banks it stands still. Two skins are always on their way, half a turn
// apart, and one takes over from the other, so that nothing is ever pulled out of shape for long.
import { FRAG, VERT, SKY, SHINE, HOT, out } from './glsl.js';
import { VENTS } from './matter.js';
import { BED, FACE, river, noise, cloud } from './island.js';
import { hypot, max, min, abs, ease, clip, mix } from './paintbox.js';

const VERTEX = `${VERT}
in vec4 at, flow; // its place and how hot | along, across, how fast, when it opens
uniform vec4 plate[3];
uniform float onFace, time, level1;
out vec3 p;
out vec4 f;
out float hot;
void main() {
  p = at.xyz;
  if (onFace > 0.5) p = vec3(dot(plate[0].xyz, at.xyz), dot(plate[1].xyz, at.xyz), dot(plate[2].xyz, at.xyz)) + vec3(plate[0].w, plate[1].w, plate[2].w);
  else p.y += level1 + 0.18 * sin(at.x * 0.31 + time * 1.3) * sin(at.z * 0.27 - time * 0.9) * at.w;
  f = flow;
  hot = at.w;
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec4 f;
in float hot;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile, skin;
uniform float time, open, power, dead;
uniform vec4 vent[${VENTS}];
${SKY}
${HOT}
${SHINE}
${out(fine)}
const float TURN = 11.0, SIZE = 0.052;
// one skin that is so far on its way: how hot, how high it is folded
vec3 crust(float k, float pick) {
  vec2 q = vec2(f.x - f.z * (k - 0.35) * TURN * 1.9, f.y) * SIZE + pick;
  vec4 s = texture(skin, q);
  ${fine ? 'vec4 s2 = texture(skin, q * 2.7 + 0.31);' : ''}
  // the older the skin, the wider its seams, where it runs fast most of all
  float wide = (0.05 + 0.20 * k + 0.06 * f.z) * (0.25 + 1.0 * hot);
  float seam = 1.0 - smoothstep(wide * 0.25, wide + 0.03, s.r - (s.b - 0.5) * 0.10);
  // now and then a plate turns over
  float mine = fract(s.g * 7.31 + time * 0.023 + pick), over = exp(-mine * 17.0) * step(0.16, hot);
  float t = seam * (0.62 + 0.42 * hot) + over * 0.62 * (0.6 + 0.6 * s.b);
  ${fine ? 't += (1.0 - smoothstep(0.02, 0.10 + 0.10 * hot, s2.r)) * 0.30 * smoothstep(0.35, 0.9, hot) * (1.0 - seam);' : ''}
  return vec3(t, s.b${fine ? ' * 0.75 + s2.b * 0.25' : ''}, s.r);
}
void main() {
  float go = time / TURN, k1 = fract(go), k2 = fract(go + 0.5);
  vec3 a = crust(k1, floor(go) * 0.317), b = crust(k2, floor(go + 0.5) * 0.317 + 0.43);
  float mix1 = smoothstep(0.15, 0.85, abs(1.0 - 2.0 * k1));
  vec3 s = mix(a, b, mix1);
  // where it is hottest there is no skin at all, only streaks
  vec2 q = vec2(f.x * 0.35 - time * f.z * 0.75, f.y * 1.15);
  float broad = texture(tile, q * 0.021).r, streak = texture(tile, q * vec2(0.05, 0.085) + broad * 0.12).g;
  float bare = smoothstep(0.62, 1.02, hot + (broad - 0.5) * 1.5 + 0.10 * f.z);
  float t = mix(s.x, 0.62 + 0.62 * streak - 0.30 * smoothstep(0.55, 0.2, streak), bare);
  // it breaks open from one place, and what is behind the crack is hottest
  float since = open - f.w * 1.05 - 0.10;
  float born = smoothstep(0.0, 0.10, since);
  t = t * born * (1.0 + 0.55 * exp(-max(0.0, since) * 3.2)) + 0.75 * smoothstep(-0.055, 0.0, since) * smoothstep(0.10, 0.0, since) * step(0.12, 1.0 - smoothstep(0.0, 0.2, s.z)) ;
  for (int i = 0; i < ${VENTS}; i++) {
    float r = length(p - vent[i].xyz) / 6.0;
    t += max(0.0, vent[i].w * (1.0 - r * r)) * (0.35 + 0.8 * smoothstep(0.35, 0.05, s.z));
  }
  t *= power;
  vec3 d = normalize(p - eye);
  // the skin itself: nearly black, with a grey shine on its folds
  vec3 N = normalize(cross(dFdx(p), dFdy(p)));
  if (dot(N, d) > 0.0) N = -N;
  float fold = s.y;
  vec2 g = vec2(dFdx(fold), dFdy(fold)) / max(length(fwidth(p)), 1e-3);
  N = normalize(N - (normalize(dFdx(p)) * g.x + normalize(dFdy(p)) * g.y) * 0.55);
  vec3 c = vec3(0.034, 0.030, 0.034) * (0.4 + 1.3 * fold);
  vec3 light = shine(p, N) * 0.8 + zenith * (0.5 + 0.5 * N.y) + horizon * 0.4 + sunCol * max(0.0, dot(N, sunDir));
  vec3 m = reflect(d, N);
  float fr = 0.05 + 0.6 * pow(1.0 - clamp(-dot(N, d), 0.0, 1.0), 4.0);
  c = c * light + (sky(m) * 0.6 + shine(p, m) * 0.35) * fr * 0.55;
  // skin that has just closed still glows from below
  t += 0.10 * hot * born * power * (1.0 - 0.7 * s.z);
  o = give(far(mix(c, c * 0.2, min(1.0, t * 2.0)) + hotness(t) * (1.0 - dead), p, eye), 1.0);
}`;

export function lava(kit, fine) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'flow']);
  return {
    mesh({ data, index }) {
      const all = gl.createVertexArray();
      gl.bindVertexArray(all);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      }
      gl.bindVertexArray(null);
      return { all, many: index.length, triangles: index.length / 3 };
    },
    draw(v, list) {
      kit.use(look, v);
      for (const { all, many } of list) {
        gl.bindVertexArray(all);
        gl.drawElements(gl.TRIANGLES, many, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}
const net = (rows, columns, at) => {
  const data = [],
    index = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) data.push(...at(i / rows, j / columns));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < columns; j++) {
      const a = i * (columns + 1) + j,
        b = a + columns + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
};
// The sheet that runs down between the letters, in their own measures. It is hottest right beside a letter
export function sheet(field, { fine }) {
  const from = [2, -23];
  return net(fine ? 60 : 40, fine ? 90 : 60, (i, j) => {
    const x = mix(-46, 46, j),
      y = mix(33, -25.5, i),
      d = field.at(x, y),
      edge = clip((41 - abs(x) + 3 * noise(y * 0.2, 1)) / 11) * clip((29 - y) / 8);
    const near = Math.exp(-max(0, -d) / 3.4),
      hot = (0.22 + 0.34 * near + 0.42 * max(0, cloud(x * 0.11, y * 0.035, 3) + 0.12) + 0.22 * ease((-y - 6) / 18)) * edge;
    const when = clip(hypot((x - from[0]) * 0.62, y - from[1]) / 45) ** 0.62;
    return [x, y, -0.35 + 0.5 * noise(x * 0.4, y * 0.3), clip(hot), -y, x, 0.35 + 0.4 * clip(hot), when];
  }); // prettier-ignore
}
// the pool at the foot of the letters, and the river down to the sea
export function stream({ fine }) {
  const rows = fine ? 190 : 120;
  let long = 0,
    was = null;
  return net(rows, fine ? 18 : 12, (i, j) => {
    const p = river(i),
      q = river(min(1, i + 0.004)),
      r = river(max(0, i - 0.004)),
      l = hypot(q[0] - r[0], q[2] - r[2]) || 1,
      side = [(q[2] - r[2]) / l, -(q[0] - r[0]) / l],
      w = j * 2 - 1;
    if (j === 0) {
      if (was) long += hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]);
      was = p;
    }
    const wide = p[3] * 1.06,
      steep = clip((abs(q[1] - r[1]) / l) * 2.5 - 0.3),
      heat = (0.60 + 0.12 * noise(i * 26, 3) + 0.5 * steep - 0.1 * ease(i)) * (1 - abs(w) ** 5) * (1 - 0.25 * abs(w));
    return [p[0] + side[0] * w * wide, p[1] - 0.25 * w * w + 0.22 * noise(i * 90, w * 3), p[2] + side[1] * w * wide, clip(heat), long, w * p[3], p[4] * (1 - 0.82 * w * w), 0.5 + 0.5 * i]; // prettier-ignore
  });
}
// a round lake: [middle], how wide, how hot
export const lake = ([x, y, z], r, hot, rings = 10) =>
  net(rings, 28, (i, j) => {
    const a = j * Math.PI * 2,
      q = r * i * (1 + 0.07 * noise(Math.cos(a) * 2, Math.sin(a) * 2) * i);
    return [x + q * Math.sin(a), y, z + q * Math.cos(a), hot * (1 - 0.45 * i ** 4), q * Math.sin(a), q * Math.cos(a), 0.5, 0]; // prettier-ignore
  });

/* ---- its light ---- */
// One small map of the ground: how strong the light of the lava is there, where it comes from, and how high the lava stands.
export function* glowMap(size, wide, middle) {
  const spots = [];
  // [x, z, height, how far it reaches, how strong]
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++) {
      const b = -22 + j * 11,
        a = -36 + i * 9;
      spots.push([a, FACE.at[2] + FACE.up[2] * b, FACE.at[1] + FACE.up[1] * b, 7, 0.62]);
    }
  for (let i = 0; i < BED.length; i += 2) {
    const [x, y, z, w] = BED[i];
    spots.push([x, z, y, 3 + w * 0.72, 0.75]);
    if (w > 11) spots.push([x - w * 0.6, z, y, w * 0.5, 0.6], [x + w * 0.6, z, y, w * 0.5, 0.6]);
  }
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = middle[0] + ((i + 0.5) / size - 0.5) * wide,
        z = middle[1] + ((j + 0.5) / size - 0.5) * wide;
      let sum = 0,
        gx = 0,
        gz = 0,
        high = 0,
        all = 0;
      for (const [sx, sz, y, r, k] of spots) {
        const dx = sx - x,
          dz = sz - z,
          d = dx * dx + dz * dz,
          r2 = r * r,
          v = (k * r2) / (r2 + d);
        const e = v * v * v;
        sum = max(sum, v);
        gx += (dx / Math.sqrt(d + 4)) * e;
        gz += (dz / Math.sqrt(d + 4)) * e;
        high += y * e;
        all += e;
      }
      const l = max(all, 1e-6),
        n = (j * size + i) * 4;
      data[n] = 255 * clip(Math.sqrt(sum) * 0.98 - 0.06);
      data[n + 1] = 127.5 + 127.5 * clip2(gx / l);
      data[n + 2] = 127.5 + 127.5 * clip2(gz / l);
      data[n + 3] = 2 * clip(high / l / 128) * 127.5;
    }
    if (j % 6 === 5) yield;
  }
  return data;
}
const clip2 = (v) => max(-1, min(1, v));
