/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the lock is a flat piece with a place in space: a sheet from the forge, or a plate that is worked out on the
// card. Each knows how its surface leans at every dot, so one lamp, one dark room and one beam shaped like a keyhole light
// them all alike, however they are turned. They are drawn back to front in one go for each book of sheets.
//
// 0, 0, 0 is the middle of the window. x goes right, y down, z towards the eye, all in px of the page.
const SIZE = 24, // numbers for a piece
  MOST = 700, // pieces in one go
  PLACES = ['at', 'mid', 'side', 'down', 'part', 'tint', 'more'];
export const SHEET = 0,
  PLATE = 1,
  GLOW = 2,
  SHADE = 3,
  FOG = 4;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 mid, side, down, part, tint, more;
uniform vec4 view; // the window's width and height, the eye's distance, and how far the lamp has swung
out vec2 uv, q;
out vec3 p;
out vec4 ink;
flat out vec4 how, bend;
flat out vec3 along, across, out_;
flat out vec2 big;
flat out int kind;
void main() {
  kind = int(mid.w + 0.5);
  bool sheet = kind == ${SHEET} || kind == ${SHADE};
  // a sheet may get narrower towards its foot, where nothing is painted on it
  vec2 c = at * vec2(sheet ? 1.0 - side.w * (at.y * 0.5 + 0.5) : 1.0, 1.0);
  p = mid.xyz + c.x * side.xyz + c.y * down.xyz;
  big = vec2(length(side.xyz), length(down.xyz));
  along = side.xyz / max(big.x, 1e-4);
  across = down.xyz / max(big.y, 1e-4);
  out_ = cross(along, across);
  uv = sheet ? part.xy + (c * 0.5 + 0.5) * part.zw : part.xy + c * big * part.z;
  q = c * big;
  ink = tint;
  how = more;
  bend = vec4(side.w, down.w, part.w, (mid.w - floor(mid.w + 0.5)) * 400.0);
  float w = (view.z - p.z) / view.z;
  gl_Position = vec4(p.xy / view.xy * vec2(2.0, -2.0), 0.0, w);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray inks, lifts, grain;
uniform sampler2D room;
uniform vec4 view;
uniform vec4 beam;    // where the bright keyhole is seen in the window, how big it is, and how strong
uniform vec4 mood;    // how light the room is, how strong the lamp outside the beam, the cold side light, and the far haze
uniform vec4 wave;    // a blow to the metal: where, how far its ring has run, how strong it still is
uniform vec4 far_;    // the colour of what is far away, and how far off the thing is that the picture is about
uniform vec4 port;    // a window with round corners that nothing gets out of: its middle, and half its width and height
uniform vec4 gate;    // its turn, as the first column of a turn and a size, how round it is, and 1 while it is in use
uniform vec3 sun, sky, low; // the colour of the lamp, of the air, and of what comes up from below
in vec2 uv, q;
in vec3 p;
in vec4 ink;
flat in vec4 how, bend;
flat in vec3 along, across, out_;
flat in vec2 big;
flat in int kind;
out vec4 o;
const float PI2 = 6.2831853;
float speck(vec2 a) { return fract(sin(dot(a, vec2(12.9898, 78.233))) * 43758.5453); }
// the same for every dot of the window, and cheaper
float dust(vec2 a) { return fract(52.9829189 * fract(dot(a, vec2(0.06711056, 0.00583715)))); }
// a round eye over a skirt that gets wider: below 0 inside
float keyhole(vec2 a) {
  float eye = length(a - vec2(0.0, -0.34)) - 0.46;
  vec2 b = vec2(abs(a.x), a.y);
  float skirt = max(dot(b - vec2(0.2, 0.0), normalize(vec2(1.0, -0.2))), abs(a.y - 0.4) - 0.56);
  float k = clamp(0.5 + 0.5 * (skirt - eye) / 0.14, 0.0, 1.0);
  return mix(skirt, eye, k) - 0.14 * k * (1.0 - k);
}
float box(vec2 a, vec2 b, float r) {
  vec2 d = abs(a) - b + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}
float fifth(float a) { float b = a * a; return b * b * a; }
void paint() {
  if (kind == ${GLOW}) {
    // light by itself: round, or drawn out to a thread
    vec2 a = q / big;
    float s = max(0.0, 1.0 - dot(a, a));
    if (how.x > 1.5) {
      // a shaft of light, wider the farther it goes
      float w = 0.5 + 0.5 * a.x;
      s = smoothstep(1.0, 0.0, abs(a.y) / (0.04 + 0.96 * w)) * (1.0 - w) * smoothstep(0.0, 0.08, w);
    } else s = how.x > 0.5 ? fifth(max(0.0, 1.0 - abs(a.y))) * smoothstep(1.0, 0.55, abs(a.x)) : s * s * s;
    o = vec4(ink.rgb * ink.a * s, how.y * s);
    return;
  }
  if (kind == ${FOG}) {
    float d = box(q, big, bend.z);
    float s = 1.0 - smoothstep(-how.y, 0.0, d);
    o = vec4(ink.rgb, 1.0) * ink.a * s;
    return;
  }
  vec4 base = vec4(ink.rgb, 1.0);
  vec2 lean = vec2(0.0), cut = vec2(0.0);
  float gloss = how.w, metal = 1.0, open = 1.0, glass = 0.0, solid;
  // from 2 on it is glass over cut metal, from 4 on white enamel
  if (gloss > 3.5) { gloss -= 4.0; metal = 0.0; }
  else if (gloss > 1.5) { gloss -= 2.0; glass = 1.0; }
  if (kind == ${PLATE}) {
    float d = box(q, big, bend.z), w = max(fwidth(d), 1e-3);
    solid = clamp(0.5 - d / w, 0.0, 1.0);
    // what another plate covers isn't painted
    if (solid < 0.004 || (bend.w > 0.5 && d < -bend.w)) discard;
    vec2 e = big - abs(q);
    vec2 t = clamp(1.0 - e / max(bend.xy, 1e-3), 0.0, 1.0);
    if (bend.x == bend.y && bend.x < min(big.x, big.y) * 0.98) {
      vec2 c = abs(q) - big + bend.z;
      vec2 g = c.x > 0.0 && c.y > 0.0 ? normalize(c) : c.x > c.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      t = g * clamp(1.0 + d / bend.x, 0.0, 1.0);
    }
    lean = sign(q) * t * (gloss < 0.0 ? -0.94 : 0.94); // below 0 it is a groove
    gloss = abs(gloss);
    int layer = int(how.x + 0.5);
    if (layer == 8) {
      // rays that sway on their way out, as an engine cuts them. At every ring there are twice as many, so they are as close
      // together near the middle as they are far from it
      vec2 g = uv * 256.0, out2;
      float r = max(1.0, length(g)), a = atan(g.y, g.x), px = length(fwidth(g));
      out2 = g / r;
      float band = floor(log2(max(r, 1.0) / 40.0)), from = 40.0 * exp2(band), many = 48.0 * exp2(max(band, 0.0));
      float ph = a * many + 2.2 * sin((r / from - 1.0) * PI2), dense = 1.0 - smoothstep(0.9, 2.6, px * many / r);
      float rim = min(r - from, 2.0 * from - r) / 5.0;
      float flat2 = smoothstep(0.6, 1.4, rim);
      cut = vec2(-out2.y, out2.x) * cos(ph) * how.y * 0.75 * dense * flat2;
      cut += out2 * (r - from < from ? 1.0 : -1.0) * (1.0 - flat2) * smoothstep(0.0, 0.5, rim) * how.y * 0.8;
      base.rgb *= 1.0 - 0.13 * how.y * (0.5 - 0.5 * sin(ph)) * dense;
      // the light lies on them like a bow tie, and turns as you go
      float t2 = abs(dot(out2, vec2(cos(view.w * 9.0 + 0.95), -sin(view.w * 9.0 + 0.95))));
      base.rgb *= 0.74 + 0.62 * t2 * fifth(t2) + 0.14 * t2;
    } else if (layer == 9) {
      // brushed from the middle outwards, as the face of a watch: light lies on it like a bow tie
      float a = atan(q.y, q.x);
      float s = speck(vec2(floor(a * 90.0), 1.0)) * 0.5 + speck(vec2(floor(a * 37.0), 4.0)) * 0.5;
      float tie = fifth(abs(cos(a + 0.7 + (p.x - p.y) * 0.0012)));
      base.rgb *= 0.5 + 1.25 * tie + 0.22 * (s - 0.5);
    } else if (layer > 0) {
      vec4 g = texture(grain, vec3(uv, float(layer - 1)));
      float calm = 1.0 - max(t.x, t.y);
      cut = (g.xy * 2.0 - 1.00392) * how.y * calm;
      base.rgb *= mix(1.0, g.z * 2.0, min(1.0, how.y * 1.2) * calm);
    }
  } else {
    vec4 t = how.y > 0.0 ? textureLod(inks, vec3(uv, how.x), how.y) : texture(inks, vec3(uv, how.x));
    if (kind == ${SHADE}) {
      float s = t.a * ink.a;
      o = vec4(ink.rgb * s, s);
      return;
    }
    solid = t.a;
    if (solid < 0.004) discard;
    base.rgb = t.rgb / t.a * ink.rgb;
    vec4 l = how.y > 0.0 ? textureLod(lifts, vec3(uv, how.x), how.y) : texture(lifts, vec3(uv, how.x));
    lean = l.xy * 2.0 - 1.00392;
    metal = smoothstep(0.42, 0.58, l.z);
    gloss = l.z > 0.5 ? l.z * 2.0 - 1.0 : l.z * 2.0;
    open = l.a;
  }
  solid *= ink.a;
  vec2 seen = p.xy * view.z / max(1.0, view.z - p.z);
  if (wave.w > 0.0) {
    vec2 a = seen - wave.xy;
    float d = length(a), ring = d - wave.z;
    vec2 push = a / max(d, 1.0) * sin(ring * 0.06) * exp(-ring * ring * 0.00022) * wave.w;
    lean += push * (1.0 - 0.6 * glass);
    cut += push * glass;
  }
  // the glass is smooth, and what is cut lies under it
  if (glass < 0.5) lean += cut;
  lean *= 0.98 / max(0.98, length(lean));
  vec3 v = normalize(vec3(0.0, 0.0, view.z) - p);
  // a sheet may be put down mirrored
  vec3 n = lean.x * along + lean.y * across + sqrt(1.0 - dot(lean, lean)) * out_ * sign(dot(out_, v));
  vec3 r = reflect(-v, n);
  vec2 at = r.xy / (2.0 * sqrt(max(0.02, 2.0 + 2.0 * r.z))) + 0.5 + vec2(view.w, view.w * -0.4);
  vec3 e = textureLod(room, at, (1.0 - gloss) * 5.0).rgb;
  // the lamp stands up on the left, in front
  vec3 l = vec3(-0.46, -0.6, 0.655);
  float deep = p.z - far_.w;
  vec2 k = (seen + deep * vec2(0.34, 0.42) - beam.xy) / beam.z;
  // white enamel keeps an even light, for the words on it
  float lit = 0.3;
  if (how.w <= 3.5) {
    float hole = keyhole(k);
    lit = (1.0 - smoothstep(-0.05, 0.06, hole)) + 0.2 * exp(-max(hole, 0.0) * 3.4);
  }
  float lamp = mood.y + beam.w * lit;
  float face = max(0.0, dot(n, l));
  vec3 b = base.rgb;
  if (glass > 0.5) {
    cut *= 0.9 / max(0.9, length(cut));
    vec3 u = normalize(cut.x * along + cut.y * across + sqrt(1.0 - dot(cut, cut)) * out_ * sign(dot(out_, v)) + n * 0.4);
    vec3 h2 = normalize(l + v);
    float hit = max(0.0, dot(u, h2)), wide_ = hit * hit, flash = fifth(wide_);
    // thicker towards the edge, so deeper in colour
    // darker and deeper in the corners
    vec2 corner = seen / view.xy * 2.0;
    float shy = 1.0 - 0.34 * smoothstep(0.35, 1.7, dot(corner, corner));
    b = mix(b * b, b, 0.55 + 0.45 * shy) * shy;
    vec3 c = b * (sky * mood.x * 0.3 + sun * lamp * (0.3 + 0.75 * wide_));
    c *= mix(vec3(1.0), b, 0.5 * (1.0 - wide_));
    c += mix(b, sqrt(b), 0.45) * sun * flash * lamp * gloss * 0.8;
    c += b * low * (0.5 - 0.5 * n.y) * mood.x * 0.5;
    float rim2 = 1.0 - max(0.0, dot(n, v));
    rim2 *= rim2 * rim2;
    vec3 e2 = textureLod(room, at, 0.6).rgb;
    c += (sun * e2.r * lamp * 0.34 + sky * e2.g * 0.16 * mood.x + sky * e2.b * 0.3 * mood.z) * (0.5 + rim2);
    c = mix(c, b * 1.3, clamp(how.z, 0.0, 1.0));
    c = mix(c, far_.rgb, clamp(-deep * mood.w, 0.0, 0.9));
    c = c * (1.0 + c * 0.16) / (1.0 + c * 0.52);
    o = vec4(max(c + (dust(gl_FragCoord.xy) - 0.5) / 160.0, 0.0), 1.0) * solid;
    return;
  }
  vec3 c = vec3(0.0);
  if (metal > 0.0) {
    // metal shows the room, and only the room
    vec3 shown = sun * e.r * lamp * 1.7 + (sun * 0.45 * face * face) * lamp + sky * e.g * mood.x + sky * vec3(0.8, 0.95, 1.2) * e.b * mood.z;
    // the windows of the workshop lie across all metal, and wander
    float pane = 0.5 + 0.5 * sin(dot(seen, vec2(0.0088, 0.0046)) + view.w * 30.0);
    shown *= 0.8 + 0.55 * pane * pane;
    c = b * shown + mix(vec3(0.0), sun, min(1.0, e.r * lamp)) * e.r * e.r * 0.2 * gloss;
    c = (c + b * low * 0.42 * mood.x) * metal;
  }
  if (metal < 1.0) {
    // glaze, wood and wool take the light, and the glaze shines
    float edge = 1.0 - max(0.0, dot(n, v));
    edge *= edge * edge;
    vec3 w = b * (sun * (face * 1.15 + 0.1) * lamp + (sky * (0.42 - 0.3 * n.y) + low) * mood.x * 0.62);
    w += (sun * e.r * lamp + sky * (e.g * 0.35 + e.b) * mood.x) * gloss * (0.16 + 0.8 * edge);
    c += w * (1.0 - metal);
  }
  c *= mix(vec3(0.22, 0.1, 0.26), vec3(1.0), open);
  // light of its own
  c = mix(c, b * 1.3, clamp(how.z, 0.0, 1.0));
  c = mix(c, far_.rgb, clamp(-deep * mood.w, 0.0, 0.9) * (1.0 - clamp(how.z - 1.0, 0.0, 1.0)));
  c = c * (1.0 + c * 0.16) / (1.0 + c * 0.52);
  c += (dust(gl_FragCoord.xy) - 0.5) / 200.0;
  o = vec4(max(c, 0.0), 1.0) * solid;
}
void main() {
  paint();
  if (gate.w < 0.5) return;
  vec2 a = p.xy * view.z / (view.z - p.z) - port.xy;
  float d = box(vec2(dot(a, gate.xy), dot(a, vec2(-gate.y, gate.x))), port.zw, gate.z);
  o *= clamp(0.5 - d / max(fwidth(d), 1e-3), 0.0, 1.0);
}`;

// The dark room that all metal reflects: red is the lamp and its window, green the pale ceiling, blue a cold slit behind.
function paintRoom(gl) {
  const S = 128,
    c = Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, S, S);
  c.globalCompositeOperation = 'lighter';
  const soft = (x, y, w, h, a, ink, blur) => {
    c.save();
    c.shadowColor = ink;
    c.shadowBlur = blur;
    c.translate(x * S + 999, y * S);
    c.rotate(a);
    c.shadowOffsetX = -999;
    c.fillStyle = '#000';
    c.beginPath();
    c.rect((-w * S) / 2, (-h * S) / 2, w * S, h * S);
    c.fill();
    c.restore();
  };
  const sky = c.createLinearGradient(0, 0, 0, S);
  sky.addColorStop(0, 'rgb(0 150 0)');
  sky.addColorStop(0.3, 'rgb(0 92 0)');
  sky.addColorStop(0.5, 'rgb(0 40 0)');
  sky.addColorStop(0.53, 'rgb(0 12 0)');
  sky.addColorStop(0.8, 'rgb(0 30 0)');
  sky.addColorStop(1, 'rgb(0 64 0)');
  c.fillStyle = sky;
  c.fillRect(0, 0, S, S);
  soft(0.36, 0.35, 0.2, 0.17, -0.5, 'rgb(255 0 0)', 7);
  soft(0.42, 0.42, 0.3, 0.3, -0.5, 'rgb(74 0 0)', 26);
  soft(0.66, 0.24, 0.34, 0.035, 0.42, 'rgb(150 0 0)', 5);
  soft(0.2, 0.62, 0.03, 0.26, 0.16, 'rgb(120 0 0)', 5);
  soft(0.56, 0.72, 0.36, 0.05, -0.1, 'rgb(84 0 0)', 9);
  soft(0.8, 0.6, 0.05, 0.42, 0.24, 'rgb(0 0 255)', 7);
  soft(0.62, 0.88, 0.4, 0.05, -0.2, 'rgb(0 0 120)', 8);
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

const OPEN = [0, 0, 0, 0];
const FLAT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; // where x, y and z point, and the place
export const mat = {
  flat: () => FLAT.slice(),
  move: (x, y, z) =>
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0].map((v, i) => (i % 4 === 3 ? [x, y, z][i >> 2] : v)),
  size: (k) => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0],
  // round a rod that lies across the window: what is below comes up and to the front
  roll(a) {
    const s = Math.sin(a),
      c = Math.cos(a);
    return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
  },
  // round a post, like a door
  swing(a) {
    const s = Math.sin(a),
      c = Math.cos(a);
    return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
  },
  turn(a) {
    const s = Math.sin(a),
      c = Math.cos(a);
    return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
  },
  // the last is done first
  mul: (...all) =>
    all.reduce((a, b) => {
      const o = new Array(12);
      for (let r = 0; r < 12; r += 4)
        for (let k = 0; k < 4; k++)
          o[r + k] = a[r] * b[k] + a[r + 1] * b[4 + k] + a[r + 2] * b[8 + k] + (k === 3 ? a[r + 3] : 0);
      return o;
    }),
};
export const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.6);

export const NIGHT = { sun: [1, 0.86, 0.62], sky: [0.5, 0.6, 0.92], low: [0.2, 0.09, 0.3] };
// what a plate can be made of: `gloss` for glass over cut metal, and for white enamel
export const GLASS = (shine) => 2 + shine,
  CHINA = (shine) => 4 + shine;
export function metal(kit) {
  const { gl } = kit,
    program = kit.program(FRAGMENT, VERTEX, PLACES),
    room = paintRoom(gl),
    data = new Float32Array(SIZE * MOST),
    heap = gl.createBuffer(),
    own = gl.createVertexArray(),
    corners = gl.createBuffer();
  gl.bindVertexArray(own);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, heap);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < PLACES.length; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  let n = 0,
    m = FLAT,
    book = null,
    grain = null,
    into = null,
    bounds = null;
  const light = {
    view: [1, 1, 1000, 0],
    beam: [0, 0, 100, 1],
    mood: [1, 0.3, 0.5, 0.0004],
    wave: [0, 0, 0, 0],
    far_: [0.05, 0.05, 0.09, 0],
    port: OPEN,
    gate: OPEN,
    ...NIGHT,
  };
  function limit(r) {
    bounds = r;
    if (!r) return gl.disable(gl.SCISSOR_TEST);
    const { width, height } = into?.t ? { width: into.w, height: into.h } : gl.canvas,
      [W, H] = light.view,
      x = (v) => Math.round(Math.min(1, Math.max(0, v / W + 0.5)) * width),
      y = (v) => Math.round(Math.min(1, Math.max(0, 0.5 - v / H)) * height);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x(r[0]), y(r[3]), Math.max(0, x(r[2]) - x(r[0])), Math.max(0, y(r[1]) - y(r[3])));
  }
  function flush() {
    if (!n) return;
    // a sheet may have been made since the last time
    if (!book?.lazy) book?.dry?.();
    kit.onto(into);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    kit.use(program, { inks: book?.inks, lifts: book?.lifts, grain, room, ...light });
    gl.bindVertexArray(own);
    gl.bindBuffer(gl.ARRAY_BUFFER, heap);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * SIZE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    n = 0;
  }
  // half axes x and y of a piece that is turned in its own plane by `turn`
  function put(kind, x, y, z, hw, hh, turn, bx, by, part, r, g, b, a, more) {
    if (n === MOST) flush();
    const s = turn ? Math.sin(turn) : 0,
      c = turn ? Math.cos(turn) : 1,
      i = n++ * SIZE,
      ux = c * hw,
      uy = s * hw,
      vx = -s * hh,
      vy = c * hh;
    for (let k = 0, j = 0; k < 3; k++, j += 4) {
      data[i + k] = m[j] * x + m[j + 1] * y + m[j + 2] * z + m[j + 3];
      data[i + 4 + k] = m[j] * ux + m[j + 1] * uy;
      data[i + 8 + k] = m[j] * vx + m[j + 1] * vy;
    }
    data[i + 3] = kind;
    data[i + 7] = bx;
    data[i + 11] = by;
    data.set(part, i + 12);
    data[i + 16] = r;
    data[i + 17] = g;
    data[i + 18] = b;
    data[i + 19] = a;
    data.set(more, i + 20);
  }
  const WHITE = [1, 1, 1],
    NONE = {};
  const it = {
    light,
    get m() {
      return m;
    },
    set m(v) {
      m = v;
    },
    set grain(v) {
      grain = v;
    },
    // how much one unit of the place in use measures in px of the window's plane
    get unit() {
      return Math.hypot(m[0], m[4], m[8]);
    },
    // where a point of the place in use is seen in the window, and how big one px is there
    seen(x, y, z = 0) {
      const p = [0, 4, 8].map((j) => m[j] * x + m[j + 1] * y + m[j + 2] * z + m[j + 3]),
        k = light.view[2] / Math.max(1, light.view[2] - p[2]);
      return [p[0] * k, p[1] * k, k, p[2]];
    },
    // only what lies in a window of this size round the middle of the place in use, as long as that isn't tipped
    cut(w, h, round, draw) {
      flush();
      const [x, y, k] = it.seen(0, 0),
        size = (it.unit * k) / 2,
        all = bounds,
        c = (m[0] * k) / (size * 2) ** 2,
        s = (m[4] * k) / (size * 2) ** 2,
        // half of what it takes in the window while it is turned
        X = (w * Math.abs(m[0]) + h * Math.abs(m[4])) * (k / 2),
        Y = (w * Math.abs(m[4]) + h * Math.abs(m[0])) * (k / 2);
      const r = [x - X, y - Y, x + X, y + Y];
      Object.assign(light, { port: [x, y, w / 2, h / 2], gate: [c, s, round, 1] });
      limit(all ? r.map((v, i) => (i < 2 ? Math.max(v, all[i]) : Math.min(v, all[i]))) : r);
      draw();
      flush();
      limit(all);
      light.gate = OPEN;
    },
    get bounds() {
      return bounds;
    },
    // from here on only this part of the window: left, top, right, bottom, from its middle
    only(r) {
      flush();
      limit(r);
    },
    // draw onto this, or onto the page
    set into(v) {
      into = v;
    },
    within(next, draw) {
      const before = m;
      m = mat.mul(m, next);
      draw();
      m = before;
    },
    sheet(s, x, y, o = NONE) {
      if (!s?.book) return;
      if (!s.part) {
        if (s.book.lazy) return void s.book.want(s);
        s.book.need(s);
      }
      if (s.book !== book) {
        flush();
        book = s.book;
      }
      // without its smaller copies only the sheet itself can be shown
      const crisp = s.book.lazy ? 0.001 : 0;
      const {
        z = 0,
        size = 1,
        wide = 1,
        high = 1,
        turn = 0,
        alpha = 1,
        tint = WHITE,
        soft = 0,
        glow = 0,
        cut,
        shade,
        slim = 0,
        hide = 0,
      } = o;
      let hw = (s.w / 2) * size * wide,
        part = s.part;
      if (cut) {
        // only a slice of it, from `cut[0]` to `cut[1]` of its width
        const mid = (cut[0] + cut[1]) / 2 - 0.5,
          c = Math.cos(turn),
          sn = Math.sin(turn);
        x += mid * 2 * hw * c;
        y += mid * 2 * hw * sn;
        part = [part[0] + part[2] * cut[0], part[1], part[2] * (cut[1] - cut[0]), part[3]];
        hw *= cut[1] - cut[0];
      }
      let hh = (s.h / 2) * size * high,
        thin = slim;
      if (hide) {
        // nothing of its foot, where something else lies on it
        x += Math.sin(turn) * hh * hide;
        y -= Math.cos(turn) * hh * hide;
        hh *= 1 - hide;
        thin *= 1 - hide;
        part = [part[0], part[1], part[2], part[3] * (1 - hide)];
      }
      if (shade) {
        const d = shade.far ?? 6;
        put(
          SHADE,
          x + d * 0.62,
          y + d * 0.84,
          z,
          hw * (shade.size ?? 1),
          hh * (shade.size ?? 1),
          turn,
          0,
          0,
          part,
          0.028,
          0.008,
          0.05,
          (shade.alpha ?? 0.62) * alpha,
          [s.page, crisp || (shade.soft ?? 1.6), 0, 0],
        );
      }
      put(SHEET, x, y, z, hw, hh, turn, thin, 0, part, tint[0], tint[1], tint[2], alpha, [
        s.page,
        crisp || soft,
        glow,
        0,
      ]);
    },
    // a plate with a bevel: `bevel` may be [across, down], and as wide as half the plate it becomes a rod
    plate(x, y, w, h, o = NONE) {
      const {
        z = 0,
        turn = 0,
        round = 0,
        bevel = 2,
        grain: g = 0,
        deep = 1,
        fine = 1,
        ink = WHITE,
        alpha = 1,
        gloss = 0.5,
        glow = 0,
        slide = [0, 0],
        shade,
        hollow = 0,
      } = o;
      const [bx, by] = Array.isArray(bevel) ? bevel : [bevel, bevel],
        k = it.unit;
      if (shade)
        it.fog(x + shade * 0.62, y + shade * 0.84, w + shade * 1.6, h + shade * 1.6, {
          z,
          round: round + shade * 0.8,
          soft: shade * 1.8,
          alpha: o.dark ?? 0.62,
          turn,
        });
      // how wide its rim is, if only that is seen: it travels behind the point
      put(
        PLATE + Math.min(0.4, (hollow * k) / 400),
        x,
        y,
        z,
        w / 2,
        h / 2,
        turn,
        bx * k,
        by * k,
        [slide[0], slide[1], fine / 256 / k, round * k],
        ink[0],
        ink[1],
        ink[2],
        alpha,
        [g, deep, glow, gloss],
      );
    },
    // the shadow of a plate, or any dark place with a soft edge
    fog(x, y, w, h, o = NONE) {
      const { z = 0, round = 0, soft = 10, alpha = 0.6, ink = [0.028, 0.008, 0.05], turn = 0 } = o,
        k = it.unit;
      put(FOG, x, y, z, w / 2, h / 2, turn, 0, 0, [0, 0, 0, round * k], ink[0], ink[1], ink[2], alpha, [
        0,
        soft * k,
        0,
        0,
      ]);
    },
    glow(x, y, w, h, o = NONE) {
      const { z = 0, turn = 0, ink = [1, 0.8, 0.5], alpha = 1, thread = 0, cover = 0 } = o;
      put(GLOW, x, y, z, w / 2, h / 2, turn, 0, 0, [0, 0, 0, 0], ink[0], ink[1], ink[2], alpha, [
        thread,
        cover,
        0,
        0,
      ]);
    },
    flush,
    // `first` is a book that is there for good: the last one may have been dropped since
    begin(W, H, D, first) {
      book = first;
      light.view = [W, H, D, light.view[3]];
      n = 0;
      m = FLAT;
      kit.onto(into);
      limit(null);
    },
  };
  return it;
}
