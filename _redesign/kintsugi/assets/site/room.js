/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop in the evening: shelves with pots behind the bench, a wall of window opposite. It is painted once, by the card,
// onto one small square, and everything looks it up there: what lies behind, what the glaze mirrors, and the light from all sides.
import { FRAG, ROOM, AROUND, NOISE, out } from './glsl.js';

const PAINT = `${FRAG}
in vec2 v;
out vec4 o;
uniform sampler2D tile;
${NOISE}
${ROOM}
const vec3 LAMP = vec3(-150.0, 380.0, 170.0);
float box(vec2 p, vec2 a, vec2 b, float w) {
  vec2 q = smoothstep(a - w, a + w, p) * (1.0 - smoothstep(b - w, b + w, p));
  return q.x * q.y;
}
float lit(vec3 p, vec3 n) {
  vec3 l = LAMP - p;
  float d = length(l);
  return 0.1 + 1.5 * max(0.0, dot(n, l / d)) / (1.0 + d * d / 640000.0);
}
vec3 wood(vec2 p, float wide, vec3 c) {
  float n = floor(p.x / wide), g = texture(tile, vec2(p.x * 0.004 + n * 0.37, p.y * 0.0007)).g;
  return c * (0.55 + 0.9 * g) * (0.72 + 0.5 * hash1(vec2(n, 3.0))) * (0.35 + 0.65 * smoothstep(0.0, 7.0, abs(fract(p.x / wide) - 0.5) * wide * -1.0 + wide * 0.5));
}
// a shelf full of pots. Each has a shape of its own
vec3 shelves(vec3 p) {
  float row = floor((p.y - 40.0) / 300.0), y = p.y - 40.0 - row * 300.0;
  vec3 c = wood(p.xy, 190.0, vec3(0.2, 0.085, 0.045)) * lit(p, vec3(0, 0, 1)) * (0.35 + 0.65 * smoothstep(0.0, 150.0, 300.0 - y) );
  if (row < 0.0 || row > 5.0) return c;
  float shift = hash1(vec2(row, 9.0)) * 190.0, n = floor((p.x + shift) / 190.0), x = (p.x + shift - (n + 0.5) * 190.0);
  vec2 h = hash2(vec2(n, row + 20.0)), k = hash2(vec2(n + 40.0, row));
  float tall = 95.0 + 140.0 * h.x, w = 34.0 + 42.0 * h.y, t = (y - 14.0) / tall;
  if (k.x > 0.12 && t > 0.0 && t < 1.0) {
    float shape = k.y < 0.34 ? 0.45 + 0.6 * sin(t * 2.6 + 0.25) : k.y < 0.66 ? 0.3 + 0.75 * sqrt(max(0.0, 1.0 - pow(t * 1.5 - 0.6, 2.0))) : 0.55 + 0.5 * t * t;
    shape = mix(shape, k.y < 0.66 ? 0.42 : 1.05, smoothstep(0.82, 0.98, t) * 0.7);
    float s = (x + (h.x - 0.5) * 40.0) / (w * shape);
    if (abs(s) < 1.0) {
      vec3 normal = normalize(vec3(s, 0.15, sqrt(1.0 - s * s)));
      float pick = fract(h.x * 7.3 + k.x * 3.1);
      vec3 own = pick < 0.42 ? vec3(0.8, 0.78, 0.72) : pick < 0.6 ? vec3(0.1, 0.17, 0.42) : pick < 0.74 ? vec3(0.42, 0.58, 0.5) : pick < 0.88 ? vec3(0.62, 0.24, 0.1) : vec3(0.05, 0.035, 0.035);
      float band = smoothstep(0.02, 0.0, abs(t - 0.62) - 0.05) + smoothstep(0.01, 0.0, abs(t - 0.2) - 0.012);
      if (pick < 0.42) own = mix(own, vec3(0.12, 0.2, 0.5), band * 0.85);
      c = own * lit(p + vec3(0, 0, 70), normal) * 0.95;
      c += vec3(1.0, 0.9, 0.75) * smoothstep(0.17, 0.05, length(vec2(s + 0.38, (t - 0.72) * tall / w))) * 1.0;
      c *= 1.0 - 0.55 * smoothstep(0.4, 1.0, abs(s));
    }
  }
  if (y < 14.0) c = vec3(0.34, 0.16, 0.08) * lit(p, vec3(0, 0.5, 0.86)) * (0.6 + 0.4 * texture(tile, p.xy * 0.002).g);
  else c *= 0.45 + 0.55 * smoothstep(0.0, 60.0, 300.0 - y);
  return c;
}
// the window: many panes, a garden outside that is almost dark
vec4 window(vec3 p) {
  vec3 c = wood(p.xy, 240.0, vec3(0.15, 0.07, 0.045)) * lit(p, vec3(0, 0, -1));
  vec2 q = (p.xy - vec2(-1050.0, 70.0)) / vec2(350.0, 340.0), i = floor(q), f = abs(fract(q) - 0.5);
  float open = box(p.xy, vec2(-1050.0, 70.0), vec2(1050.0, 1430.0), 3.0) * (1.0 - smoothstep(0.452, 0.462, max(f.x, f.y)));
  c = mix(c, vec3(0.09, 0.045, 0.03) * lit(p, vec3(0, 0, -1)), box(p.xy, vec2(-1080.0, 40.0), vec2(1080.0, 1460.0), 3.0));
  // hills and the crowns of trees, then branches that hang into the picture
  float hill = 330.0 + 90.0 * texture(tile, vec2(p.x * 0.0003, 0.2)).r + 60.0 * sin(p.x * 0.003 + 1.0);
  float crown = 210.0 + 150.0 * smoothstep(0.35, 0.75, texture(tile, vec2(p.x * 0.0011, 0.6)).r) + 50.0 * texture(tile, p.xy * 0.006).g;
  float light = mix(0.42, 0.72, smoothstep(hill - 5.0, hill + 8.0, p.y));
  light = mix(0.12, light, smoothstep(crown - 6.0, crown + 10.0, p.y));
  vec2 b = p.xy * vec2(0.0016, 0.0026);
  float bough = texture(tile, b + 0.3).r * 0.6 + texture(tile, b * 5.0).g * 0.4 + (p.y - 1150.0) * 0.0006 + (p.x - 200.0) * 0.00022;
  light *= 1.0 - 0.8 * smoothstep(0.6, 0.64, bough);
  float glass = 0.86 + 0.14 * hash1(i);
  return vec4(c * (1.0 - open), open * light * glass);
}
void main() {
  vec3 d = unfold(v);
  vec3 far = max((LOW - MID) / d, (TOP - MID) / d);
  float t = min(far.x, min(far.y, far.z));
  vec3 p = MID + d * t;
  vec4 c;
  if (t == far.z) c = d.z > 0.0 ? window(p) : vec4(shelves(p), 0.0);
  else if (t == far.x) {
    c = vec4(wood(p.zy, 260.0, vec3(0.17, 0.08, 0.05)) * lit(p, vec3(-sign(d.x), 0, 0)), 0.0);
    // the light of the window lies along the walls
    c.rgb += vec3(0.02, 0.03, 0.05) * smoothstep(-400.0, 1400.0, p.z);
  } else if (d.y > 0.0) c = vec4(wood(p.xz, 170.0, vec3(0.13, 0.06, 0.035)) * lit(p, vec3(0, -1, 0)) * (0.5 + 0.5 * smoothstep(40.0, 60.0, abs(fract(p.z / 420.0) - 0.5) * 420.0)), 0.0);
  else c = vec4(vec3(0.02, 0.009, 0.008) * lit(p, vec3(0, 1, 0)), 0.0);
  o = vec4(sqrt(clamp(c.rgb, 0.0, 1.0)), c.a);
}`;
// the floor: red lacquer under black, polished until it comes through
const LACQUER = (fine) => `
uniform sampler2D tile;
${fine ? 'uniform sampler2D under;\nuniform vec2 size;' : ''}
${NOISE}
vec3 lacquer(vec3 p, vec3 d, float far) {
  float c = -d.y, f = 0.09 + 0.91 * pow(1.0 - c, 4.0);
  ${
    fine
      ? `vec2 wave = (texture(tile, p.xz * 0.0021).rg - 0.5) * 0.012 + (texture(tile, p.xz * 0.017).rg - 0.5) * 0.002;
  vec2 at = gl_FragCoord.xy / size + wave * vec2(1.0, 0.8);
  vec3 m = texture(under, at).rgb * 0.4;
  float w = 0.0016 + 0.0016 * texture(tile, p.xz * 0.005).r;
  m += (texture(under, at + vec2(w, w * 0.3)).rgb + texture(under, at - vec2(w, w * 0.3)).rgb + texture(under, at + vec2(-w * 0.3, w * 1.6)).rgb + texture(under, at + vec2(w * 0.3, -w * 1.6)).rgb) * 0.15;`
      : `vec3 m = room(p, vec3(d.x, -d.y, d.z), 2.0);`
  }
  vec3 l = lamp - p;
  float k = 90000.0 / dot(l, l);
  vec3 c3 = vec3(0.034, 0.0085, 0.007) * (0.7 + 0.7 * texture(tile, p.xz * 0.0013).r) * (lampCol * k * max(0.0, normalize(l).y) + bounce + 0.2 * skyLow) + m * f;
  // gold dust, sprinkled while it was wet. Each flake lies a little differently
  vec2 g = p.xz * 0.42, i = floor(g), h = hash2(i);
  float near = smoothstep(900.0, 120.0, far), many = smoothstep(0.42, 0.7, texture(tile, p.xz * 0.0026).r);
  vec3 n = normalize(vec3(h.x - 0.5, 1.6, h.y - 0.5));
  float s = pow(max(0.0, dot(reflect(d, n), normalize(l))), 90.0);
  float fleck = smoothstep(0.17, 0.05, length(fract(g) - 0.3 - 0.4 * h)) * step(hash1(i + 5.0), 0.1 + 0.5 * many) * near;
  return c3 + fleck * vec3(1.0, 0.62, 0.22) * (0.05 * k * lampCol + s * 7.0 * k * lampCol + 0.04 * skyLow);
}`;
// Without a mirror the floor needs no pass of its own: it is painted together with what lies behind
const BACK = (fine) => `${FRAG}
in vec2 v;
out vec4 o;
uniform vec3 eye, front, right, up;
uniform float soft;
${AROUND}
${fine ? '' : LACQUER(false)}
${out(fine)}
void main() {
  vec2 q = v * 2.0 - 1.0;
  vec3 d = normalize(front + right * q.x + up * q.y);
  ${
    fine
      ? ''
      : `if (d.y < -0.001) {
    float far = eye.y / -d.y;
    vec3 p = eye + d * far;
    if (p.z > LOW.z && p.z < TOP.z && abs(p.x) < TOP.x) {
      o = give(lacquer(p, d, far), 1.0);
      return;
    }
  }`
  }
  o = give(room(eye, d, soft), 1.0);
}`;
const FLOOR = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 rows[4];
uniform vec3 eye;
out vec3 p;
void main() {
  p = vec3(eye.x + at.x * 2600.0, 0.0, eye.z + at.y * 2600.0);
  vec4 q = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}
//--
${FRAG}
in vec3 p;
out vec4 o;
uniform vec3 eye;
${AROUND}
${LACQUER(true)}
${out(true)}
void main() {
  vec3 to = p - eye;
  float far = length(to);
  // it ends at the walls
  bool on = p.z > LOW.z && p.z < TOP.z && abs(p.x) < TOP.x;
  o = give(on ? lacquer(p, to / far, far) : room(eye, to / far, 2.0), 1.0);
}`;

export function room(kit, { fine }) {
  const { gl } = kit;
  const paint = kit.program(PAINT),
    back = kit.program(BACK(fine));
  const [v, f] = FLOOR.split('//--\n');
  const floor = fine ? kit.program(f, v) : null;
  const around = kit.target(fine ? 1024 : 512, fine ? 1024 : 512);
  return {
    around: around.t,
    make(tile) {
      kit.onto(around);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      kit.use(paint, { tile });
      kit.fill();
      gl.bindTexture(gl.TEXTURE_2D, around.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
      );
    },
    // as far away as can be, and only where nothing stands before it
    back(v) {
      kit.use(back, v);
      gl.depthRange(1, 1);
      kit.fill();
      gl.depthRange(0, 1);
    },
    floor(v) {
      kit.use(floor, v);
      kit.fill();
    },
  };
}
