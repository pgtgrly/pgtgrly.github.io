/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lantern itself, worked out for each dot of the window: where a line from the eye meets the tray, the paper vanes, the
// animals on their wire or the wall, and how much of the one flame gets there. What the animals leave out of the light is
// looked up along the way from the flame to the wall, so their shadows grow, blur and lurch by themselves.
// The same few lines also draw the lantern from outside, and through every hole in it the night.
//
//   const r = room(kit, how);     how: 'full' or 'light'
//   r.draw(eye, { … })            all of the window
import { FOOT, HEAD, REACH, RIB, RING, TAU, TRAY, VANES } from './size.js';
import { HEAD as START } from './stage/card.js';

const f = (x) => (Number.isInteger(x) ? x + '.0' : String(x));
const LOOK = (full) => `${START}
#define TAU 6.2831853
uniform vec3 eye, front, right, up; // right and up reach to the edge of the window
uniform vec3 flame; // its middle
uniform vec4 fire; // how bright, how wide, how far its light has come, how hot it is in here
uniform vec4 spin; // the vanes, how fine the ring's picture is, from outside, how high the lantern has gone
uniform vec4 burn; // how far the name has burnt, how it glows, its edges, the cloud's light
uniform vec4 seen; // the window in px, how wide one px is, the time
uniform vec4 page[2]; // where words stand, in px
uniform vec2 plain; // above 0 light paper for dark words, below 0 the shade for light ones
uniform sampler2D ring, stand, cuts, paper, cloud;

float line(float x, float w, float soft) { return 1.0 - smoothstep(w, w + soft, abs(x)); }
// light as a flame gives it: a little is red, more is gold, a lot is cream
vec3 warm(vec3 i, float back) { return 1.0 - exp(-i * vec3(3.4, 1.42, 0.46) - back * vec3(2.7, 0.52, 0.26)); }

// how much of the flame gets to p, for each colour, past the vanes, the animals and whoever stands beside the wick
vec3 reaches(vec3 p, vec3 n, float soft) {
  vec3 d = p - flame;
  float far = dot(d, d), falls = max(0.0, -dot(n, d)) / sqrt(far);
  float a = dot(d.xz, d.xz), b = dot(flame.xz, d.xz), c = dot(flame.xz, flame.xz) - ${f(RING[0] ** 2)};
  float t = (-b + sqrt(max(0.0, b * b - a * c))) / max(a, 1e-4);
  vec3 pass = vec3(1.0);
  if (t < 1.0) {
    vec3 q = flame + t * d;
    vec2 at = vec2(atan(q.x, -q.z) / TAU + 0.5, (q.y - ${f(RING[1])}) / ${f(RING[2])});
    vec4 s = textureLod(ring, at, log2(max(1.0, fire.y * (1.0 - t) * spin.y * soft)));
    pass = 1.0 - s.a + s.rgb * vec3(1.05, 1.5, 2.6);
    pass *= 1.0 - 0.86 * textureLod(stand, at, 0.0).a;
  }
  float v = (${f(VANES[0])} - flame.y) / max(d.y, 1e-3);
  if (d.y > 0.0 && v < 1.0) {
    vec2 q = flame.xz + v * d.xz;
    float r = length(q), k = abs(fract(atan(q.x, q.y) * 12.0 / TAU + spin.x) - 0.5) * 2.0;
    float shut = smoothstep(0.22, 0.52, k) * smoothstep(0.1, 0.2, r);
    pass *= 1.0 - 0.8 * mix(shut, 0.0, smoothstep(${f(VANES[1] - 0.05)}, ${f(VANES[1] + 0.05)}, r));
  }
  return pass * falls * fire.x * smoothstep(fire.z, fire.z - 0.5, sqrt(far)) * 1.18 / (0.3 + 0.7 * far);
}

vec3 night(vec3 d) {
  float high = d.y / max(0.2, length(d.xz)), round1 = atan(d.x, -d.z);
  vec3 c = mix(vec3(0.24, 0.1, 0.3), vec3(0.035, 0.045, 0.17), smoothstep(-0.55, 0.75, high));
  c = mix(c, vec3(0.012, 0.014, 0.07), smoothstep(0.5, 1.9, high));
  vec2 q = vec2(round1 * 0.95, high * 0.95 + spin.w);
  float s = textureLod(paper, q, 0.0).b;
  return c + s * mix(vec3(1.0, 0.62, 0.26), vec3(0.75, 0.86, 1.0), smoothstep(0.02, 0.3, high)) * smoothstep(-0.9, -0.3, high);
}

// the paper from inside
vec3 inside(vec3 p, vec3 d, float px) {
  float a = atan(p.x, -p.z);
  vec2 at = vec2(a, p.y);
  vec4 grain = textureLod(paper, at * 0.8, 0.0);
  vec2 cut = textureLod(cuts, vec2(a / TAU + 0.5, (p.y - ${f(FOOT)}) / ${f(HEAD - FOOT)}), 0.0).rg;
  float rough = grain.r - 0.5;
  // a letter burns from the middle of its strokes outwards
  float hole = max(cut.r + rough * 0.12, cut.g + rough * 0.07 - (1.0 - burn.x) * 0.62);
  float soft = max(0.012, px / ${f(REACH * 2)});
  float open = smoothstep(0.5 - soft, 0.5 + soft, hole);
  if (p.y < ${f(FOOT)} || p.y > ${f(HEAD)}) open = 1.0;
  vec3 out1 = open > 0.0 ? night(d) : vec3(0.0);
  if (open >= 1.0) return out1;

  float r = p.y / ${f(RIB)}, k = fract(r + 0.5) - 0.5, off = k * ${f(RIB)};
  // between two hoops the paper bellies out
  vec3 n = normalize(vec3(-p.x, 0.36 * cos(k * TAU) * sign(k) * -1.0 * (1.0 - abs(k) * 1.2) + rough * 0.5, -p.z));
  vec3 i = reaches(p, n, 1.0);
  float back = fire.x * 0.36 * exp(-0.7 * abs(p.y - flame.y)) * smoothstep(fire.z, fire.z - 0.6, length(p - flame));
  float body = 0.8 + 0.34 * grain.r + 0.3 * (grain.g - 0.4);
  // where two sheets are pasted together the light has to get through both
  float seam = abs(fract(a * 7.0 / TAU + 0.21) - 0.5) * TAU / 7.0;
  body *= 1.0 - 0.13 * line(seam, 0.022, 0.003) - 0.12 * line(seam - 0.022, 0.0015, 0.003);
  // the name is there as a scorch before it burns through, and every hole has a brown edge
  float char1 = smoothstep(0.42, 0.52, cut.g + rough * 0.05) * burn.z + smoothstep(0.16, 0.5, hole) * 0.62;
  body *= 1.0 - 0.3 * exp(-abs(off) / 0.013);
  vec3 c = warm(i * body, back * body);
  c *= mix(vec3(1.0), vec3(0.3, 0.1, 0.07), min(1.0, char1 * char1));
  // the cut edge of the paper catches the light
  c += line(hole - 0.47, 0.012, 0.02 + soft) * (1.0 - open) * vec3(1.0, 0.72, 0.36) * 0.55 * min(1.0, i.r * 1.4);
  // hoops of split bamboo
  float w = 0.0085, h = off / w;
  float rod = 1.0 - smoothstep(1.0, 1.0 + px / w, abs(h));
  if (rod > 0.0) {
    vec3 m = normalize(vec3(-p.x, 0.0, -p.z) * sqrt(max(0.0, 1.0 - min(1.0, h * h))) + vec3(0.0, h, 0.0));
    vec3 e = normalize(flame - p);
    float l = max(0.0, dot(m, e));
    vec3 wood = warm(i * (0.16 + 0.5 * l), back * 0.55) * vec3(0.86, 0.62, 0.5) + pow(l, 18.0) * i * vec3(0.5, 0.34, 0.16);
    c = mix(c, wood, rod);
  }
  // both ends are held by a lacquered hoop
  float end = max(smoothstep(${f(HEAD - 0.085)}, ${f(HEAD - 0.08)}, p.y), smoothstep(${f(FOOT + 0.085)}, ${f(FOOT + 0.08)}, p.y));
  c = mix(c, warm(i * 0.12, back * 0.2) * vec3(0.7, 0.4, 0.4), end);
  // what still glows
  float hot = burn.y * exp(-abs(hole - 0.49) * 26.0) * step(0.02, cut.g);
  c += hot * vec3(1.5, 0.42, 0.08);
  return mix(c, out1, open);
}

// and from outside: the light comes through it, and the sky lies on its sides
vec3 skin(vec3 p, vec3 d, float px, out float open) {
  float a = atan(p.x, -p.z);
  vec2 at = vec2(a, p.y);
  vec4 grain = textureLod(paper, at * 0.8, 0.0);
  vec2 cut = textureLod(cuts, vec2(a / TAU + 0.5, (p.y - ${f(FOOT)}) / ${f(HEAD - FOOT)}), 0.0).rg;
  float rough = grain.r - 0.5, hole = max(cut.r + rough * 0.12, cut.g + rough * 0.07);
  float soft = max(0.012, px / ${f(REACH * 2)});
  open = smoothstep(0.5 - soft, 0.5 + soft, hole);
  if (open >= 1.0) return vec3(0.0);
  vec3 out1 = vec3(p.x, 0.0, p.z);
  float k = fract(p.y / ${f(RIB)} + 0.5) - 0.5, off = k * ${f(RIB)};
  vec3 i = reaches(p, -out1, 1.7);
  float back = fire.x * 0.42 * exp(-0.6 * abs(p.y - flame.y));
  float body = (0.74 + 0.4 * grain.r + 0.3 * (grain.g - 0.4)) * (1.0 - 0.34 * exp(-abs(off) / 0.02));
  vec3 c = 1.0 - exp(-i * body * vec3(3.2, 1.12, 0.25) - back * body * vec3(2.9, 0.62, 0.2));
  float side = 1.0 - abs(dot(normalize(d), out1));
  c = mix(c, c * vec3(0.55, 0.3, 0.42) + vec3(0.05, 0.05, 0.16), side * side * 0.85);
  c *= 1.0 - 0.45 * line(off, 0.0075, px + 0.002);
  c *= mix(vec3(1.0), vec3(0.3, 0.1, 0.07), smoothstep(0.12, 0.5, hole) * 0.8);
  c += line(hole - 0.47, 0.014, 0.03 + soft) * vec3(1.0, 0.6, 0.24) * 0.7;
  c += burn.y * exp(-abs(hole - 0.47) * 20.0) * vec3(1.6, 0.42, 0.06) * step(0.01, cut.r);
  float end = max(smoothstep(${f(HEAD - 0.1)}, ${f(HEAD - 0.095)}, p.y), smoothstep(${f(FOOT + 0.1)}, ${f(FOOT + 0.095)}, p.y));
  c = mix(c, vec3(0.24, 0.03, 0.05) + vec3(0.25, 0.12, 0.1) * pow(side, 3.0), end);
  return c;
}

vec3 tray(vec3 p, vec3 d, float px) {
  float r = length(p.xz), a = atan(p.x, p.z);
  vec3 i = reaches(p, vec3(0.0, 1.0, 0.0), 1.0);
  // darkest right under the lamp
  i *= smoothstep(0.07, 0.24, r);
  vec4 grain = textureLod(paper, p.xz * 1.3, 0.0);
  vec3 c = warm(i * 0.17 * (0.7 + 0.6 * grain.g), fire.x * 0.045) * vec3(0.72, 0.42, 0.44);
  // brass laid into the lacquer
  float inlay = line(r - 0.6, 0.004, px) + line(r - 0.5, 0.003, px);
  float w = abs(fract(a * 18.0 / TAU) - 0.5) * 2.0;
  inlay += line(r - 0.55 - 0.03 * cos(w * 3.14159), 0.004, px * 1.4) * 0.9;
  c += inlay * warm(i * 0.34, fire.x * 0.12) * vec3(0.95, 0.75, 0.55);
  // it is polished: the wall stands on its head in it
  vec3 m = vec3(d.x, -d.y, d.z);
  float A = dot(m.xz, m.xz), B = dot(p.xz, m.xz), C = r * r - 1.0;
  vec3 q = p + m * (-B + sqrt(B * B - A * C)) / A;
  float shine = 0.07 + 0.5 * pow(1.0 - clamp(m.y / length(m), 0.0, 1.0), 4.0);
  if (q.y < ${f(HEAD)}) c += shine * warm(reaches(q, vec3(-q.x, 0.0, -q.z), 2.0), fire.x * 0.2);
  vec3 to = flame - p;
  float near = length(cross(to, m)) / length(m);
  c += fire.x * vec3(1.0, 0.66, 0.3) * (exp(-near * near * 700.0) * 0.8 + exp(-near * near * 60.0) * 0.2);
  // its rim
  c = mix(c, warm(i * 0.5, 0.1) * vec3(0.9, 0.35, 0.28), smoothstep(${f(TRAY[1] - 0.026)}, ${f(TRAY[1] - 0.02)}, r));
  return c;
}

void main() {
  vec2 s = v * 2.0 - 1.0, dot1 = vec2(v.x, 1.0 - v.y) * seen.xy;
  vec3 d = normalize(front + s.x * right + s.y * up);
  float A = max(1e-5, dot(d.xz, d.xz)), B = dot(eye.xz, d.xz), C = dot(eye.xz, eye.xz) - 1.0, D = B * B - A * C;
  float from = 0.0, shell = 0.0;
  vec3 c = vec3(0.0), over = vec3(0.0);
  bool within = C < 0.0;
  if (!within && D > 0.0 && B < 0.0) {
    float t = (-B - sqrt(D)) / A;
    vec3 p = eye + d * t;
    if (p.y > ${f(FOOT)} && p.y < ${f(HEAD)}) {
      float open;
      over = skin(p, d, t * seen.z, open);
      shell = 1.0 - open;
      within = open > 0.0;
    } else within = true;
    from = t;
  }
  if (within) {
    float t = (-B + sqrt(max(0.0, D))) / A;
    vec3 p = eye + d * t;
    float low = (${f(TRAY[0])} - eye.y) / d.y;
    vec3 on = eye + d * low;
    bool lies = low > from && low < t && dot(on.xz, on.xz) < ${f(TRAY[1] ** 2)};
    c = lies ? tray(on, d, low * seen.z) : inside(p, d, t * seen.z);
    // the animals on the far side of the wire, with the flame on their faces
    float E = dot(eye.xz, eye.xz) - ${f(RING[0] ** 2)}, G = B * B - A * E;
    if (G > 0.0) {
      float r = (-B + sqrt(G)) / A;
      if (r > from && (!lies || r < low)) {
        vec3 q = eye + d * r;
        float h = (q.y - ${f(RING[1])}) / ${f(RING[2])}, a = atan(q.x, -q.z) / TAU + 0.5;
        if (h > 0.0 && h < 1.0) {
          vec4 g = textureLod(ring, vec2(a, h), log2(max(1.0, seen.z * r * spin.y)));
          if (g.a > 0.004) {
            vec3 k = g.rgb / g.a, to = q - flame;
            float film = smoothstep(0.24, 0.6, max(k.r, k.g)), l = fire.x / (0.45 + 1.7 * dot(to, to));
            vec3 red = 1.0 - exp(-l * vec3(1.5, 0.17, 0.1) * (0.7 + 0.8 * textureLod(paper, vec2(a * 3.4, h * 0.9), 0.0).g));
            c = mix(c, mix(red, min(vec3(1.0), k * (0.35 + 0.75 * l)), film), g.a);
          }
        } else if (h >= 1.0 && q.y < ${f(VANES[0])}) {
          float w = (abs(fract(a * 14.0 - spin.x * 14.0 / 12.0) - 0.5) * ${f((RING[0] * TAU) / 14)});
          c = mix(c, vec3(0.36, 0.1, 0.05) * fire.x, line(w, 0.0022, r * seen.z) * 0.75);
        }
      }
    }
    // the vanes, seen from below
    float high = (${f(VANES[0])} - eye.y) / d.y;
    if (high > from && high < t && !lies) {
      vec2 q = (eye + d * high).xz;
      float r = length(q), w = high * seen.z;
      if (r < ${f(VANES[1])}) {
        float g = fract(atan(q.x, q.y) * 12.0 / TAU + spin.x), k = abs(g - 0.5) * 2.0, e = w * 24.0 / (TAU * max(r, 0.05));
        float leaf = smoothstep(0.34 - e, 0.34 + e, k) * smoothstep(0.1, 0.1 + w, r);
        float g2 = fract(g + 0.5), l = fire.x * 0.95 / (0.4 + r * r + 1.1);
        vec3 col = warm(vec3(l * (0.42 + 1.1 * g2)), 0.16 * fire.x) * mix(vec3(1.0, 0.5, 0.4), vec3(1.0), step(0.5, fract(floor(atan(q.x, q.y) * 12.0 / TAU + spin.x + 0.5) * 0.5)));
        col *= 0.8 + 0.4 * textureLod(paper, vec2(g2 * 0.4, r), 0.0).g;
        float hoop = max(line(r - ${f(VANES[1] - 0.012)}, 0.01, w), line(r - 0.1, 0.02, w));
        col = mix(col, vec3(0.42, 0.13, 0.05) * fire.x, hoop);
        c = mix(c, col, max(leaf, hoop));
      }
    }
    // the air around the flame shines too
    vec3 to = flame - eye;
    float along = dot(to, d), k = dot(to, to) - along * along;
    c += fire.x * vec3(1.0, 0.5, 0.16) * (0.028 / (0.05 + k * 2.2) + 0.1 * exp(-k * 3.0)) * smoothstep(0.0, 0.3, along - from) * (1.0 - 0.6 * c);
    c = mix(c, over, shell);
  } else c = shell > 0.0 ? over : night(d);
  // words stand on plain paper, or in the shade
  for (int n = 0; n < 2; n++) {
    if (plain[n] == 0.0) continue;
    vec2 e = min(dot1 - page[n].xy, page[n].zw - dot1);
    float k = smoothstep(-34.0, 30.0, min(e.x, e.y)) * abs(plain[n]);
    if (k <= 0.0) continue;
    c = mix(c, plain[n] > 0.0 ? mix(vec3(0.93, 0.6, 0.27), vec3(1.0, 0.84, 0.5), c) : c * vec3(0.2, 0.17, 0.22) + vec3(0.03, 0.008, 0.02), k);
  }
  vec2 e = v - 0.5;
  c *= 1.0 - dot(e, e) * 0.5 * vec3(0.7, 1.0, 0.85);
  o = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0);
}`;

export function room(kit, how) {
  const program = kit.program(LOOK(how === 'full'));
  return {
    draw(values) {
      kit.use(program, values);
      kit.fill();
    },
  };
}
