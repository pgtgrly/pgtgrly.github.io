/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture is made small, one shader pass for each depth, then laid together at the screen's own size.
// A pixel's lamp light only ever moves it along its paint's eight steps, in clean flat pools. Only the glow round the moon has a grain.
import { chart, NAMES, P, STEPS } from '../art/paints.js';
import { prepared } from '../linking.js';
import { CELL } from './light.js';

export const EDGE = 2; // pixels painted beyond the picture, so that it can slide smoothly
const MOVING = 6; // lamps that move
const BEAMS = 6;

const quad = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const tools = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uChart; uniform float uT; uniform vec4 uBeam[${BEAMS}], uBeamTo[${BEAMS}]; uniform ivec2 uAt; uniform vec2 uSize;
out vec4 o;
const float grain[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
float speck(ivec2 q){ return grain[(q.y & 3) * 4 + (q.x & 3)] / 16. - .47; }
vec3 paint(int row, float light, float rough, ivec2 q){ int i = int(clamp(floor(light + .5 + speck(q) * rough), 0., ${STEPS - 1}.)); return texelFetch(uChart, ivec2(i, row), 0).rgb; }
float rnd(vec2 v){ return fract(sin(dot(v, vec2(12.98, 78.23))) * 43758.5); }
// behind the words nothing small may shine: 1 well inside them, 0 outside, with a grainy edge
uniform vec4 uWords; uniform float uHush;
bool quiet(vec2 p, ivec2 q){ float d = length(max(max(uWords.xy - p, p - uWords.zw), 0.)); return uHush > 0. && 1. - d / 34. > 1.45 - uHush + speck(q); }
// shafts of light: from a point, along a line, as wide as they are told, in three flat steps
vec4 shafts(vec2 p, ivec2 q){ vec3 c = vec3(0.); float a = 0.; for (int i = 0; i < ${BEAMS}; i++) { vec4 b = uBeam[i], t = uBeamTo[i]; if (t.w == 0.) continue; vec2 d = p - b.xy; float along = dot(d, b.zw); if (along < 0. || along > t.x) continue;
  float wide = t.y + along * t.z, off = abs(dot(d, vec2(-b.w, b.z))); float k = (1. - smoothstep(.55, 1., off / wide)) * (1. - along / t.x) * abs(t.w); k = floor(k * 5. + .5 + speck(q) * .9) / 5.; if (k <= 0.) continue; a = max(a, k); }
  return vec4(vec3(.98, .93, .76), a); }`;

// one sheet, lit
const lit = `${tools}
uniform sampler2D uSheet, uOver, uMap; uniform vec4 uLamp[${MOVING}]; uniform vec3 uMoon; uniform float uCool[${MOVING}], uAwake, uWrap;
void main(){
  ivec2 f = ivec2(gl_FragCoord.xy); f.y = int(uSize.y) - 1 - f.y; ivec2 q = f + uAt, size = textureSize(uSheet, 0);
  if (uWrap > .5) q.x = ((q.x % size.x) + size.x) % size.x;
  vec4 g = q.x < 0 || q.y < 0 || q.x >= size.x || q.y >= size.y ? vec4(0.) : texelFetch(uSheet, q, 0);
  vec4 top = uWrap > .5 ? vec4(0.) : texelFetch(uOver, f, 0); if (top.a > .5) g = top;
  if (g.a < .5 || (uWrap > .5 && quiet(vec2(f), f))) { o = vec4(0.); return; }
  int row = int(g.r * 255. + .5), way = int(g.b * 255. + .5); float light = g.g * 255. / 32.; vec2 n = (vec2(way >> 4, way & 15) - 7.) / 7.;
  vec3 tint = vec3(1.);
  if (row != ${P.lamp} && row != ${P.glow}) {
    float add = 0., cool = 0.;
    if (uWrap < .5) { vec4 m = texture(uMap, (vec2(q) + .5) / float(${CELL}) / vec2(textureSize(uMap, 0))); float s = m.r * 4.; add = s * max(.15, .62 + .6 * dot(n, m.gb * 2. - 1.)); cool = m.a * add; }
    for (int i = 0; i < ${MOVING}; i++) { vec4 l = uLamp[i]; if (l.w <= 0.) continue; vec2 d = l.xy - vec2(q); float r = length(d) / l.z; if (r >= 1.) continue; float k = (1. - r) * (1. - r) * l.w * max(.15, .62 + .6 * dot(n, d / length(vec3(d, 9.)))); add += k; cool += k * uCool[i]; }
    if (uWrap > .5) add += max(0., 1.5 - length(vec2(f) - uMoon.xy) / uMoon.z * .75) * 2.;
    add = min(add, 2.6); cool = add > .001 ? cool / max(add, .001) : 0.;
    light += add - (1. - uAwake) * 1.1; tint = mix(mix(vec3(.84, .94, 1.1), vec3(1.), uAwake), mix(vec3(1.13, 1.0, .84), vec3(.86, 1.05, 1.04), clamp(cool, 0., 1.)), min(add, 1.) * .8);
  } else if (row == ${P.lamp}) light += (rnd(vec2(floor(float(q.x) / 6.), floor(uT * 5.))) - .5) * .22;
  vec3 c = min(vec3(1.), paint(row, light, 0., q) * tint); if (uWrap < .5) { vec4 b = shafts(vec2(q) + .5, q); c = mix(c, min(vec3(1.), c * 1.2 + b.rgb * .5), b.a * .8); }
  o = vec4(c, 1.);
}`;

// the sky, with the moon on it and stars that come and go
const heaven = `${tools}
uniform sampler2D uSheet; uniform vec3 uMoon; uniform float uAwake, uDawn;
void main(){
  ivec2 q = ivec2(gl_FragCoord.xy); q.y = int(uSize.y) - 1 - q.y; vec2 p = vec2(q) + .5; vec4 g = texelFetch(uSheet, clamp(q, ivec2(0), textureSize(uSheet, 0) - 1), 0); int row = int(g.r * 255. + .5); float light = g.g * 255. / 32.;
  if (row == ${P.moon} && quiet(p, q)) { row = ${P.sky}; light = 0.; }
  if (row == ${P.moon}) { float s = rnd(vec2(q)); light = max(0., light + sin(uT * (.5 + s * 1.7) + s * 40.) * 1.1 + (1. - uAwake) * 1.4); if (uDawn > .1) light -= uDawn * 4. * (p.y / uSize.y + .3); if (light < .4) { row = ${P.sky}; light = 0.; } }
  vec2 d = p - uMoon.xy; float r = length(d) / uMoon.z;
  if (row == ${P.sky} && r < 2.15 - speck(q) * .8) { row = ${P.dusk}; light = (2.5 - r) * 1.15 - .35; } else if (row != ${P.moon}) { light += max(0., 1.7 - r * .72) * 1.7; float low = p.y / uSize.y; if (uDawn > .001) { light += uDawn * smoothstep(.25, 1., low) * 3.2; } }
  vec3 c = paint(row, light, row == ${P.moon} ? 0. : .95, q);
  if (r < 1.) { vec2 u = (floor(d / 2.) * 2. + 1.) / uMoon.z; float s = 5.6 - (u.x * .5 + u.y * .9) * .7;
    vec2 cell = floor(d / max(1., uMoon.z / 17.)); 
    for (int i = 0; i < 11; i++) { float a = rnd(vec2(float(i), 3.)) * 6.28, w = sqrt(rnd(vec2(float(i), 5.))) * .84, big = .1 + .2 * rnd(vec2(float(i), 7.)); vec2 m = u - vec2(cos(a), sin(a)) * w; vec2 k = abs(m * vec2(1., 1.2)); float e = mix(length(k), max(k.x, k.y), .65) + (rnd(cell) - .5) * .05; if (e < big) s -= big > .2 ? 1.9 : 1.2; else if (e < big + .045 && m.y > 0.) s += .7; }
    if (r > .94) s -= 1.; c = paint(${P.moon}, clamp(s, 2.4, 7.), 0., q); }
  vec4 b = shafts(p, q); c = mix(c, min(vec3(1.), c + b.rgb * .75), b.a * .55);
  o = vec4(c, 1.);
}`;

// all of it together: every pixel of the picture stays sharp, whatever size it is shown at
const lay = `#version 300 es
precision highp float; uniform sampler2D uSky, uFar, uNear; uniform vec2 uGrid, uOut; uniform vec3 uSlide; uniform vec4 uFlash; out vec4 o;
vec4 pick(sampler2D t, vec2 g){ vec2 a = g - .5, i = floor(a), k = clamp((a - i - .5) / (fwidth(g) + 1e-5) + .5, 0., 1.), uv = (i + k + .5) / vec2(textureSize(t, 0)); return texture(t, vec2(uv.x, 1. - uv.y)); }
void main(){
  vec2 g = vec2(gl_FragCoord.x, uOut.y - gl_FragCoord.y) / uOut * uGrid; vec2 e = vec2(${EDGE}., 0.);
  vec3 c = pick(uSky, g + e).rgb; vec4 f = pick(uFar, g + e + vec2(uSlide.x, 0.)); c = mix(c, f.rgb / max(f.a, .001), f.a);
  vec4 n = pick(uNear, g + e + uSlide.yz); c = mix(c, n.rgb / max(n.a, .001), n.a);
  o = vec4(c + uFlash.rgb * uFlash.a, 1.);
}`;

export async function painter(canvas, { keep }) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: keep,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const build = (text) => {
    const program = gl.createProgram(),
      shaders = [];
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, quad],
      [gl.FRAGMENT_SHADER, text],
    ]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      shaders.push(shader);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    const where = new Map();
    return {
      program,
      shaders,
      at: (name) =>
        where.has(name) ? where.get(name) : where.set(name, gl.getUniformLocation(program, name)).get(name),
    };
  };
  const [LIT, SKY, LAY] = [lit, heaven, lay].map(build);
  const programs = [LIT, SKY, LAY];
  await prepared(
    gl,
    programs.map(({ program }) => program),
  );
  for (const { program: p, shaders } of programs) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(p) || 'The village could not be drawn');
    for (const shader of shaders) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    shaders.length = 0;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (soft = false) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR : gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, soft ? gl.LINEAR : gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const fill = (t, { w, h, px }) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  };
  // only a part of a sheet has changed
  const patch = (t, { w, px }, [x0, y0, x1, y1]) => {
    if (x1 <= x0 || y1 <= y0) return;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, w);
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (const k of [gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS]) gl.pixelStorei(k, 0);
  };

  const T = {
    chart: texture(),
    sky: texture(),
    far: texture(),
    main: texture(),
    over: texture(),
    map: texture(true),
  };
  fill(T.chart, { w: STEPS, h: NAMES.length, px: chart() });
  const out = [0, 1, 2].map(() => ({ t: texture(true), f: gl.createFramebuffer() }));
  let [w, h] = [0, 0];

  let grid = [1, 1];
  const size = (frame) => {
    [w, h] = [frame.W + EDGE * 2, frame.H];
    grid = [frame.wide, frame.high];
    for (const { t, f } of out) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    }
  };
  const use = (program, units) => {
    gl.useProgram(program.program);
    units.forEach(([name, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(program.at(name), i);
    });
    gl.activeTexture(gl.TEXTURE0);
  };
  const into = (i, program, scene) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, out[i].f);
    gl.viewport(0, 0, w, h);
    gl.uniform1f(program.at('uT'), scene.t);
    gl.uniform2f(program.at('uSize'), w, h);
    gl.uniform1f(program.at('uAwake'), scene.awake);
    gl.uniform4f(
      program.at('uWords'),
      scene.words[0] + EDGE,
      scene.words[1],
      scene.words[2] + EDGE,
      scene.words[3],
    );
    gl.uniform1f(program.at('uHush'), scene.words[4]);
    gl.uniform3f(program.at('uMoon'), scene.moon[0] + EDGE, scene.moon[1], scene.moon[2]);
  };
  const shafts = (program, beams, dx, dy) => {
    const [from, to] = [new Float32Array(BEAMS * 4), new Float32Array(BEAMS * 4)];
    beams.slice(0, BEAMS).forEach((b, i) => {
      from.set([b.x + dx, b.y - dy, Math.cos(b.way), Math.sin(b.way)], i * 4);
      to.set([b.long, b.wide, b.open, b.power], i * 4);
    });
    gl.uniform4fv(program.at('uBeam'), from);
    gl.uniform4fv(program.at('uBeamTo'), to);
  };
  const go = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  // scene: { t, awake, dawn, cam, far, lift, words, moon, beams, moving, flash }
  const draw = (scene) => {
    const near = Math.floor(scene.cam);
    const far = Math.floor(scene.far);
    use(SKY, [
      ['uSheet', T.sky],
      ['uChart', T.chart],
    ]);
    into(0, SKY, scene);
    gl.uniform1f(SKY.at('uDawn'), scene.dawn);
    shafts(SKY, scene.beams, EDGE - scene.cam, scene.lift);
    go();
    for (const [i, sheet, at, wrap] of [
      [1, T.far, far, 1],
      [2, T.main, near, 0],
    ]) {
      use(LIT, [
        ['uSheet', sheet],
        ['uOver', T.over],
        ['uMap', T.map],
        ['uChart', T.chart],
      ]);
      into(i, LIT, scene);
      gl.uniform2i(LIT.at('uAt'), at - EDGE, 0);
      gl.uniform1f(LIT.at('uWrap'), wrap);
      const [lamps, cool] = [new Float32Array(MOVING * 4), new Float32Array(MOVING)];
      if (!wrap) shafts(LIT, scene.beams, 0, 0);
      if (!wrap)
        scene.moving.slice(0, MOVING).forEach((l, k) => {
          lamps.set([l.x, l.y, l.reach, l.power], k * 4);
          cool[k] = l.cool || 0;
        });
      gl.uniform4fv(LIT.at('uLamp'), lamps);
      gl.uniform1fv(LIT.at('uCool'), cool);
      go();
    }
    use(LAY, [
      ['uSky', out[0].t],
      ['uFar', out[1].t],
      ['uNear', out[2].t],
    ]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(LAY.at('uGrid'), ...grid);
    gl.uniform2f(LAY.at('uOut'), canvas.width, canvas.height);
    gl.uniform3f(LAY.at('uSlide'), scene.far - far, scene.cam - near, scene.lift);
    gl.uniform4f(LAY.at('uFlash'), ...scene.flash);
    go();
  };
  let kept;
  return {
    size,
    draw,
    load(all) {
      kept = all;
      for (const name of ['sky', 'far', 'main', 'map']) fill(T[name], all[name]);
    },
    over: (sheet) => fill(T.over, sheet),
    changed: (box) => patch(T.main, kept.main, box),
    lit: (box) => patch(T.map, kept.map, box),
    lost: () => gl.isContextLost(),
  };
}
