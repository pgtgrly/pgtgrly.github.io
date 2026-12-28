/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mid 2000s. Every dot is lit by itself, and to prove it everything is rough, wet and bolted together. Shadows have hard edges, bright things bleed into their
// surroundings, and nearly all of it is brown.
import { STUFF } from '../figure.js';
import { DICE, FACE, TELLY } from '../glsl.js';
import { MADE } from '../room.js';
import { QUAD } from '../stage.js';
import { EVERYTHING, INPUTS, VERTEX, World, sunlight } from '../world.js';

const SUN = [0.4, 0.7, -0.74].map((c) => c / Math.hypot(0.4, 0.7, 0.74));
const SHADOW = 1024;
const DOTS = 900000;
const people = (k) => MADE.people + STUFF[k];

export const DEPTH = `#version 300 es
precision highp float; precision highp int; flat in ivec2 vKind; out vec4 o; void main(){ if (vKind.y == ${MADE.glass}) discard; o = vec4(1.); }`;

const ROUGH = `#version 300 es
precision highp float; precision highp int; in vec3 vAt, vLocal, vNormal; in vec4 vSun; flat in ivec2 vKind; out vec4 o;
uniform int who; uniform vec4 mood, court, wall, play, lampsZ; uniform vec3 eye, reach; uniform float time; uniform sampler2D shade;
${DICE}${FACE}${TELLY}
float rivet(vec2 q, float r){ return sqrt(max(r * r - dot(q, q), 0.)) / r; }
vec3 bend(vec3 p, vec3 n, float h){ vec3 dx = dFdx(p), dy = dFdy(p), a = cross(dy, n), b = cross(n, dx); float det = dot(dx, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); }
float seen(vec3 n){ vec3 p = vSun.xyz * .5 + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.; vec2 s = vec2(textureSize(shade, 0)), q = p.xy * s - .5, f = fract(q); ivec2 i = ivec2(floor(q)); float z = p.z - .0022 - .003 * (1. - max(dot(n, vec3(${SUN.join(',')})), 0.));
  float a = step(z, texelFetch(shade, i, 0).r), b = step(z, texelFetch(shade, i + ivec2(1, 0), 0).r), c = step(z, texelFetch(shade, i + ivec2(0, 1), 0).r), d = step(z, texelFetch(shade, i + ivec2(1, 1), 0).r); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main(){ int s = vKind.y; vec3 g = normalize(vNormal), v = normalize(eye - vAt), l = vLocal, p = vAt; vec3 c = vec3(.3, .25, .2); float h = 0., wet = .5, tight = 38.; vec3 glow = vec3(0.);
  vec3 k = abs(normalize(cross(dFdx(l), dFdy(l)))); vec2 q = k.y > .57 ? l.xz : k.x > .57 ? l.zy : l.xy;
  float grit = fbm(q * 23.), big = fbm(q * 3.1);
  if (s == ${MADE.floor}) { vec2 b = p.xz * vec2(1.05, 1.5); b.x += .5 * mod(floor(b.y), 2.); vec2 id = floor(b), t = abs(fract(b) - .5) + (fbm(p.xz * 6.) - .5) * .07; float e = smoothstep(.49, .41, max(t.x, t.y)); float crack = smoothstep(.05, .0, abs(fbm(p.xz * 1.9 + 7.) - .5)) * smoothstep(.45, .6, fbm(p.xz * .9)); h = e * .030 + grit * .012 * e - crack * .020 + h21(id) * .006; c = mix(vec3(.115, .088, .058), vec3(.25, .19, .125), big * .7 + grit * .4) * (.75 + .5 * h21(id)); c *= mix(.35, 1., e) * (1. - crack * .7);
    float pool = smoothstep(.50, .60, fbm(p.xz * .8 + 3.)); wet = .35 + pool * 1.5; tight = mix(26., 160., pool); h = mix(h, .028, pool * .85); c *= 1. - pool * .5;
    vec2 a = abs(p.xz); float w = (p.z + court.y) / (court.y * 2.) * 21.; float worn = smoothstep(.36, .52, fbm(p.xz * 5.)); if (a.y < court.y && a.x < .085 && mod(floor(w), 2.) < .5) c = mix(c, vec3(.62, .56, .44), worn); float r = length(p.xz); if (a.y < court.y && a.x < court.x + .3 && (abs(r - 1.25) < .035 || abs(a.x - court.x + .95) < .035)) c = mix(c, vec3(.42, .24, .08), worn * .8); }
  else if (s == ${MADE.wall} || s == ${MADE.step} || s == ${MADE.trim}) { vec2 b = q * vec2(2.1, 4.6); b.x += .5 * mod(floor(b.y), 2.); vec2 t = abs(fract(b) - .5) + (grit - .5) * .10; float e = smoothstep(.50, .40, max(t.x, t.y)); h = e * .034 + grit * .014; c = mix(vec3(.085, .055, .034), vec3(.20, .13, .075), h21(floor(b)) * .6 + grit * .5) * mix(.3, 1., e); float drip = smoothstep(.5, .75, fbm(q * vec2(7., .6))); c *= 1. - drip * .55; wet = .25 + drip; }
  else if (s == ${MADE.letter} || s == ${MADE.kerb} || s == ${MADE.bat}) { // plates of iron, with a bolt in every corner
    vec2 cell = s == ${MADE.letter} ? vec2(court.z, court.w) : vec2(.44, .14); vec2 u = s == ${MADE.letter} ? (k.z > .57 ? vec2((l.x - reach.x) / cell.x, (l.y - reach.y) / cell.y) : q / .17) : q / cell + .5; vec2 f = fract(u) - .5; vec2 e = (.5 - abs(f)) * (s == ${MADE.letter} && k.z > .57 ? cell : vec2(.17)); float edge = smoothstep(.0, .012, min(e.x, e.y)); vec2 m = (abs(f) - .5) * (s == ${MADE.letter} ? cell : vec2(.17)) + .032; h = edge * .012 + rivet(m, .016) * .012 + grit * .006;
    float rust = smoothstep(s == ${MADE.letter} ? .50 : .36, s == ${MADE.letter} ? .72 : .62, fbm(q * 5.) + .2 * smoothstep(.02, .0, min(e.x, e.y))); c = mix(s == ${MADE.letter} ? vec3(.82, .77, .66) : vec3(.33, .31, .28), mix(vec3(.17, .075, .025), vec3(.34, .155, .045), grit), rust); if (s != ${MADE.letter}) c = mix(c, vec3(.52, .47, .38) * (.6 + .5 * grit), (1. - rust) * .8); h -= rust * .003 * grit; wet = mix(2.0, .5, rust); tight = mix(70., 20., rust); }
  else if (s == ${MADE.telly} || s == ${MADE.bench}) { h = fbm(vec2(q.x * 6., q.y * 60.)) * .010; c = mix(vec3(.09, .05, .025), vec3(.24, .135, .06), fbm(vec2(q.x * 5., q.y * 50.))); wet = .6; }
  else if (s == ${MADE.glass}) { vec2 u = (l.xy - vec2(0., wall.z)) / wall.w; u = (l - vec3(play.xyz)).xy; vec2 r = lampsZ.zw; float w = telly(u / r, vec4(lampsZ.xy, mood.xy), .03); c = vec3(.01); glow = vec3(.9, .95, .8) * w * 2.2 + vec3(.05, .055, .04); wet = 1.6; tight = 200.; }
  else if (s == ${MADE.knobs}) c = vec3(.08, .07, .06);
  else if (s == ${MADE.grip}) { c = vec3(.18, .16, .14); h = grit * .004; wet = 1.6; }
  else if (s == ${MADE.rope}) { c = vec3(.13, .10, .07); h = sin(l.y * 300.) * .004; }
  else if (s == ${MADE.mug}) c = vec3(.4, .34, .26);
  else if (s == ${MADE.cloth}) { c = vec3(.17, .125, .07) * (.6 + .6 * big); h = big * .02; wet = .1; }
  else if (s == ${MADE.lawn}) { h = fbm(q * 9.) * .05; c = mix(vec3(.12, .10, .045), vec3(.27, .23, .10), fbm(q * 5.)); wet = .1; c = mix(c, vec3(.36, .28, .17), smoothstep(3., 15., wall.x - p.z)) * .42; }
  else if (s == ${MADE.crown}) { h = fbm(p.xy * 7.) * .1; c = mix(vec3(.05, .045, .02), vec3(.17, .145, .06), fbm(p.xy * 5.)); wet = .1; c = mix(c, vec3(.36, .28, .17), smoothstep(4., 16., wall.x - p.z)) * .42; }
  else if (s == ${MADE.ball}) { float band = smoothstep(.045, .040, abs(l.y)); float scratch = smoothstep(.62, .70, fbm(vec2(atan(l.z, l.x) * 3., l.y * 90.))); h = grit * .004 - scratch * .003 + rivet(vec2(abs(l.y) - .044, (fract(atan(l.z, l.x) * 1.9099) - .5) * .08), .012) * .006; c = mix(vec3(.62, .58, .50), vec3(.52, .20, .03), band) * (.8 + .3 * grit); c = mix(c, vec3(.2, .12, .06), scratch * .7); wet = 1.6; tight = 60.; }
  else { vec3 shell = who == 0 ? vec3(.42, .165, .035) : who == 1 ? vec3(.10, .185, .13) : vec3(.42, .37, .26), pale = vec3(.50, .40, .25), accent = who == 2 ? vec3(.07, .16, .14) : shell; c = s == ${people('pale')} ? pale : s == ${people('dark')} ? vec3(.06, .055, .05) : s == ${people('accent')} ? accent : shell;
    vec2 f = abs(fract(q * 7.) - .5); float seam = smoothstep(.0, .035, .5 - max(f.x, f.y)); h = seam * .007 + rivet((f - .40) / 7., .009) * .006 + grit * .004; float worn = smoothstep(.50, .62, fbm(q * 12.)); c = mix(c, vec3(.24, .21, .18), worn * .8); h -= worn * .002; c *= .7 + .5 * big; wet = 1.5; tight = 46.; if (s == ${people('lamp')}) glow = vec3(1.4, .5, .08) * 1.6;
    if (s == ${people('face')}) { vec3 z = who == 2 ? vec3(.135, .112, .12) : vec3(.36, .265, .255); if (l.z > z.z * .92) { vec3 w = face(l.xy / z.xy, mood); c = mix(c, vec3(.01), w.y); h *= 1. - w.y; glow = vec3(.75, 1., .35) * w.x * 2.6; tight = mix(tight, 220., w.y); } } }
  vec3 n = s == ${people('dark')} ? g : bend(p, g, h * 1.6); vec3 sun = vec3(${SUN.join(',')}); float lit = seen(g) * step(0., dot(g, sun)); if (s == ${MADE.lawn} || s == ${MADE.crown}) lit = 1.;
  vec3 warm = vec3(3.3, 2.45, 1.35); vec3 a = mix(vec3(.13, .10, .068), vec3(.38, .32, .22), n.y * .5 + .5) + vec3(.62, .52, .36) * max(dot(n, normalize(vec3(-.2, .35, .9))), 0.); vec3 col = c * a + c * warm * max(dot(n, sun), 0.) * lit; if (s == ${MADE.letter}) col += c * vec3(1.25, 1.05, .72) * max(n.z, 0.);
  vec3 m = normalize(v + sun); col += warm * pow(max(dot(n, m), 0.), tight) * wet * .55 * lit; vec3 m2 = normalize(v + normalize(vec3(-.2, .35, .9))); col += vec3(.62, .54, .40) * pow(max(dot(n, m2), 0.), tight * .6) * wet * .42; vec3 r = reflect(-v, n); col += vec3(1., .80, .48) * smoothstep(.25, .9, dot(r, normalize(vec3(0., .42, -.9)))) * wet * .16;
  float edge = clamp((p.z - wall.x) * .8, .35, 1.); if (s == ${MADE.floor}) col *= mix(1., edge, .6); o = vec4(col + glow, 1.); }`;

const BLOOM = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform vec2 size; uniform float time;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec3 c = texture(pic, uv).rgb; vec3 b = max(textureLod(pic, uv, 2.).rgb - .75, 0.) * .3 + max(textureLod(pic, uv, 3.5).rgb - .55, 0.) * .5 + max(textureLod(pic, uv, 5.).rgb - .4, 0.) * .75; c += b * vec3(1., .88, .66);
  float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l) * vec3(1.10, .95, .70), c, .52); c = 1. - exp(-c * 1.75); c = c * c * (3. - 2. * c) * .7 + c * .3; vec2 q = uv - .5; c *= 1. - dot(q, q) * 1.0; c = pow(c, vec3(1. / 1.75)) * vec3(1.02, .97, .86); c += (h(floor(gl_FragCoord.xy * .5) + fract(time) * 31.) - .5) * .045; o = vec4(c, 1.); }`;

export function bump(stage) {
  const { gl } = stage;
  const world = new World(stage, { fine: 2 });
  const rough = stage.program(VERTEX, ROUGH, INPUTS);
  const depth = stage.program(VERTEX, DEPTH, INPUTS);
  const bloom = stage.program(QUAD, BLOOM);
  let shade;
  let pic, out, sun, facts, glass;

  return {
    rest() {
      stage.drop(pic, out, shade);
      pic = out = shade = null;
    },
    size(view) {
      const k = Math.min(1, Math.sqrt(DOTS / (view.W * view.H)));
      // Only depth is sampled, so the spare colour attachment needs one channel.
      shade ??= stage.target(SHADOW, SHADOW, { one: true, depth: true });
      stage.drop(pic, out);
      const [w, h] = [Math.round(view.W * k), Math.round(view.H * k)];
      pic = stage.target(w, h, { depth: true, deep: true, mips: true });
      out = stage.target(w, h);
      world.size(view);
      sun = sunlight(SUN, view);
      glass = world.furniture.list.find((b) => b.stuff === 'glass');
      const { name } = view;
      facts = {
        cam: world.cam,
        sun,
        eye: view.eye,
        court: [view.X, view.Z, name.w, name.h],
        reach: [name.left, name.y1, 0],
        wall: [view.wall.back, view.wall.side, 0, 0],
      };
    },
    draw(scene, cut = {}) {
      const { rally, t } = scene;
      world.pose({ ...scene, wind: 2 });
      const b = rally.ball;
      const u = {
        ...facts,
        time: t % 600,
        shade: shade.depth,
        play: [...glass.at, 0],
        lampsZ: [rally.bats[0].z / rally.Z, rally.bats[1].z / rally.Z, glass.half[0], glass.half[1]],
        mood: [b.x / rally.X, b.z / rally.Z, 0, 0],
      };
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      stage.into(shade);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      world.draw(
        depth,
        { cam: sun, sun },
        EVERYTHING.filter((k) => k !== 'cloths'),
      );
      stage.into(pic);
      stage.strip(cut, pic.w, pic.h);
      gl.clearColor(0.13, 0.092, 0.05, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      world.draw(rough, u, [
        'outside',
        'room',
        'letters',
        'ropes',
        'cloths',
        'mug',
        'bats',
        'ball',
        'robots',
        'dog',
      ]);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      stage.mips(pic.tex);
      stage.strip(cut, out.w, out.h);
      stage.fill(bloom, { pic: pic.tex, size: [out.w, out.h], time: t }, out);
      gl.disable(gl.SCISSOR_TEST);
      return { tex: out.tex, tube: 'soft', flip: true };
    },
  };
}
