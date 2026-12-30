/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is made of light on the rock: the round spots, and the studio's apps. One draw for all of it.
// A spot is the disc of the sun without the disc of the moon, so one number turns all of them into crescents.
// The same squares are drawn a second time, wide and faint, into a very small picture: the light that lies round them.
import { quads } from './stage/swarm.js';
import { TILE } from './rock.js';

export const SPOT = 0,
  STENCIL = 1,
  HAND = 2,
  GATE = 3,
  PRISM = 4,
  SPLINTER = 5,
  RING = 6,
  BOARD = 7,
  SALT = 8,
  WINDOW = 9,
  COIN = 10,
  FIGURE = 11;
export const CELLS = 8; // signs in a row of the sheet with letters
const MAP = { full: [96, 128], light: [56, 88], still: [56, 88] };
const REACH = 1.5; // metres of rock that a spot lights round itself

const vertex = `#version 300 es
layout(location=0) in vec2 at;
layout(location=1) in vec4 place;  // middle, half the size
layout(location=2) in vec4 what;   // cosine, sine, kind, one number more
layout(location=3) in vec4 dye;    // colour, strength
uniform vec4 rows[4];
uniform vec4 win;
uniform float wide;
out vec2 q;
out vec2 rockAt;
flat out vec4 made;
flat out vec4 ink;
flat out float shape;
flat out float size2;
void main() {
  shape = place.z / place.w;
  size2 = place.z * place.w;
  float room = what.z < .5 ? 1.12 : 1.04;
  q = at * room;
  vec2 c = what.z > 5.5 && what.z < 6.5 ? vec2(1., 0.) : what.xy;
  vec2 p = q * place.zw;
  p = place.xy + vec2(p.x * c.x - p.y * c.y, p.x * c.y + p.y * c.x);
  made = what;
  ink = dye;
  if (wide > 0.) {
    q = at;
    p = place.xy + at * (max(place.z, place.w) * 1.1 + wide);
    gl_Position = vec4((p - win.xy) / win.zw, 0., 1.);
  } else {
    vec4 w = vec4(p, 0., 1.);
    gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
  }
  rockAt = p / ${TILE}.;
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 q;
in vec2 rockAt;
flat in vec4 made;
flat in vec4 ink;
flat in float shape;
flat in float size2;
uniform sampler2D rock, signs, heap;
uniform vec4 moon;    // where it stands before the sun, how large it is, how much sun is left
uniform vec4 grid;    // the salt: how many cells, and its lean
uniform float wide;
uniform float time;
out vec4 o;
float line(float d, float w, float e) { return 1. - smoothstep(w - e, w + e, abs(d)); }
float box(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
vec3 bow(float x) { return clamp(1.3 * cos(6.2832 * (x * .8 + vec3(.98, .68, .42))) * .5 + .55, 0., 1.3); }
float sign1(vec2 p) {
  float k = floor(made.w + .5);
  vec2 c = vec2(mod(k, ${CELLS}.), floor(k / ${CELLS}.));
  p = clamp(p * .5 + .5, .02, .98);
  return texture(signs, (c + vec2(p.x, 1. - p.y)) / vec2(${CELLS}., 4.)).r;
}
float salt(vec2 c) {
  if (c.x < 0. || c.y < 0. || c.x >= grid.x || c.y >= grid.y) return 0.;
  return floor(texelFetch(heap, ivec2(c), 0).r * 255. + .5);
}
void main() {
  float kind = made.z, e = max(fwidth(q.x), fwidth(q.y));
  if (wide > 0.) {
    float d = max(0., 1. - dot(q, q)), k = kind < .5 ? moon.w * sqrt(size2) * .5 : .1;
    o = vec4(ink.rgb * d * d * ink.a * k, 0.);
    return;
  }
  float grain = .74 + .5 * texture(rock, rockAt).g;
  if (kind < .5) {
    float d = length(q);
    float sun = 1. - smoothstep(.98 - e * 1.1, .98 + e * .7, d);
    float bite = smoothstep(moon.z - e, moon.z + e, length(q - moon.xy));
    vec3 c = mix(ink.rgb, vec3(1., .97, .86), .6 * (1. - d * d) * min(1., ink.a * ink.a * 1.3));
    // a dim one is warmer. Without this it turns green under the shade behind the words
    c *= mix(vec3(1., .68, .4), vec3(1.), smoothstep(.15, 1., ink.a));
    // spots of a crowd do not add up: one stands before the other
    if (made.w > 0.) c *= 1. - .75 * smoothstep(.5, .95, d);
    o = vec4(c * sun * bite * ink.a * grain, made.w * sun);
  } else if (kind < 1.5) {
    // a plate with a letter cut out, in front of the lamp
    float b = box(q, vec2(.96), .16), plate = 1. - smoothstep(-e, e, b), hole = sign1(q * 1.22);
    float bolt = length(abs(q) - .8);
    vec3 steel = vec3(.075, .07, .1) + .11 * smoothstep(.1, -.02, b + .1) * (.5 + .5 * q.y) + .1 * line(b + .045, .02, e);
    steel += .22 * (1. - smoothstep(.05, .05 + e, bolt)) * (.6 + 4. * (q.y - sign(q.y) * .8));
    vec3 through = mix(ink.rgb, vec3(1., .97, .84), .45 * ink.a) * (.62 + .55 * ink.a) * (.8 + .3 * grain);
    o = vec4(mix(steel, through, hole) * plate, plate * (.94 - .1 * hole));
  } else if (kind < 2.5) {
    float d = length(q), beat = .5 + .5 * sin(time * 5.);
    float a = .5 * (1. - smoothstep(0., .55, d)) + line(d - .62 - .1 * beat, .05, e) + .3 * line(d - .9, .02, e);
    o = vec4(ink.rgb * a * ink.a * grain, 0.);
  } else if (kind < 3.5) {
    // a gate of light. The sign is in the upper half of it
    float w = shape, b = box(vec2(q.x * w, q.y), vec2(w, 1.) * .97, .08);
    float in1 = 1. - smoothstep(-e, e, b), frame = line(b + .05, .035, e);
    float text = sign1(vec2(q.x * w, q.y - .12) / min(w, .8) * 1.02);
    float scan = .75 + .25 * sin(q.y * 34. - time * 5.);
    vec3 c = ink.rgb * (.13 * scan + .9 * frame + 1.15 * text) * in1 * (.75 + ink.a);
    o = vec4(c * grain, .42 * in1);
  } else if (kind < 4.5) {
    // a prism. A crack runs through it after the first hit
    float t = max(abs(q.x) * .9 + q.y * .5, -q.y) - .5, in1 = 1. - smoothstep(-e, e, t);
    float edge = line(t + .05, .035, e), crack = made.w < .75 ? line(q.x * .5 + q.y * .34 + .09 * sin(q.y * 17.), .035, e) : 0.;
    vec3 c = mix(vec3(.5, .68, .8), bow(q.x * .55 + q.y * .25 + .5), .55) * (.28 + .45 * max(0., q.y + .3)) + edge * vec3(1., .97, .88) + crack * vec3(1.);
    o = vec4(c * in1 * ink.a, .55 * in1);
  } else if (kind < 5.5) {
    float t = max(abs(q.x) * .9 + q.y * .5, -q.y) - .5;
    o = vec4(bow(made.w) * (1. - smoothstep(-e, e, t)) * ink.a * 1.1, 0.);
  } else if (kind < 6.5) {
    // the ring of the lamp, and the curved mirror that runs round it: angle, half its length, a flash
    float d = length(q), a = atan(q.y, q.x) - made.x;
    a = abs(atan(sin(a), cos(a)));
    float r = line(d - .955, .012, e) + .55 * line(d - 1.01, .006, e) + .16 * (1. - smoothstep(.9, .955, d)) * smoothstep(.45, .955, d) * (.55 + made.w * 1.6);
    float tick = line(d - .982, .02, e) * step(.82, fract((atan(q.y, q.x) + 3.1416) / 6.2832 * 48.));
    float on = 1. - smoothstep(made.y - e, made.y + e, a), bow1 = line(d - .925 + .035 * (a / made.y) * (a / made.y), .034, e) * on;
    vec3 glass = mix(vec3(.75, .9, 1.), vec3(1., .95, .8), smoothstep(-1., 1., q.y)) * (.75 + .5 * smoothstep(.95, .9, d));
    float in1 = 1. - smoothstep(.94, .96, d);
    o = vec4(ink.rgb * (r + tick) * ink.a * grain + glass * bow1 * 1.1, max(bow1 * .9, in1 * .38));
  } else if (kind < 7.5) {
    // the lamp's light on the rock, soft at its edge
    float b = box(q, vec2(.98), .3), a = smoothstep(0., -.34, b);
    o = vec4(ink.rgb * a * ink.a * grain * (.75 + .25 * q.y), made.w * a);
  } else if (kind < 8.5) {
    // melted salt. It glows where the air can get at it, and cools below
    vec2 p = vec2(q.x * .5 + .5, .5 - q.y * .5) * grid.xy - .5, i = floor(p), f = p - i;
    float full = 0.; vec3 c = vec3(0.); float up = 0.;
    for (int k = 0; k < 4; k++) {
      vec2 s = vec2(float(k & 1), float(k >> 1)), g = mix(1. - f, f, s);
      float n = salt(i + s), a = g.x * g.y * step(.5, n) * step(n, 250.);
      full += a;
      c += a * (n < 1.5 ? vec3(1., .74, .16) : n < 2.5 ? vec3(1., .36, .1) : n < 3.5 ? vec3(.2, .86, .74) : vec3(.86, .2, .5));
      up += g.x * g.y * (step(.5, salt(i + s - vec2(0., 2.))) + step(.5, salt(i + s - vec2(0., 5.))) + step(.5, salt(i + s - vec2(0., 11.)))) / 3.;
    }
    float in1 = smoothstep(.42, .58, full);
    c /= max(full, .001);
    float hot = 1. - up;
    c = c * (.42 + .72 * hot) + vec3(.55, .42, .2) * hot * hot * .75;
    c *= .9 + .2 * texture(rock, rockAt * 5.).r;
    o = vec4(c * in1, in1);
  } else if (kind < 9.5) {
    // a window in the rock, with an arch
    vec2 p = vec2(q.x, q.y * 1.5 + .2);
    float b = p.y > 0. ? length(p) - .8 : max(abs(p.x) - .8, -p.y - 1.1), in1 = 1. - smoothstep(-e, e, b);
    float bars = max(line(p.x, .07, e), line(p.y, .07, e));
    vec3 c = mix(vec3(.02, .016, .03), ink.rgb * (1.05 - .3 * p.y) * (1. - .7 * bars), ink.a);
    o = vec4(c * in1 + ink.rgb * .25 * ink.a * line(b - .08, .07, e), in1);
  } else if (kind > 10.5) {
    // a figure cut out of the same steel, with holes for the light
    vec2 c = vec2(mod(floor(made.w + .5), ${CELLS}.), floor((made.w + .5) / ${CELLS}.)), p = clamp(q * .5 + .5, .02, .98);
    vec4 s = texture(signs, (c + vec2(p.x, 1. - p.y)) / vec2(${CELLS}., 4.));
    float body = smoothstep(.35, .65, s.g), hole = smoothstep(.35, .65, s.r);
    o = vec4(mix(vec3(.08, .075, .11) + .1 * smoothstep(.95, .5, s.g), ink.rgb * 1.1, hole) * body, body * .95);
  } else {
    float d = length(vec2(q.x / max(.22, abs(made.w)), q.y));
    o = vec4(ink.rgb * (1. - smoothstep(1. - e * 2., 1., d)) * (.55 + .6 * line(d - .75, .1, e)) * ink.a * 1.3, 0.);
  }
}`;

export function wall(kit, level, most) {
  const { gl } = kit;
  const program = kit.program(fragment, vertex, ['at', 'place', 'what', 'dye']);
  const sheet = quads(gl, { most, parts: [4, 4, 4] });
  const [w, h] = MAP[level];
  const map = kit.target(w, h);
  const signs = kit.texture(),
    heap = kit.texture(false, gl.NEAREST);
  let n = 0;
  const blank = (t) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  };
  blank(signs);
  blank(heap);
  let grid = [1, 1, 0, 0];
  return {
    map,
    clear: () => (n = 0),
    // middle, half the size, angle, kind, one number more, colour, strength
    put(x, y, w, h, angle, kind, more, colour, strength) {
      if (n >= most) return;
      const i = n++ * sheet.stride,
        d = sheet.data;
      d[i] = x;
      d[i + 1] = y;
      d[i + 2] = w;
      d[i + 3] = h;
      d[i + 4] = Math.cos(angle);
      d[i + 5] = Math.sin(angle);
      d[i + 6] = kind;
      d[i + 7] = more;
      d[i + 8] = colour[0];
      d[i + 9] = colour[1];
      d[i + 10] = colour[2];
      d[i + 11] = strength;
      return i;
    },
    // the ring needs two numbers in the place of an angle
    tell(i, a, b) {
      if (i === undefined) return;
      sheet.data[i + 4] = a;
      sheet.data[i + 5] = b;
    },
    write(canvas) {
      gl.bindTexture(gl.TEXTURE_2D, signs);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    },
    pour(field, cols, rows) {
      gl.bindTexture(gl.TEXTURE_2D, heap);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (grid[0] !== cols || grid[1] !== rows)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, field);
      else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, field);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      grid = [cols, rows, 0, 0];
    },
    // first the light round them, into its small picture
    glow(win, moon, rock) {
      kit.onto(map);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      kit.use(program, { win, moon, rock, signs, heap, wide: REACH });
      sheet.draw(n);
    },
    draw(rows, win, moon, rock, time) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(program, { rows, win, moon, rock, signs, heap, grid, wide: 0, time });
      sheet.draw(n, true);
    },
  };
}
