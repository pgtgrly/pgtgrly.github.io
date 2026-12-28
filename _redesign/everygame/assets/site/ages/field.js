/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The 2010s. Real materials: how rough a thing is and how metal, and the rest follows. Shadows are sharp where things touch and soft further off, the floor mirrors
// the room a little blurred, light stands in the air, and there is grass, a great deal of it, and all of it moves in the wind.
import { STUFF } from '../figure.js';
import { BOARDS, DICE, FACE, TELLY } from '../glsl.js';
import { MADE } from '../room.js';
import { chance } from '../place.js';
import { QUAD } from '../stage.js';
import { DEPTH } from './bump.js';
import { EVERYTHING, INPUTS, VERTEX, World, sunlight } from '../world.js';

const SUN = [0.4, 0.7, -0.74].map((c) => c / Math.hypot(0.4, 0.7, 0.74));
const SHADOW = 2048;
const BLADES = 26000;
const people = (k) => MADE.people + STUFF[k];

const LIGHT = `
const vec3 SUN = vec3(${SUN.join(',')});
const float DISC[24] = float[24](-.94,-.40,.95,-.77,-.09,-.93,.34,.29,-.92,.46,-.82,-.88,-.38,.28,.97,.76,.44,-.98,.54,-.47,-.26,-.42,.79,.19);
float seen(vec3 n, vec2 px){ vec3 p = vSun.xyz * .5 + .5; if (p.x < .001 || p.x > .999 || p.y < .001 || p.y > .999) return 1.; float z = p.z - .0009 - .0024 * (1. - max(dot(n, SUN), 0.)); float a = h21(px) * 6.2832; mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a)); float gap = 0., m = 0.;
  for (int i = 0; i < 6; i++) { float d = texture(shade, p.xy + r * vec2(DISC[i * 2], DISC[i * 2 + 1]) * .010).r; if (d < z) { gap += z - d; m += 1.; } } if (m < .5) return 1.; float w = clamp(gap / m * .09, .0005, .0055); float s = 0.; for (int i = 0; i < 12; i++) s += step(z, texture(shade, p.xy + r * vec2(DISC[i * 2], DISC[i * 2 + 1]) * w).r); return s / 12.; }
vec3 air(vec3 n, vec3 p){ // the sky through the openings, the floor's own warmth from below, and a cool room behind us
  float near = 1. / (1. + max(p.z - wall.x, 0.) * .16); vec3 c = vec3(.42, .66, .95) * (max(dot(n, normalize(vec3(0., .45, -.9))), 0.) * 1.15 + .22) * near; c += vec3(.95, .62, .34) * max(-n.y, 0.) * .42 * near; c += vec3(.36, .50, .60) * max(dot(n, normalize(vec3(-.25, .5, .85))), 0.) * .80; return c + vec3(.06, .085, .10); }`;

const REAL = `#version 300 es
precision highp float; precision highp int; in vec3 vAt, vLocal, vNormal; in vec4 vSun; flat in ivec2 vKind; out vec4 o;
uniform int who; uniform vec4 mood, court, wall, play, glass; uniform vec3 eye, reach; uniform float time, mirror; uniform vec2 size; uniform sampler2D shade, below;
${DICE}${FACE}${TELLY}${BOARDS}${LIGHT}
vec3 bend(vec3 p, vec3 n, float h){ vec3 dx = dFdx(p), dy = dFdy(p), a = cross(dy, n), b = cross(n, dx); float det = dot(dx, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); }
void main(){ if (mirror > .5 && vAt.y < .002) discard; int s = vKind.y; vec3 g = normalize(vNormal), v = normalize(eye - vAt), l = vLocal, p = vAt; if (mirror > .5) v = reflect(v, vec3(0., -1., 0.)); vec3 c = vec3(.5), glow = vec3(0.); float rough = .6, metal = 0., h = 0., thin = 0.;
  vec3 k = abs(normalize(cross(dFdx(l), dFdy(l)))); vec2 q = k.y > .57 ? l.xz : k.x > .57 ? l.zy : l.xy; vec3 n = g;
  if (s == ${MADE.floor}) { vec2 tilt; vec4 b = boards(p.xz, court.xy, tilt); c = b.rgb * vec3(.92, .98, 1.02); rough = b.a + .10; n = normalize(vec3(tilt.x, 1., tilt.y)); float e = min(wall.y - abs(p.x), p.z - wall.x); float moss = smoothstep(.45, .72, fbm(p.xz * 2.2) + .55 * smoothstep(1.1, .0, e)); c = mix(c, mix(vec3(.05, .085, .02), vec3(.14, .19, .045), fbm(p.xz * 30.)), moss); rough = mix(rough, .95, moss); }
  else if (s == ${MADE.wall} || s == ${MADE.step} || s == ${MADE.trim}) { vec2 b = q * vec2(2.2, 4.4); b.x += .5 * mod(floor(b.y), 2.); vec2 t = abs(fract(b) - .5); float gone = smoothstep(.52, .56, fbm(q * 1.1 + 5.)); float brick = smoothstep(.49, .44, max(t.x, t.y)); h = mix(fbm(q * 14.) * .004 + .02, brick * .012, gone); c = mix(vec3(.50, .47, .40) * (.8 + .35 * fbm(q * 3.)), mix(vec3(.24, .22, .19), mix(vec3(.30, .13, .075), vec3(.42, .20, .12), h21(floor(b))), brick), gone); float green = smoothstep(.62, .80, fbm(q * vec2(5., 1.1) + 2.) + .3 * smoothstep(1.2, 0., q.y)); c = mix(c, vec3(.07, .11, .03) * (.6 + fbm(q * 24.)), green); rough = .85; n = bend(p, g, h); if (s == ${MADE.step}) c = vec3(.30, .30, .28) * (.7 + .5 * fbm(q * 8.)); }
  else if (s == ${MADE.letter} || s == ${MADE.kerb} || s == ${MADE.bat}) { float f = fbm(vec2(q.x * 5., q.y * 46.)); vec2 cell = court.zw; vec2 u = s == ${MADE.letter} && k.z > .57 ? vec2((l.x - reach.x) / cell.x, (l.y - reach.y) / cell.y) : vec2(q / .9 + .5); vec2 e = .5 - abs(fract(u) - .5); float edge = s == ${MADE.letter} && k.z > .57 ? smoothstep(.0, .010, min(e.x * cell.x, e.y * cell.y)) : 1.; float chip = smoothstep(.55, .60, fbm(q * 9.) + .25 * (1. - edge)); vec3 wood = mix(vec3(.17, .095, .05), vec3(.40, .26, .15), f); c = mix(vec3(.78, .76, .69) * (.88 + .16 * f), wood, chip); h = edge * .004 - chip * .003 + f * .0012; rough = mix(.45, .8, chip); n = bend(p, g, h); c *= mix(.5, 1., edge);
    if (s == ${MADE.letter}) { float moss = smoothstep(.68, .78, fbm(q * 7. + 9.) + .5 * g.y * step(.5, g.y) + .14 * smoothstep(.55, 1., fract(-u.y)) * k.z); c = mix(c, mix(vec3(.05, .09, .015), vec3(.19, .27, .05), fbm(q * 60.)), moss); rough = mix(rough, 1., moss); } }
  else if (s == ${MADE.telly} || s == ${MADE.bench}) { c = mix(vec3(.13, .06, .03), vec3(.33, .18, .09), fbm(vec2(q.x * 4., q.y * 50.))); rough = .42; }
  else if (s == ${MADE.glass}) { vec2 u = (l.xy - glass.xy) / glass.zw; float w = telly(u, play, .025); c = vec3(.012); glow = vec3(.75, .88, 1.) * w * (1.6 + .5 * sin(u.y * 160.)) + vec3(.012, .016, .022); rough = .08; }
  else if (s == ${MADE.knobs}) c = vec3(.05);
  else if (s == ${MADE.grip}) { c = vec3(.32, .33, .34); metal = 1.; rough = .35; }
  else if (s == ${MADE.rope}) { c = vec3(.34, .27, .17); rough = .95; }
  else if (s == ${MADE.mug}) { c = vec3(.75, .72, .66); rough = .22; }
  else if (s == ${MADE.cloth}) { c = vec3(.035, .075, .07) * (.8 + .3 * fbm(q * 3.)); rough = 1.; thin = .12; }
  else if (s == ${MADE.lawn}) { c = mix(vec3(.055, .085, .018), vec3(.15, .19, .035), fbm(p.xz * 2.)); rough = 1.; }
  else if (s == ${MADE.crown}) { float f = vn(p.xy * 11. + p.z * 5.) * .6 + vn(p.zy * 21.) * .4; c = mix(vec3(.02, .045, .012), vec3(.12, .18, .03), f); rough = .9; n = normalize(g + (vec3(vn(p.xy * 9.), vn(p.yz * 9.), vn(p.zx * 9.)) - .5) * 1.5); thin = .5; }
  else if (s == ${MADE.ball}) { float band = smoothstep(.044, .038, abs(l.y)); vec2 u = vec2(atan(l.z, l.x), l.y * 9.); c = mix(vec3(.76, .74, .67), vec3(.75, .24, .045), band) * (.72 + .45 * fbm(u * 3.)); h = vn(u * 26.) * .003; rough = .8; n = bend(p, g, h); }
  else { vec3 shell = who == 0 ? vec3(.72, .21, .035) : who == 1 ? vec3(.035, .26, .21) : vec3(.70, .66, .53), pale = who == 1 ? vec3(.62, .78, .66) : vec3(.84, .62, .36), accent = who == 2 ? vec3(.03, .17, .17) : shell; if (who == 2) pale = vec3(.80, .76, .64); c = s == ${people('pale')} ? pale : s == ${people('dark')} ? vec3(.05) : s == ${people('accent')} ? accent : shell; rough = s == ${people('dark')} ? .6 : .32; float worn = smoothstep(.60, .66, fbm(q * 11.)); if (s != ${people('dark')}) { c = mix(c, vec3(.42, .41, .39), worn); metal = worn; rough = mix(rough + .2 * fbm(q * 5.), .45, worn); } if (s == ${people('lamp')}) glow = vec3(1., .42, .08) * 2.4;
    if (s == ${people('face')}) { vec3 z = who == 2 ? vec3(.135, .112, .12) : vec3(.36, .265, .255); if (l.z > z.z * .92) { vec3 w = face(l.xy / z.xy, mood); c = mix(mix(c, pale, w.z), vec3(.008), w.y); rough = mix(rough, .1, w.y); metal *= 1. - w.y; glow = vec3(.5, 1., .58) * w.x * 2.4; } } }
  float lit = s == ${MADE.lawn} || s == ${MADE.crown} ? 1. : dot(g, SUN) > -.1 ? seen(g, gl_FragCoord.xy) : 0.; float nl = max(dot(n, SUN), 0.), nv = max(dot(n, v), .02); vec3 hot = vec3(1., .80, .52) * 8.2;
  vec3 m = normalize(v + SUN); float al = rough * rough, a2 = al * al, nh = max(dot(n, m), 0.), dd = nh * nh * (a2 - 1.) + 1., D = a2 / (3.1416 * dd * dd), kk = al * .5, G = 1. / ((nl * (1. - kk) + kk) * (nv * (1. - kk) + kk) * 4.); vec3 f0 = mix(vec3(.04), c, metal), F = f0 + (1. - f0) * pow(1. - max(dot(v, m), 0.), 5.), base = c * (1. - metal);
  vec3 col = base * air(n, p) + (base / 3.1416 + min(D * G, 8.) * F) * hot * nl * lit; if (s == ${MADE.letter}) col += base * vec3(1.0, .98, .88) * max(n.z, 0.) * 1.25; if (thin > 0.) col += base * hot * .16 * thin * (thin > .6 ? 1. : max(dot(g, -SUN) * .5 + .5, 0.)); if (s == ${MADE.ball}) col += c * hot * .10 * pow(1. - nv, 3.) * lit;
  vec3 Fr = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.); if (s == ${MADE.floor} && mirror < .5) { vec2 u = gl_FragCoord.xy / size + n.xz * vec2(.6, -.8); col += textureLod(below, u, rough * 11.).rgb * (Fr + .035); } else { vec3 r = reflect(-v, n); col += Fr * mix(vec3(.10, .12, .14), vec3(1.1, 1.35, 1.5), smoothstep(-.1, .6, dot(r, normalize(vec3(0., .4, -.9))))) * (1. - rough * .6); }
  col += glow; float far = smoothstep(2., 20., wall.x - p.z); if (s == ${MADE.lawn} || s == ${MADE.crown}) col *= .42; col = mix(col, vec3(.24, .34, .33), far * .5); o = vec4(col, 1.); }`;

// one blade: seven corners, bent by its own weight and by the wind
const BLADE = `#version 300 es
precision highp float; in float corner; in vec4 root; in vec3 shape; uniform mat4 cam, sun; uniform float time, mirror; uniform vec4 bats; uniform vec4 thing; out vec3 vAt, vNormal, vTint; out vec4 vSun;
void main(){ float k = floor(corner / 2.) / 3., side = mod(corner, 2.) * 2. - 1.; if (corner > 5.5) { k = 1.; side = 0.; } float a = shape.x; vec2 d = vec2(cos(a), sin(a)); float gust = sin(root.x * .8 + root.z * .5 + time * 1.7) * .5 + .5; gust = gust * gust + .3 * sin(time * 4.3 + root.x * 5. + root.z * 3.); vec2 blow = vec2(.55, .22) * gust * (.35 + root.w);
  vec2 away = root.xz - thing.xy; float r = length(away); blow += away / max(r, .01) * smoothstep(.6, .1, r) * .9; vec3 p = root.xyz; float tall = root.w; p.xz += (d * shape.y * .5 + blow * .6) * k * k * tall; p.y += tall * (k - .22 * k * k * length(d * shape.y + blow)); p.xz += vec2(-d.y, d.x) * side * (1. - k * .8) * shape.z;
  vAt = p; vNormal = normalize(vec3(d.x * (.5 - k), 1., d.y * (.5 - k))); vTint = mix(vec3(.025, .05, .01), mix(vec3(.16, .23, .03), vec3(.36, .33, .10), fract(a * 7.)), k); vSun = sun * vec4(p, 1.); if (mirror > .5) p.y = -p.y; gl_Position = cam * vec4(p, 1.); }`;
const GREEN = `#version 300 es
precision highp float; in vec3 vAt, vNormal, vTint; in vec4 vSun; out vec4 o; uniform vec4 wall; uniform vec3 eye; uniform sampler2D shade;
${DICE}${LIGHT}
void main(){ vec3 n = normalize(vNormal); float lit = vAt.z < wall.x - .4 ? 1. : seen(n, gl_FragCoord.xy); vec3 v = normalize(eye - vAt); vec3 c = vTint * (air(n, vAt) + vec3(1., .82, .56) * 2.0 * lit * (max(dot(n, SUN), 0.) + .75 * pow(max(dot(-v, SUN), 0.), 1.) + .3)); if (vAt.z < wall.x - .3) c *= .42; c = mix(c, vec3(.24, .34, .33), smoothstep(2., 20., wall.x - vAt.z) * .5); o = vec4(c, 1.); }`;

const FINISH = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic, deep; uniform vec2 size, sunAt; uniform vec4 lens, wall; uniform float time;
${DICE}
float far(vec2 u){ float z = texture(deep, u).r * 2. - 1.; return 2. * 8. * 60. / (68. - z * 52.); }
vec3 get(vec2 u){ return texture(pic, u).rgb; }
void main(){ vec2 e = 1. / size; vec3 c = get(uv); // edges, smoothed after the fact
  vec3 L = vec3(.3, .59, .11); float m = dot(c, L), nw = dot(get(uv + e * vec2(-1., 1.)), L), ne = dot(get(uv + e), L), sw = dot(get(uv - e), L), se = dot(get(uv + e * vec2(1., -1.)), L); vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); float lo = min(m, min(min(nw, ne), min(sw, se))), hi = max(m, max(max(nw, ne), max(sw, se))); if (hi - lo > .06 * hi) { d = clamp(d / (min(abs(d.x), abs(d.y)) + .02 * hi), -6., 6.) * e; c = (get(uv + d * -.166) + get(uv + d * .166)) * .3 + (get(uv + d * -.5) + get(uv + d * .5)) * .2; }
  float z = far(uv); float a = h21(gl_FragCoord.xy) * 6.28, dark = 0.; for (int i = 0; i < 9; i++) { float r = (float(i) + .5) / 9.; float t = a + float(i) * 2.4; float q = z - far(uv + vec2(cos(t), sin(t) * size.x / size.y) * r * .020); dark += smoothstep(.02, .10, q) * smoothstep(1.1, .3, q); } c *= 1. - dark / 9. * .85;
  float soft = clamp((z - lens.w - 4.6) * .22, 0., 1.); c = mix(c, textureLod(pic, uv, 2.6).rgb, soft);
  vec3 ray = vec3(0.); vec2 s = (sunAt - uv) / 14.; for (int i = 0; i < 14; i++) { vec2 u = uv + s * (float(i) + h21(gl_FragCoord.xy + 3.)); if (u.y < 1. && u.y > 0.) ray += min(textureLod(pic, u, 3.).rgb, 3.) * smoothstep(lens.w + 3.4, lens.w + 4.6, far(u)) * (1. - float(i) / 16.); } c += ray / 14. * vec3(1., .84, .58) * .16 * mix(1., .12, smoothstep(lens.w + 3.4, lens.w + 4.2, z));
  c += max(textureLod(pic, uv, 4.).rgb - 1., 0.) * .10 + max(textureLod(pic, uv, 5.5).rgb - .8, 0.) * .12; vec2 q = uv - .5; c *= 1. - dot(q, q) * .7;
  c *= 1.02; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float l = dot(c, L); c = mix(c, c * mix(vec3(.80, .98, 1.10), vec3(1.10, 1.0, .84), smoothstep(.12, .75, l)), .75); c = mix(vec3(l), c, 1.14); o = vec4(c, 1.); }`;

export function field(stage) {
  const { gl } = stage;
  const world = new World(stage, { fine: 3 });
  const real = stage.program(VERTEX, REAL, INPUTS);
  const depth = stage.program(VERTEX, DEPTH, INPUTS);
  const blade = stage.program(BLADE, GREEN, ['corner', 'root', 'shape']);
  const finish = stage.program(QUAD, FINISH);
  let shade;
  let pic, out, below, sun, facts, meadow, count;

  // where the grass grows: all over the slope, and along the walls where the boards have given way
  function sow(view) {
    const { back, side } = view.wall;
    const n = Math.round(BLADES * Math.min(1, 0.45 + (view.W * view.H) / 2e6));
    const list = [];
    for (let i = 0; list.length < n * 7 && i < n * 3; i++) {
      const [a, b, c, d] = [chance(i, 11), chance(i, 12), chance(i, 13), chance(i, 14)];
      const inside = i % 7 === 0;
      let x, y, z, tall;
      if (inside) {
        const e = b * b * 0.55;
        const along = a * 2;
        if (along < 1.15) [x, z] = [((along / 1.15) * 2 - 1) * side, back + 0.02 + e];
        else
          [x, z] = [(c < 0.5 ? -1 : 1) * (side - e * 0.6), back + ((along - 1.15) / 0.85) * (view.Z * 2 + 3)];
        const clump = chance(Math.floor(x * 2.1), Math.floor(z * 2.1) + 40);
        if (clump < 0.42) continue;
        [y, tall] = [0, (0.09 + d * 0.26) * (0.5 + clump * 0.8)];
      } else {
        const deep = a ** 1.7 * 13;
        [x, z] = [(b - 0.5) * (12 + deep * 0.9), back - 0.4 - deep];
        [y, tall] = [world.high(x, z) - 0.02, 0.22 + d * 0.42];
      }
      list.push(x, y, z, tall, c * 6.2832, 0.5 + d, 0.006 + a * 0.008 + (inside ? 0 : 0.004));
    }
    count = list.length / 7;
    meadow ??= { vao: gl.createVertexArray(), corners: gl.createBuffer(), roots: gl.createBuffer() };
    gl.bindVertexArray(meadow.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, meadow.corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 2, 3, 4, 5, 6]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, meadow.roots);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
    [
      [1, 4, 0],
      [2, 3, 16],
    ].forEach(([i, size, off]) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, off);
      gl.vertexAttribDivisor(i, 1);
    });
    gl.bindVertexArray(null);
  }
  // bright where the picture goes, and dull beside it: whatever lies there gets blurred into its edge
  const sky = (cut, { w, h }, light) => {
    gl.clearColor(0.2, 0.2, 0.16, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    stage.strip(cut, w, h);
    gl.clearColor(...light, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  const grass = (u, share = 1) => {
    stage.use(blade, u);
    gl.bindVertexArray(meadow.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, Math.floor(count * share));
    gl.bindVertexArray(null);
  };

  return {
    rest() {
      stage.drop(pic, out, below, shade);
      pic = out = below = shade = null;
    },
    size(view, finer = 1) {
      // Only depth is sampled, so the spare colour attachment needs one channel.
      shade ??= stage.target(SHADOW, SHADOW, { one: true, depth: true });
      stage.drop(pic, out, below);
      const [w, h] = [Math.round(view.W * stage.dpr * finer), Math.round(view.H * stage.dpr * finer)];
      pic = stage.target(w, h, { depth: true, deep: true, mips: true });
      out = stage.target(w, h);
      below = stage.target(w >> 1, h >> 1, { depth: true, deep: true, mips: true });
      world.size(view);
      sun = sunlight(SUN, view);
      const g = world.furniture.list.find((b) => b.stuff === 'glass');
      const { name } = view;
      facts = {
        cam: world.cam,
        sun,
        eye: view.eye,
        court: [view.X, view.Z, name.w, name.h],
        reach: [name.left, name.y1, 0],
        wall: [view.wall.back, view.wall.side, 0, 0],
        glass: [g.at[0], g.at[1], g.half[0], g.half[1]],
        lens: [view.cx, view.cy, view.f, view.d],
        sunAt: [0.72, 1.45],
      };
      sow(view);
    },
    draw(scene, cut = {}) {
      const { rally, t } = scene;
      world.pose(scene);
      const b = rally.ball;
      const u = {
        ...facts,
        time: t % 600,
        shade: shade.depth,
        below: below.tex,
        thing: [rally.dog.x, rally.dog.z, 0, 0],
        play: [rally.bats[0].z / rally.Z, rally.bats[1].z / rally.Z, b.x / rally.X, b.z / rally.Z],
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
      // the room under the floor
      stage.into(below);
      sky(cut, below, [0.2, 0.22, 0.2]); // from down there, one mostly sees the ceiling
      world.draw(real, { ...u, below: pic.tex, mirror: 1, size: [below.w, below.h] }, [
        'outside',
        'room',
        'letters',
        'ropes',
        'cloths',
        'bats',
        'ball',
        'robots',
        'dog',
      ]);
      gl.disable(gl.SCISSOR_TEST);
      stage.mips(below.tex);
      stage.into(pic);
      sky(cut, pic, [0.46, 0.64, 0.8]);
      world.draw(real, { ...u, mirror: 0, size: [pic.w, pic.h] }, [
        'room',
        'letters',
        'ropes',
        'cloths',
        'mug',
        'bats',
        'ball',
        'robots',
        'dog',
        'outside',
      ]);
      grass({ ...u, mirror: 0 });
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      stage.mips(pic.tex);
      stage.strip(cut, out.w, out.h);
      stage.fill(finish, { ...u, pic: pic.tex, deep: pic.depth, size: [out.w, out.h] }, out);
      gl.disable(gl.SCISSOR_TEST);
      return { tex: out.tex, tube: 'clear', flip: true };
    },
  };
}
