/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Porcelain: cobalt under a clear glaze that mirrors the room, thin enough for a lamp to shine through, and dry white clay
// where it broke. One program for every piece, every chip, and for the shards that the words are written on.
import { FRAG, VERT, TURN, DISH, AROUND, NOISE, out } from './glsl.js';

const VERTEX = (fine) => `${VERT}
${TURN}
${fine ? '' : AROUND}
in vec4 at, more; // x, y, z on the plate, how deep in the clay | kind, the way out of an edge, which piece
uniform sampler2D poses;
out vec3 p;
out vec4 rest;
out vec3 edge;
flat out vec4 q;
flat out float glow;
${fine ? '' : 'out vec3 soft1;'}
invariant gl_Position;
void main() {
  int i = int(more.w + 0.5);
  vec4 a = texelFetch(poses, ivec2(0, i), 0), b = texelFetch(poses, ivec2(1, i), 0), c = texelFetch(poses, ivec2(2, i), 0);
  q = a;
  p = turned(a, (at.xyz - c.xyz) * b.w) + b.xyz;
  rest = at;
  edge = more.xyz;
  glow = c.w;
  ${
    // the mean light of the room hardly changes along a piece, so its corners know enough of it
    fine
      ? ''
      : 'soft1 = room(p, turned(a, more.x < 0.5 ? vec3(0, 0, 1) : more.x < 1.5 ? vec3(0, 0, -1) : vec3(more.yz, 0.001)), 7.0);'
  }
  gl_Position = seen(p);
}`;

export const GLAZING = (fine) => `
uniform sampler2D paint, band, tile;
uniform vec3 eye;
uniform float gap; // how far the cracks stand open, 0 to 1
${DISH}
// cobalt: how much of it lies there. The kiln lets it creep a little, and it gathers in spots.
// at: the place, a: what is painted there in the middle, spots: noise
float cobalt(vec2 q, float a, vec2 spots) {
  float r = length(q);
  ${fine ? 'a = mix(a, textureLod(paint, q * 0.005 + 0.5, 3.4).r, 0.3);' : ''}
  if (r > 69.5) {
    vec2 s = vec2(0.5 - atan(q.x, -q.y) * 0.15915494, (r - 70.0) / 30.0);
    vec2 gx = dFdx(q), gy = dFdy(q);
    float lod = log2(max(length(gx), length(gy)) * ${fine ? '17.0' : '8.5'} + 1e-6);
    float b = textureLod(band, s, ${fine ? 'max(0.0, lod)' : 'floor(max(0.0, lod) + 0.5)'}).r;
    ${fine ? 'b = mix(b, textureLod(band, s, 3.6).r, 0.24);' : ''}
    a = max(a, b);
  }
  float n = dot(spots, vec2(0.55, 0.45));
  return a * (0.62 + 0.76 * n) + a * smoothstep(0.62, 0.8, n) * 0.35;
}
${
  fine
    ? 'vec3 through(float ink) { return exp(-ink * vec3(5.6, 3.7, 1.15)); }'
    : // the same to the third digit, without the three powers
      `vec3 through(float ink) {
  vec3 x = ink * vec3(5.6, 3.7, 1.15);
  x = 1.0 / (1.0 + x * (0.2507213 + x * (0.0292732 + x * 0.0038278)));
  x *= x;
  return x * x;
}`
}
`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec4 rest;
in vec3 edge;
flat in vec4 q;
flat in float glow;
${fine ? '' : 'in vec3 soft1;'}
out vec4 o;
${TURN}
${AROUND}
${GLAZING(fine)}
${NOISE}
${out(fine)}
uniform float ember, night, deepCol, top;
${fine ? SHADOW : 'float shaded(vec3 p) { return 1.0; }'}
void main() {
  float r = length(rest.xy), kind = edge.x;
  vec2 way = rest.xy / max(r, 1e-3);
  vec3 to = p - eye, n = vec3(0, 0, 1);
  float far = length(to);
  vec3 d = to / far;
  vec4 back = vec4(-q.xyz, q.w);
  ${fine ? 'vec3 v = turned(back, -d);' : ''}
  vec3 body = vec3(0.86, 0.87, 0.85), wash, seen1;
  float gloss = 1.0, dry = 0.0, skin = 0.0, ink = 0.0, inkBehind = 0.0;
  // every kind of place needs the same few looks at a texture, so they are taken here, once for all of them
  bool broken = kind > 1.5 && kind < 2.5;
  vec2 s0 = broken ? vec2(dot(rest.xy, vec2(-edge.z, edge.y)) * 0.05, rest.w * 0.21) : rest.xy * 0.013;
  vec3 t1 = texture(tile, s0).rgb, t2 = texture(tile, broken ? s0 * 3.7 : rest.xy * 0.11).rgb;
  // what the middle of the plate has there: painting, how near a crack is, how near gold is
  vec3 has = texture(paint, rest.xy * 0.005 + 0.5).rgb;
  vec2 under1 = rest.xy;
  float drawn = kind > 2.5 ? 0.0 : has.r;
  if (kind > 2.5) under1 = way * 99.0;
  ${
    // it lies under the glaze, so it shifts a little against the light on top
    fine
      ? 'else if (kind < 0.5) { under1 -= v.xy * 0.35; drawn = texture(paint, under1 * 0.005 + 0.5).r; }'
      : ''
  }
  float lies = cobalt(under1, drawn, vec2(t1.g, t2.r));
  if (kind < 0.5) {
    vec3 h = dish(r);
    n = normalize(vec3(-way * h.y, 1.0));
    n.xy += (t1.rg - 0.5) * 0.05;
    // in the dark only the country round the rim is left of the painting
    ink = lies * (1.0 - min(1.0, night * 2.0) * step(r, 56.0));
    // the glaze has jumped off here and there along the break
    float chip = smoothstep(0.82, 0.86, has.g + (t2.g - 0.5) * 0.34);
    dry = chip * gap;
  } else if (kind < 1.5) {
    vec3 h = dish(r);
    n = normalize(vec3(way * h.y, -1.0));
    n.xy += (t1.rg - 0.5) * 0.05;
    // the foot that it stands on, bare where it touched the shelf of the kiln, and two rings from the brush
    float f = (r - 52.0) / 3.4;
    if (abs(f) < 1.0) { n = normalize(n + vec3(way * f * 1.6, 0.0)); dry = smoothstep(0.55, 0.4, abs(f)); }
    ink = 0.8 * smoothstep(0.7, 0.2, abs(r - 62.0)) + 0.5 * smoothstep(0.4, 0.1, abs(r - 64.5));
    // against the light the painting on the other side comes through
    inkBehind = 0.9 * lies;
  } else if (kind < 2.5) {
    // a chip can have broken flat as well
    n = dot(edge.yz, edge.yz) > 0.1 ? normalize(vec3(edge.yz, 0.0)) : vec3(0.0, 0.0, rest.w < 0.5 ? 1.0 : -1.0);
    n = normalize(n + vec3((t1.r - 0.5) * 1.1 + (t2.g - 0.5) * 0.5, (t1.g - 0.5) * 0.8, (t1.g - 0.5) * 1.3 + (t2.r - 0.5) * 0.7));
    // glaze on both sides, like the skin of an apple
    skin = smoothstep(0.1, 0.075, rest.w) + smoothstep(0.9, 0.925, rest.w);
    dry = 1.0 - skin * 0.9;
  } else {
    n = normalize(vec3(edge.yz * sqrt(max(0.05, 4.0 * rest.w * (1.0 - rest.w))), 1.0 - rest.w * 2.0));
    ink = lies + 0.3;
  }
  wash = through(ink) * mix(vec3(1.0), vec3(0.62, 0.74, 0.74), skin);
  seen1 = through(inkBehind);
  vec3 clay = vec3(0.92, 0.88, 0.82) * (0.8 ${fine ? '+ 0.2 * texture(tile, rest.xy * 0.19 + rest.w).a' : ''} + 0.2 * t1.g);
  body = mix(body * wash, clay, dry);
  gloss *= 1.0 - dry;
  vec3 N = normalize(turned(q, n));
  float facing = dot(N, -d);
  if (facing < 0.02) N = normalize(N - d * (0.02 - facing));
  vec3 l = lamp - p;
  float ll = length(l), k = 90000.0 / (ll * ll);
  l /= ll;
  float s = ${fine ? 'shaded(p + N * 1.5), thin = shaded(p + l * 9.0)' : '1.0, thin = 1.0'};
  float nl = dot(N, l), nw = dot(N, vec3(0.0, 0.2, 0.98));
  vec3 day = sky(0.35);
  vec3 light = lampCol * k * mix(max(0.0, nl), max(0.0, nl * 0.7 + 0.3), dry * 0.6) * s
    + day * (0.42 * smoothstep(-0.35, 1.0, nw))
    + ${fine ? 'room(p, N, 7.0)' : 'soft1'} * 1.1 + bounce * (0.55 - 0.45 * N.y);
  // what comes through from behind: warm, and the painting stands dark in it
  vec3 behind = lampCol * k * max(0.0, -nl) * thin * 0.75 + day * 0.4 * smoothstep(0.0, 1.0, -nw);
  vec3 c = body * light + behind * vec3(1.0, 0.8, 0.6) * mix(wash * seen1, vec3(1.0), dry) * (broken ? 0.9 : 0.62);
  // at night the window shines through all of it
  c += night * vec3(0.13, 0.2, 0.46) * 0.34 * smoothstep(0.2, 1.0, -nw) * mix(wash, vec3(1.0), dry);
  // in the crack the light comes up from the gold
  c += body * vec3(1.0, 0.66, 0.3) * deepCol * (0.55 - 0.45 * N.y) * smoothstep(top + 2.0, top - 4.0, p.y);
  // the glaze
  float f = gloss * (0.045 + 0.955 * pow5(1.0 - clamp(dot(N, -d), 0.0, 1.0)));
  vec3 m = reflect(d, N);
  c = c * (1.0 - f) + (mirror(p, m, ${fine ? '0.6' : '1.0'}) + lampSeen(p, m, 0.012) * mix(0.35, 1.0, s)) * f;
  float shine = max(0.0, dot(normalize(l - d), N));
  shine *= shine * shine;
  shine *= shine;
  c += dry * lampCol * k * s * 0.05 * shine * shine;
  // gold shines into the clay beside it
  if (ember > 0.0 && kind < 0.5) c += ember * vec3(1.0, 0.42, 0.1) * body * has.b * 0.12;
  o = give(c, 1.0);
}`;
// where the lamp is hidden behind another piece. The lamp is large, so the edge of a shadow is soft
export const SHADOW = `
uniform sampler2D dark;
uniform vec4 lampRows[4];
float shaded(vec3 p) {
  vec4 a = vec4(p, 1.0);
  vec4 b = vec4(dot(lampRows[0], a), dot(lampRows[1], a), dot(lampRows[2], a), dot(lampRows[3], a));
  if (b.w <= 0.0) return 1.0;
  vec3 c = b.xyz / b.w * 0.5 + 0.5;
  if (c.x <= 0.0 || c.y <= 0.0 || c.x >= 1.0 || c.y >= 1.0 || c.z >= 1.0) return 1.0;
  float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283, sum = 0.0;
  for (int i = 0; i < 7; i++) {
    float a1 = turn + float(i) * 2.4, far = sqrt((float(i) + 0.5) / 7.0) * 0.006;
    sum += step(c.z - 0.00035, texture(dark, c.xy + vec2(cos(a1), sin(a1)) * far).r);
  }
  return sum / 7.0;
}
`;
const ONLY = `${FRAG}
out vec4 o;
void main() { o = vec4(1.0); }`;

export function porcelain(kit, { fine, clay, most }) {
  const { gl } = kit;
  const look = kit.program(FRAGMENT(fine), VERTEX(fine), ['at', 'more']),
    only = kit.program(ONLY, VERTEX(fine), ['at', 'more']);
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, clay.data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, clay.index, gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.bindVertexArray(null);
  const poses = kit.texture(false, gl.NEAREST),
    data = new Float32Array(most * 12);
  gl.bindTexture(gl.TEXTURE_2D, poses);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, most, 0, gl.RGBA, gl.FLOAT, data);
  const paint = (program, v) => {
    kit.use(program, v);
    gl.bindVertexArray(all);
    gl.drawElements(gl.TRIANGLES, clay.index.length, gl.UNSIGNED_SHORT, 0);
  };
  return {
    // turning (4), place and size (4), the middle at rest and one number free (4), for each piece
    data,
    poses,
    send() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, poses);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, most, gl.RGBA, gl.FLOAT, data);
    },
    // Many pieces lie behind each other. First only how far away the nearest one is, so that nothing is glazed in vain
    first(v) {
      gl.colorMask(false, false, false, false);
      paint(only, { ...v, poses });
      gl.colorMask(true, true, true, true);
    },
    draw: (v) => paint(look, { ...v, poses }),
    shadow: (v) => paint(only, { ...v, poses }),
  };
}
