/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything solid is made of, and the one program that draws it: the mountain that can sink, the stones that rise out of
// it, and all the things that people made. One program means one wait while the page loads.
import { FRAG, VERT, JOINT, SKY, SHINE, HOT, LAMPS, out } from './glsl.js';

export const THING = 0,
  LAND = 1,
  STONES = 2; // the three forms that the points can have
export const VENTS = 6,
  KNOCKS = 3;
// colour, gloss | metal, how much light it gives by itself, which pattern
const PLAIN = 0,
  ROCK = 1,
  GROUND = 2,
  STONE = 3,
  CRYSTAL = 4,
  GLASS = 5,
  WOOD = 6,
  BRICK = 7,
  EMBER = 8;
const STUFF = {
  stone: [0.05, 0.047, 0.056, 0.5, 0, 0, STONE],
  ground: [0.06, 0.054, 0.06, 0.12, 0, 0, GROUND],
  rock: [0.075, 0.06, 0.06, 0.1, 0, 0, ROCK],
  iron: [0.05, 0.045, 0.05, 0.6, 0.4, 0, PLAIN],
  steel: [0.5, 0.5, 0.54, 0.9, 1, 0, PLAIN],
  brass: [0.95, 0.55, 0.18, 0.9, 1, 0, PLAIN],
  copper: [0.9, 0.36, 0.16, 0.9, 1, 0, PLAIN],
  leather: [0.13, 0.055, 0.025, 0.3, 0, 0, PLAIN],
  hide: [0.32, 0.15, 0.055, 0.25, 0, 0, PLAIN],
  orange: [0.86, 0.2, 0.022, 0.95, 0, 0, PLAIN],
  ivory: [0.84, 0.78, 0.66, 0.9, 0, 0, PLAIN],
  teal: [0.015, 0.22, 0.22, 0.9, 0, 0, PLAIN],
  rubber: [0.035, 0.03, 0.035, 0.5, 0, 0, PLAIN],
  screen: [0.006, 0.008, 0.014, 1, 0, 0, PLAIN],
  eye: [0.6, 0.95, 0.9, 0.2, 0, 2.4, PLAIN],
  wood: [0.3, 0.15, 0.07, 0.3, 0, 0, WOOD],
  pale: [0.62, 0.42, 0.24, 0.3, 0, 0, WOOD],
  brick: [0.3, 0.12, 0.07, 0.1, 0, 0, BRICK],
  ember: [1, 0.4, 0.1, 0, 0, 1, EMBER],
  melt: [1, 0.6, 0.2, 0.5, 0, 1, EMBER],
  green: [0.03, 0.62, 0.3, 1, 0, 0, CRYSTAL],
  sea: [0.02, 0.5, 0.55, 1, 0, 0, CRYSTAL],
  violet: [0.35, 0.16, 0.62, 1, 0, 0, CRYSTAL],
  amber: [1, 0.36, 0.04, 1, 0, 0, GLASS],
  cobalt: [0.05, 0.14, 0.75, 1, 0, 0, GLASS],
  bottle: [0.05, 0.5, 0.25, 1, 0, 0, GLASS],
  ruby: [0.75, 0.03, 0.07, 1, 0, 0, GLASS],
  clear: [0.55, 0.8, 0.8, 1, 0, 0, GLASS],
  cream: [0.85, 0.72, 0.5, 0.4, 0, 0, PLAIN],
};
export const OF = Object.fromEntries(Object.keys(STUFF).map((n, i) => [n, i]));
const MANY = Object.keys(STUFF).length;
export const stuff = new Float32Array(Object.values(STUFF).flatMap((v) => [...v, 0]));

const VERTEX = `${VERT}
${JOINT}
in vec4 at, more, own;
uniform vec4 stuff[${MANY * 2}];
uniform vec4 plate[3]; // the face of the name: across, up, out of it, and its place
uniform vec4 knock[${KNOCKS}]; // where somebody tapped on it, how long ago, how hard
uniform float form, time, clock, fall, sink, shiver;
out vec3 p;
out vec3 n;
out vec4 w;
flat out vec4 body, how;
void main() {
  int of = 0;
  if (form < 0.5) {
    vec4 a = joint(more.w, 0), b = joint(more.w, 1), c = joint(more.w, 2);
    of = int(at.w + 0.5);
    p = turned(a, at.xyz * b.w) + b.xyz;
    n = turned(a, more.xyz) + 1e-6;
    w = own;
    w.z += c.a;
  } else if (form < 1.5) {
    of = ${OF.ground};
    // the middle drops, each piece in its own time, until it lies on the ground of the hole. The rest sinks into the sea
    float y = own.y < 0.5 ? max(at.w, at.z - fall * (0.92 + 0.16 * own.x) - 1.5 * step(0.01, fall) * own.x) : mix(at.z, at.w, sink);
    float k = own.y < 0.5 ? step(y, at.w + 0.01) : sink;
    vec2 h = mix(more.xy, more.zw, k);
    p = vec3(at.x, y, at.y);
    n = vec3(h.x, sqrt(max(0.02, 1.0 - dot(h, h))), h.y);
    w = vec4(own.y, own.w, mix(1.0, own.z, k), own.x);
  } else {
    of = ${OF.stone};
    float start = 0.12 + more.z * 1.05, since = clock - start - 0.16, x = max(0.0, since * 2.3);
    float up = own.z > 0.5 ? 1.0 - exp(-2.6 * x) * cos(4.6 * x) : 1.0;
    float high = own.y * up;
    vec2 v = at.xy, c = more.xy;
    for (int i = 0; i < ${KNOCKS}; i++) {
      float d = length(c - knock[i].xy), late = knock[i].z - d * 0.045;
      if (late > 0.0) high += own.z * knock[i].w * sin(late * 11.0) * exp(-late * 3.2) / (1.0 + d * d * 0.025);
    }
    // no stone is cut quite level
    vec2 lean = vec2(fract(more.w * 7.13), fract(more.w * 13.7)) - 0.5;
    float z = at.z > 0.5 ? high + dot(v - c, lean) * 0.32 - (at.w > 0.5 && at.w < 1.5 ? 0.13 : 0.0) : -1.2;
    p = vec3(dot(plate[0].xyz, vec3(v, z)), dot(plate[1].xyz, vec3(v, z)), dot(plate[2].xyz, vec3(v, z))) + vec3(plate[0].w, plate[1].w, plate[2].w);
    vec3 m = at.w < 1.5 ? vec3(lean * -0.32 + (v - c) * (at.w > 0.5 ? 0.55 : 0.0), 1.0) : vec3(v - c, 0.0);
    n = vec3(dot(plate[0].xyz, m), dot(plate[1].xyz, m), dot(plate[2].xyz, m));
    // to the joint, how high over the lava, how long it has been burning, and -1 for its sides
    w = vec4(own.x, max(0.0, z), clamp((clock - start) * 3.0, 0.0, 1.0) * (own.z > 0.5 ? 1.0 : 0.55), at.w > 1.5 ? -1.0 - more.w : more.w);
  }
  body = stuff[of * 2];
  how = stuff[of * 2 + 1];
  gl_Position = seen(p);
  // hot air bends what is seen through it
  gl_Position.x += shiver * sin(p.y * 0.55 + time * 5.0 + p.x * 0.13) * min(1.0, gl_Position.w * 0.006) * (form < 1.5 ? 1.0 : 0.35);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec4 w;
flat in vec4 body, how;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile, skin;
uniform float time, form, jolt, wet, dayl;
uniform vec4 vent[${VENTS}]; // where somebody opened the ground, and how hot it still is there
${SKY}
${HOT}
${SHINE}
${out(fine)}
// six-sided plates: how far to the next seam
float comb(vec2 q) {
  vec2 r = vec2(1.0, 1.7320508), a = mod(q, r) - r * 0.5, b = mod(q - r * 0.5, r) - r * 0.5;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  g = abs(g);
  return 0.5 - max(dot(g, vec2(0.5, 0.8660254)), g.x);
}
void main() {
  vec3 to = p - eye, d = normalize(to), N = normalize(n), c = body.rgb, own = vec3(0.0);
  float gloss = body.a, metal = how.x, kind = how.z, sun = 1.0, open = 1.0;
  if (kind > 0.5 && kind < 3.5) {
    bool side = kind > 2.5 && w.w < 0.0;
    bool cliff = kind > 1.5 && kind < 2.5 && w.x > 0.01 && w.x < 0.99;
    if (side || cliff) {
      N = normalize(cross(dFdx(p), dFdy(p)));
      if (dot(N, d) > 0.0) N = -N;
    }
    // rough stone: what is drawn on it follows the ground, or the wall
    vec2 q = abs(N.y) > 0.55 ? p.xz : vec2(dot(p.xz, normalize(vec2(-N.z, N.x) + 1e-4)), p.y);
    vec3 a = texture(tile, q * 0.021).rgb, b = texture(tile, q * 0.13 + 0.3).rgb;
    ${fine ? 'vec3 e = texture(tile, q * 0.71).rgb; b = mix(b, e, 0.4);' : ''}
    vec3 bend = vec3(b.r + a.r - 1.0, b.b - 0.5, b.g + a.g - 1.0);
    if (kind > 2.5) {
      N = normalize(N + bend * (side ? 0.5 : 0.22));
      c *= 0.55 + 0.9 * b.g + (side ? 0.0 : 0.25 * w.w);
      float hot = w.z, up = w.y;
      if (side) {
        // the foot of a stone still glows, and cracks run across it
        float ring = abs(fract(p.y * 0.42 + w.w * 3.7 + b.r * 0.5) - 0.5);
        c *= 0.6 + 0.8 * smoothstep(0.02, 0.10, ring);
        own = hotness((exp(-up * 0.62) * (0.62 + 0.5 * b.g) + 0.06 * smoothstep(0.03, 0.0, ring)) * hot * fire);
      } else {
        // fire between the stones. From afar a joint never gets thinner than a dot
        float wide = fwidth(w.x), joint = smoothstep(0.93 - wide * 1.1, 1.0, w.x);
        float beat = 0.62 + 0.38 * sin(time * 1.7 + w.w * 40.0 + p.x * 0.4);
        own = hotness(joint * hot * fire * (0.55 + 0.35 * beat) * mix(1.0, 0.62, smoothstep(0.02, 0.16, wide)));
        gloss *= 0.6 + 0.8 * a.b;
      }
    } else if (kind > 1.5) {
      open = 0.55 + 0.6 * a.b;
      if (cliff) {
        // layers of a hundred eruptions
        float y = p.y * 0.26 + a.r * 1.5, i = floor(y), f = fract(y), h = texture(tile, vec2(i * 0.137, 0.31)).a, g = texture(tile, vec2(i * 0.171, 0.77)).a;
        vec3 layer = h < 0.32 ? vec3(0.07, 0.055, 0.06) : h < 0.55 ? vec3(0.30, 0.10, 0.06) : h < 0.8 ? vec3(0.46, 0.33, 0.22) : vec3(0.62, 0.54, 0.44);
        c = layer * (0.55 + 0.8 * b.g) * (0.72 + 0.28 * smoothstep(0.0, 0.2, f)) * (0.8 + 0.4 * g);
        N = normalize(N + vec3(bend.x, bend.y * 1.5 + 0.35 * smoothstep(0.25, 0.0, f), bend.z) * 0.85);
        sun = w.z;
        own = hotness(jolt * smoothstep(0.30, 0.0, abs(b.r - 0.5) * 6.0) * smoothstep(-20.0, 30.0, p.y) * 0.5);
      } else {
        sun = w.z;
        float steep = 1.0 - N.y;
        c = mix(vec3(0.052, 0.046, 0.052), vec3(0.115, 0.05, 0.036), smoothstep(0.35, 0.7, a.g + steep * 0.5)) * (0.5 + 1.1 * b.b);
        // sulphur round the crater, pale dust in the hollows
        float high = smoothstep(84.0, 100.0, p.y);
        c = mix(c, vec3(0.42, 0.33, 0.05), high * smoothstep(0.5, 0.75, b.g) * 0.5);
        c = mix(c, vec3(0.30, 0.24, 0.19) * (0.7 + 0.6 * b.g), dayl * smoothstep(0.35, 0.65, a.r + 0.1) * 0.75);
        N = normalize(N + bend * vec3(0.95, 0.5, 0.95));
        // cracks run round the mountain before it goes
        float far1 = w.x < 0.5 ? (1.0 - w.y) * 100.0 : w.y * w.y * 330.0, run = abs(far1 - 3.0 - 10.0 * (a.r - 0.5) - 3.0 * (b.r - 0.5));
        own = hotness(jolt * (smoothstep(1.3, 0.0, run) * 1.1 + 0.35 * smoothstep(9.0, 0.0, run) * smoothstep(0.10, 0.0, abs(b.g - 0.5))));
      }
      // under water stone gets darker, and the foam leaves a pale line
      float shore = p.y - 0.6 + 1.3 * (b.r - 0.5);
      c *= mix(1.0, 0.45, wet * smoothstep(0.5, -1.0, shore));
    } else {
      open = 0.5 + 0.7 * a.b;
      c *= 0.45 + 1.2 * b.b;
      c = mix(c, vec3(0.16, 0.06, 0.035), smoothstep(0.5, 0.8, a.g) * 0.7);
      N = normalize(N + bend * vec3(0.9, 0.9, 0.9));
      own = hotness(w.z * (0.6 + 0.6 * b.g));
      open *= 1.0 - w.y;
    }
    // where a finger opened the ground it freezes again in six-sided plates
    if (!cliff) {
      float heat = 0.0, near = 9.0;
      for (int i = 0; i < ${VENTS}; i++) {
        float r = length((p - vent[i].xyz) * vec3(1.0, 0.7, 1.0)) / 5.2;
        near = min(near, vent[i].w > 0.0 ? r : 9.0);
        heat = max(heat, vent[i].w * (1.0 - r * r));
      }
      if (near < 1.0) {
        float m = comb((kind > 2.5 ? p.xy : q) * 0.62), edge = smoothstep(0.10 + fwidth(m), 0.0, m);
        float f = smoothstep(1.0, 0.7, near + 0.3 * (b.r - 0.5));
        c = mix(c, vec3(0.03, 0.028, 0.034), f * 0.8);
        gloss = mix(gloss, 0.8, f);
        own += hotness(max(heat, 0.10) * f * max(edge, smoothstep(0.55, 1.0, heat) * (0.75 + 0.4 * b.g)));
      }
    }
  } else if (kind > 3.5) {
    float t = texture(tile, w.xy * vec2(0.09, 0.9)).g;
    if (kind < 4.5 || (kind > 4.5 && kind < 5.5)) {
      // glass and crystal: light from behind comes through, bent by the facet that one looks into
      bool cut = kind < 4.5;
      if (cut) { N = normalize(cross(dFdx(p), dFdy(p))); if (dot(N, d) > 0.0) N = -N; }
      vec3 r = refract(d, N, 0.66);
      vec3 in1 = texture(tile, (r.xy + p.xy * 0.05 + p.z * 0.03) * (cut ? 0.55 : 0.2)).rgb;
      vec3 back1 = shine(p, -N) * 1.5 + shine(p, r) + sky(r) * 0.5;
      own = c * back1 * (0.25 + 1.5 * in1.b * in1.b) + c * c * w.z * 2.0;
      own += c * back1 * smoothstep(0.62, 0.78, in1.g) * 1.2;
      c *= 0.12;
    } else if (kind < 6.5) c *= (0.4 + 1.2 * t) * (0.45 + 0.55 * smoothstep(0.5, 0.45, abs(fract(w.y * 2.0) - 0.5)));
    else if (kind < 7.5) {
      vec2 k = w.xy * vec2(1.6, 3.6);
      k.x += 0.5 * mod(floor(k.y), 2.0);
      vec2 f = abs(fract(k) - 0.5);
      float mortar = max(smoothstep(0.44, 0.49, f.x), smoothstep(0.38, 0.47, f.y)), h = texture(tile, floor(k) * 0.0137 + 0.004).a;
      c = mix(c * (0.45 + 0.9 * h), vec3(0.05, 0.035, 0.03), mortar) * (0.6 + 0.8 * texture(tile, w.xy * 0.4).g);
      N = normalize(N + vec3(0.0, 0.25, 0.0) * mortar);
      own = hotness(w.z * (0.55 + 0.5 * h) * (1.0 - 0.5 * mortar));
    } else {
      float r = texture(tile, p.xy * 0.35 + vec2(time * 0.05, -time * 0.21)).g;
      own = hotness(w.z * (0.65 + 0.6 * r));
      c = vec3(0.04);
    }
  }
  if (dot(N, d) > 0.0 && kind != 2.0 && kind != 3.0) N = reflect(N, d);
  float up1 = 0.5 + 0.5 * N.y;
  vec3 light = shine(p, N) + (zenith * 0.9 * up1 + horizon * 0.55 * (1.0 - abs(N.y)) + air * 0.4 * (1.0 - up1)) * open;
  light += sunCol * max(0.0, dot(N, sunDir)) * sun;
  vec3 m = reflect(d, N);
  float f = gloss * (0.04 + 0.96 * pow(1.0 - clamp(-dot(N, d), 0.0, 1.0), 5.0));
  vec3 mirror = sky(m) * smoothstep(-0.3, 0.2, m.y) + shine(p, m) * (0.35 + 0.65 * gloss);
  vec3 s1 = normalize(sunDir - d);
  mirror += sunCol * pow(max(0.0, dot(N, s1)), 90.0) * 5.0 * sun * gloss;
  ${fine ? `for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = lamp[i * 2].xyz - p;
    float r = length(l), k = lamp[i * 2].w;
    mirror += lamp[i * 2 + 1].rgb * pow(max(0.0, dot(m, l / r)), 50.0) * 4.0 * gloss * k * k / (k * k + r * r);
  }` : ''}
  vec3 r = mix(c * light * (1.0 - f) + mirror * f, c * (mirror * 1.2 + light * 0.3), metal);
  r += c * how.y + own;
  o = give(far(r, p, eye), 1.0);
}`;
export const matter = (kit, fine) => kit.program(FRAGMENT(fine), VERTEX, ['at', 'more', 'own']);

// Puts points of 12 numbers and their triangles on the card
export function mesh(gl, { data, index }) {
  const all = gl.createVertexArray(),
    kind = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
    size = index.BYTES_PER_ELEMENT;
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
  }
  gl.bindVertexArray(null);
  return {
    triangles: index.length / 3,
    draw(from = 0, many = index.length - from) {
      gl.bindVertexArray(all);
      gl.drawElements(gl.TRIANGLES, many, kind, from * size);
    },
  };
}
