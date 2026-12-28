/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Around 2000. Everything is smooth and everything shines. Light is worked out at the corners and blended in between; the light on the floor was painted there
// beforehand, in patches of a hand's width; a mirror is the whole room drawn a second time, upside down; and the sun is in the lens.
import { STUFF } from '../figure.js';
import { DICE, FACE, TELLY } from '../glsl.js';
import { MADE } from '../room.js';
import { QUAD } from '../stage.js';
import { INPUTS, VERTEX, World } from '../world.js';

const BALL_SHADE = 0.24;
const DOTS = 330000; // in one picture: the window is stretched to fit
const people = (k) => MADE.people + STUFF[k];

const LIT = VERTEX.replace(
  '//more',
  `out vec3 vTone; uniform int who; uniform vec4 lamps;
vec3 glowFrom(vec3 at, vec3 c, vec3 w, vec3 n, float r){ vec3 d = at - w; float l = length(d); return c * max(dot(n, d / l) * .7 + .3, 0.) * pow(max(1. - l / r, 0.), 2.) * 2.2; }`,
).replace(
  '/*light*/',
  `vec3 n = normalize(vNormal), a = vAt; float s = max(dot(n, normalize(vec3(.40, .70, -.74))), 0.), k = .5 + .5 * n.y; vTone = mix(vec3(.24, .26, .42), vec3(.62, .74, .98), k) + vec3(1., .82, .52) * s * .9;
  vTone += glowFrom(vec3(-lamps.x, .9, lamps.y), vec3(1., .42, .10), a, n, 3.4) + glowFrom(vec3(lamps.x, .9, lamps.z), vec3(.08, .85, .75), a, n, 3.4); vTone += max(dot(n, vec3(0., .5, .86)), 0.) * vec3(.34, .36, .42);`,
);

const SHINE = `#version 300 es
precision highp float; precision highp int; in vec3 vAt, vLocal, vNormal, vTone; flat in ivec2 vKind; out vec4 o;
uniform int who; uniform vec4 mood, court, wall, play, gapsA, gapsB; uniform vec3 eye, reach; uniform float time, mirror;
${DICE}${FACE}${TELLY}
// a picture small enough to be stretched: noise that goes from one of its dots to the next in a straight line
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 chrome(vec3 n, vec3 v){ vec3 r = reflect(v, n); float y = r.y * .5 + .5; vec3 up = mix(vec3(.95, .98, 1.), vec3(.10, .28, .72), smoothstep(.52, .95, y)), down = mix(vec3(.10, .07, .10), vec3(.80, .62, .42), smoothstep(.0, .48, y)); vec3 c = mix(down, up, smoothstep(.485, .505, y)); return c + pow(max(dot(r, normalize(vec3(.40, .70, -.74))), 0.), 22.) * vec3(1., .9, .7); }
float pools(vec2 p){ float k = 0., d = p.y - wall.x; for (int i = 0; i < 3; i++) if (gapsB[i] > 0.) { float x = p.x + d * .54 - gapsA[i]; k += smoothstep(gapsB[i] + .3, gapsB[i] - .45, abs(x)); } return k * smoothstep(-.1, .5, d) * smoothstep(4.0, 2.6, d); }
void main(){ int s = vKind.y; vec3 n = normalize(vNormal), v = normalize(vAt - eye), l = vLocal, p = vAt; if (mirror > .5) v = reflect(v, vec3(0., 1., 0.)); vec3 c = vec3(.6), tone = vTone; float a = 1., gloss = 0.;
  if (mirror > .5 && vAt.y < .002) discard;
  if (s == ${MADE.floor}) { vec2 q = p.xz * 1.15; vec2 t = abs(fract(q) - .5); float seam = smoothstep(.5, .455, max(t.x, t.y)); float k = soft(q * 9.) * .5 + soft(q * 3.1 + 4.) * .5; vec2 id = floor(q); c = mix(vec3(.26, .30, .40), vec3(.44, .47, .56), k) * (.86 + .2 * h21(id)); c = mix(vec3(.10, .12, .20), c, seam);
    float r = length(p.xz); vec2 e = abs(p.xz); bool in_ = e.x < court.x + .3 && e.y < court.y; float line = max(smoothstep(.10, .03, abs(r - 1.25)), max(smoothstep(.09, .02, abs(e.x - court.x + .95)), smoothstep(.09, .02, abs(e.y - court.y + .28)))) * (in_ ? 1. : 0.); c = mix(c, vec3(1., .62, .12), line * .85);
    float w = (p.z + court.y) / (court.y * 2.) * 21.; if (in_ && w > 0. && mod(floor(w), 2.) < .5) c = mix(c, vec3(.95, .97, 1.), smoothstep(.12, .06, e.x)); if (!in_) c *= .72;
    vec2 g = floor(p.xz * 3.4) / 3.4, f = fract(p.xz * 3.4), h = vec2(1. / 3.4, 0.); float pool = mix(mix(pools(g), pools(g + h), f.x), mix(pools(g + h.yx), pools(g + h), f.x), f.y); tone = vec3(.42, .46, .62) + vec3(1.25, .98, .60) * pool + (vTone - vec3(.62, .74, .98)) * .9;
    float edge = smoothstep(0., 1.6, min(wall.y - e.x, p.z - wall.x)); tone *= mix(.5, 1., edge); a = mix(.60, .84, pow(max(dot(n, -v), 0.), 1.)); c *= tone; o = vec4(c, a); return; }
  if (s == ${MADE.wall} || s == ${MADE.step}) { vec2 q = abs(n.x) > .5 ? p.zy : p.xy; vec2 b = q * vec2(1.4, 2.2); b.x += .5 * mod(floor(b.y), 2.); vec2 t = abs(fract(b) - .5); float k = soft(q * 10.) * .5 + soft(q * 4.) * .5; c = mix(vec3(.36, .33, .44), vec3(.62, .56, .60), k) * (.8 + .3 * h21(floor(b))); c *= mix(.55, 1., smoothstep(.5, .42, max(t.x, t.y))); tone *= mix(1., .55, smoothstep(.7, 0., p.y)); if (s == ${MADE.step}) c = vec3(.55, .55, .62); }
  else if (s == ${MADE.trim}) c = vec3(.25, .27, .38);
  else if (s == ${MADE.kerb} || s == ${MADE.bat}) { float along = s == ${MADE.bat} ? l.z : p.x; c = vec3(.94, .96, 1.); float stripe = smoothstep(.02, .05, abs(abs(along) - (s == ${MADE.bat} ? .46 : 99.))); c = mix(vec3(1., .5, .1), c, stripe); gloss = .5; }
  else if (s == ${MADE.letter}) { vec3 m = normalize(n * 1.4 + vec3(sin(p.x * 11.) * .22, sin(p.y * 4.1 + .8) * .85, 0.) * abs(n.z)); // the logo of the time: a pale sky, a black horizon, copper, and a white line along the edges
    float t = mod((wall.z - l.y) / wall.w, 7.) / 6.; vec3 face = t < .52 ? mix(vec3(.96, .99, 1.), vec3(.38, .60, .96), pow(t / .52, 1.6)) : mix(vec3(.10, .03, .05), vec3(1., .74, .36), smoothstep(.52, 1., t)); face = mix(face, vec3(1.), smoothstep(.055, .035, t) + smoothstep(.965, .98, t) * .8);
    c = mix(vec3(.015, .03, .13) + chrome(n, v) * .18, face + max(chrome(m, v) - .72, 0.) * .9, step(.6, n.z)); tone = vec3(1.); }
  else if (s == ${MADE.telly} || s == ${MADE.bench}) { c = mix(vec3(.42, .24, .12), vec3(.62, .38, .18), soft(vec2(l.x * 6., l.y * 40.))); gloss = .3; }
  else if (s == ${MADE.glass}) { vec2 q = (l.xy - reach.xy) / court.zw; c = vec3(.03, .05, .09) + vec3(.8, .92, 1.) * telly(q, play, .05) + vec3(.35) * smoothstep(.2, .0, abs(q.x * .7 + q.y - .5)) * .5; tone = vec3(1.); }
  else if (s == ${MADE.knobs}) c = vec3(.2, .2, .24);
  else if (s == ${MADE.grip}) { c = vec3(.5, .54, .64); gloss = 1.; }
  else if (s == ${MADE.rope}) c = vec3(.3, .32, .44);
  else if (s == ${MADE.mug}) { c = vec3(.95, .9, .8); gloss = .6; }
  else if (s == ${MADE.lawn}) { float k = soft(p.xz * vec2(7., 5.)) * .6 + soft(p.xz * 1.3) * .5; c = mix(vec3(.16, .42, .12), vec3(.52, .78, .22), k); c = mix(c, vec3(.62, .82, 1.), smoothstep(4., 13., wall.x - p.z)); tone = vTone * .72 + .3; }
  else if (s == ${MADE.crown}) { c = mix(vec3(.10, .34, .16), vec3(.34, .62, .20), soft(p.xy * 6. + p.z)); c = mix(c, vec3(.62, .82, 1.), smoothstep(5., 15., wall.x - p.z) * .8); }
  else if (s == ${MADE.ball}) { float band = smoothstep(.052, .042, abs(l.y)); c = mix(vec3(.97, .98, 1.), vec3(1., .5, .08), band); gloss = .8; }
  else { vec3 shell = who == 0 ? vec3(1., .46, .08) : who == 1 ? vec3(.06, .70, .60) : vec3(.95, .92, .78), pale = who == 1 ? vec3(.80, 1., .90) : vec3(1., .88, .62), accent = who == 2 ? vec3(.10, .55, .56) : shell;
    c = s == ${people('pale')} ? pale : s == ${people('dark')} ? vec3(.20, .21, .30) : s == ${people('lamp')} ? vec3(1.6, .8, .2) : s == ${people('accent')} ? accent : shell; gloss = s == ${people('dark')} ? .25 : .75;
    if (s == ${people('face')}) { vec3 h = who == 2 ? vec3(.135, .112, .12) : vec3(.36, .265, .255); if (l.z > h.z * .92) { vec3 f = face(l.xy / h.xy, mood); c = mix(mix(c, pale, f.z), vec3(.03, .04, .09), f.y); if (f.x > .02) { o = vec4(mix(c * tone, vec3(.65, 1., .7), f.x), 1.); return; } } } }
  c *= tone; if (gloss > 0.) { vec3 r = chrome(n, v); c = mix(c, r, .16 * gloss) + pow(max(dot(reflect(v, n), normalize(vec3(.40, .72, .50))), 0.), 24.) * gloss * .9; }
  o = vec4(c, 1.); }`;

// flat things laid over the picture: soft shadows, shafts of light, and everything the sun does in the lens
const FLAT = `#version 300 es
in vec2 a; uniform mat4 cam; uniform vec4 spot[4]; out vec2 q; uniform float screen;
void main(){ q = a * 2. - 1.; vec3 p = mix(mix(spot[0].xyz, spot[1].xyz, a.x), mix(spot[2].xyz, spot[3].xyz, a.x), a.y); gl_Position = screen > .5 ? vec4(p, 1.) : cam * vec4(p, 1.); }`;
const FLATS = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec4 tint; uniform int kind;
void main(){ float r = length(q), k; if (kind == 0) k = smoothstep(1., .1, r); else if (kind == 1) k = (q.y * .5 + .5) * (1. - q.y * q.y * .2) * smoothstep(1., .8, abs(q.x)); else if (kind == 2) { k = pow(max(1. - r, 0.), 3.) * 1.6 + pow(max(1. - abs(q.y) * 34., 0.), 2.) * max(1. - abs(q.x), 0.) * .9; float a = atan(q.y, q.x); k += pow(max(1. - r * 1.1, 0.), 2.) * pow(abs(sin(a * 4. + .4)), 18.) * .8; }
  else if (kind == 3) k = smoothstep(1., .93, r) * (.35 + .65 * smoothstep(.55, 1., r)); else { vec2 p = abs(q); float h = max(p.x * .866 + p.y * .5, p.y); k = smoothstep(.88, .84, h) * (.6 + .4 * h); } o = vec4(tint.rgb, tint.a * k); }`;
const LAST = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform vec2 size;
void main(){ vec3 c = texture(pic, uv).rgb; ivec2 p = ivec2(gl_FragCoord.xy) & 1; float d = (float(p.x ^ p.y) * .5 + float(p.y) * .25); c = pow(clamp(c, 0., 1.), vec3(.86)); o = vec4(floor(c * vec3(31., 63., 31.) + d) / vec3(31., 63., 31.), 1.); }`;

export function gloss(stage) {
  const { gl } = stage;
  const world = new World(stage, {
    fine: 1,
    cut: (b, long) =>
      b.stuff === 'floor'
        ? 14
        : b.stuff === 'wall'
          ? Math.max(1, Math.round(long / 0.8))
          : b.stuff === 'kerb'
            ? Math.max(1, Math.round(long))
            : 1,
    lawn: 0.6,
  });
  const shine = stage.program(LIT, SHINE, INPUTS);
  const flat = stage.program(FLAT, FLATS);
  const last = stage.program(QUAD, LAST);
  let pic, out, facts, shafts;

  const lay = (view, corners, tint, kind, { screen = 0, add = false } = {}) => {
    gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    stage.use(flat, { cam: world.cam, spot: corners.flat(), tint, kind, screen });
    gl.uniform4fv(flat.at.spot.at, new Float32Array(corners.flatMap((c) => [...c, 0])));
    gl.bindVertexArray(stage.quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  return {
    rest() {
      stage.drop(pic, out);
      pic = out = null;
    },
    size(view) {
      const k = Math.min(1, Math.sqrt(DOTS / (view.W * view.H)));
      stage.drop(pic, out);
      const [w, h] = [Math.round(view.W * k), Math.round(view.H * k)];
      pic = stage.target(w, h, { depth: true });
      out = stage.target(w, h);
      world.size(view);
      const three = (f) => [0, 1, 2].map((i) => (view.gaps[i] ? f(view.gaps[i]) : 0));
      const glass = world.furniture.list.find((b) => b.stuff === 'glass');
      facts = {
        cam: world.cam,
        eye: view.eye,
        court: [view.X, view.Z, glass.half[0], glass.half[1]],
        reach: glass.at,
        wall: [view.wall.back, view.wall.side, view.name.y1, view.name.h],
        gapsA: [...three((g) => g.x), 0],
        gapsB: [...three((g) => g.w / 2), 0],
      };
      // the light in the air: a few sheets of glass standing in it
      shafts = view.gaps.flatMap((g) =>
        [0.12, 0.5, 0.88].map((u) => {
          const x = g.x + (u - 0.5) * g.w * 0.9;
          const [top, z] = [g.h, view.wall.back];
          const far = (top / 0.7) * 0.74;
          const w = g.w * 0.16;
          return [
            [x - w - far * 0.54, 0, z + far],
            [x + w - far * 0.54, 0, z + far],
            [x - w, top, z],
            [x + w, top, z],
          ];
        }),
      );
    },
    draw(scene, cut = {}) {
      const { view, rally, t } = scene;
      world.pose(scene);
      const { bats, ball: b, dog } = rally;
      const u = {
        ...facts,
        time: t % 600,
        lamps: [rally.X + 0.3, bats[0].z, bats[1].z, 0],
        play: [bats[0].z / rally.Z, bats[1].z / rally.Z, b.x / rally.X, b.z / rally.Z],
      };
      stage.into(pic);
      stage.strip(cut, pic.w, pic.h);
      gl.clearColor(0.3, 0.5, 0.88, 1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // the other room, under the floor
      world.draw(shine, { ...u, mirror: 1 }, ['outside', 'letters', 'bats', 'ball', 'robots', 'dog']);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      world.draw(shine, { ...u, mirror: 0 }, ['room']);
      gl.disable(gl.BLEND);
      world.draw(shine, { ...u, mirror: 0 }, [
        'outside',
        'letters',
        'ropes',
        'mug',
        'bats',
        'ball',
        'robots',
        'dog',
      ]);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      const shade = (x, z, rx, rz, a) =>
        lay(
          view,
          [
            [x - rx, 0.012, z + rz],
            [x + rx, 0.012, z + rz],
            [x - rx, 0.012, z - rz],
            [x + rx, 0.012, z - rz],
          ],
          [0.02, 0.03, 0.1, a],
          0,
        );
      for (const o of bats) {
        shade(o.side * (rally.X + 0.55), o.z + 0.05, 0.5, 0.42, 0.75);
        shade(o.side * rally.X, o.z + 0.05, 0.3, 0.75, 0.6);
      }
      shade(dog.x, dog.z + 0.05, 0.38, 0.32, 0.7);
      shade(b.x + 0.03, b.z + 0.03, BALL_SHADE, BALL_SHADE, 0.75);
      for (const s of shafts) lay(view, s, [1, 0.9, 0.62, 0.17], 1, { add: true });
      // the sun in the lens, and what it does to seven pieces of glass
      gl.disable(gl.DEPTH_TEST);
      const wide = view.H / view.W;
      const from = [0.62 + Math.sin(t * 0.13) * 0.03, 0.93];
      const mark = (k, r, tint, kind) => {
        const [x, y] = [from[0] * (1 - k), from[1] * (1 - k)];
        const [rx, ry] = [r * Math.min(1, wide * 1.4), (r * Math.min(1, wide * 1.4)) / wide];
        lay(
          view,
          [
            [x - rx, y - ry, 0],
            [x + rx, y - ry, 0],
            [x - rx, y + ry, 0],
            [x + rx, y + ry, 0],
          ],
          tint,
          kind,
          { screen: 1, add: true },
        );
      };
      mark(0, 0.62, [1, 0.88, 0.62, 0.95], 2);
      for (const [k, r, tint, kind] of [
        [0.34, 0.05, [0.4, 0.9, 1, 0.24], 4],
        [0.52, 0.12, [1, 0.7, 0.3, 0.15], 3],
        [0.78, 0.035, [0.6, 1, 0.5, 0.3], 4],
        [1.05, 0.08, [1, 0.5, 0.8, 0.17], 4],
        [1.32, 0.045, [0.5, 0.7, 1, 0.3], 4],
        [1.62, 0.17, [0.5, 1, 0.8, 0.13], 3],
        [1.8, 0.07, [1, 0.8, 0.4, 0.2], 4],
      ])
        mark(k, r, tint, kind);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      stage.fill(last, { pic: pic.tex, size: [pic.w, pic.h] }, out);
      gl.disable(gl.SCISSOR_TEST);
      return { tex: out.tex, tube: 'soft', flip: true };
    },
  };
}
