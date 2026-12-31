/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cut face of a box of sand, with everything that is hollow in it and the iron that runs in. One square for each box, and
// one look at a few small pictures for each dot: how far it is to the edge (hollow.js), when the iron comes (flood.js), the
// grain of the sand and the skin of the iron (tiles.js), and the light (light.js).
//
// The same iron without its sand is the casting in the end: `bare`.
import { FRAG, HOT, LIGHT, VERT, out } from './glsl.js';
import { flood } from './flood.js';
import { hollow } from './hollow.js';

const FACE = `${VERT}
in vec2 at;
uniform vec4 box; // of the sheet: left, low, width, height
uniform vec4 put[3];
out vec2 q;
out vec3 p;
void main() {
  q = box.xy + at * box.zw;
  vec4 h = vec4(q, 0.0, 1.0);
  p = vec3(dot(put[0], h), dot(put[1], h), dot(put[2], h));
  gl_Position = seen(p);
}`;
// How hot the iron is at a place, and how much of a skin it has. Thin parts cool first, the edges of the mould before the
// middle, and where the stream goes on it stays as it came
const METAL = `
uniform sampler2D cut, run, mark, crust;
uniform vec4 box;
uniform vec4 clock; // seconds since it was opened, how fast it cools, how strongly it still runs, how cold it gets in the end
uniform vec3 plug; // the plug at the lower end: seconds since it was pulled, below which height it is, and when the iron stood there
uniform float px, time;
float since(vec2 at, float t) { return at.y < plug.y ? plug.x - t + plug.z : clock.x - t; }
vec4 metal(vec2 at, float deep, vec4 r, vec2 m) {
  float age = since(at, r.x), thick = min(max(deep, 0.0) / px, 15.0);
  float t = mix(clock.w, 1.06, 1.0 / (1.0 + max(age, 0.0) * clock.y / (0.6 + thick * 0.17) * 0.17));
  t = max(t, r.y * clock.z * 0.97);
  t = mix(t, 1.05, min(m.x, 1.0));
  return vec4(t, 1.0 - smoothstep(0.62, 0.94, t), age, thick);
}
`;
const SAND = (bare, fine) => `${FRAG}
in vec2 q;
in vec3 p;
out vec4 o;
${HOT}${LIGHT}${METAL}${out(fine)}
uniform sampler2D sand;
uniform vec4 calm[4]; // where words stand: left, low, right, high. The sand is smoothed there, and lies in the shade
uniform vec2 deepest; // how deep the hollows are, and how thick the casting is
uniform vec3 heap; // sand that lies loose: how high it is heaped, where, and how broad
uniform float gone; // how much of the sand has fallen off already
uniform vec3 turned[3]; // which way the casting's own right, up and front look
vec2 slope(float d) {
  vec2 g = vec2(dFdx(d), dFdy(d));
  return g / max(length(g), 1e-4);
}
vec3 iron(vec2 at, float deep, vec2 g, vec4 r, vec2 m, vec3 view, Glow q1) {
  vec4 e = metal(at, deep, r, m);
  vec4 c = texture(crust, at / (150.0 * px)), n = texture(crust, (at - r.zw * vec2(1, -1) * time * 46.0 * px) / (92.0 * px) + 0.37);
  // plates of skin, and the light that comes up between them
  float line = mix(0.5, 0.12, e.y), plate = smoothstep(line * 0.25, line + 0.1, c.r), jump = smoothstep(0.25, 0.8, m.x * 1.7 - c.g * 0.6);
  float t = e.x - e.y * plate * (1.0 - jump) * (0.13 + 0.2 * c.g) + (n.a - 0.5) * 0.34 * (1.0 - e.y * 0.8) * (0.4 + r.y) + (n.b - 0.5) * 0.12;
  t -= exp(-e.w * 0.5) * 0.2 * smoothstep(0.0, 1.6, e.z);
  t += exp(-e.z * 5.0) * 0.12;
  vec3 col = hot(t);
  // the skin itself is black iron, and shines a little where it bulges
  float bulge = exp(-e.w * 0.24);
  vec3 nn = normalize(vec3(g * bulge * 1.5 + (c.b - 0.5) * vec2(dFdx(c.r), dFdy(c.r)) * 9.0 - slope(c.r) * (1.0 - plate) * 0.4, 1.0));
  vec3 l = lit(q1, nn, 6.0, px);
  vec2 back = reflect(view, nn).xy;
  l += texture(mid, spot(p.xy + back * 46.0 * px)).rgb * scale.x * 0.5;
  col += l * vec3(0.05, 0.045, 0.05) * e.y + cold * 0.1 * max(nn.y, 0.0) * e.y;
  col *= 1.0 - m.y * 0.35 * smoothstep(0.2, 0.9, m.y);
  return col;
}
void main() {
  vec2 uv = (q - box.xy) / box.zw, at = vec2(uv.x, 1.0 - uv.y);
  float d = texture(cut, at).r, w = max(fwidth(d), 1e-3);
  vec3 view = normalize(p - eye);
  vec2 lean = view.xy / -view.z;
  vec4 r = texture(run, at);
  vec2 m = texture(mark, at).rg, g = slope(d);
  Glow q1 = glow(p.xy);
${
  bare
    ? `
  // A thick piece of iron, seen a little from the side
  vec3 v = vec3(dot(view, turned[0]), dot(view, turned[1]), dot(view, turned[2]));
  lean = v.xy / -v.z;
  float hit = smoothstep(w * 0.7, -w * 0.7, d);
  vec3 c = iron(q, -d, g, r, m, view, q1);
  // its side: along the look into the depth, each time as far as the next edge is away
  float side = 0.0, z = 0.0, e = d, long1 = max(length(lean), 0.02);
  if (hit < 1.0 && d < deepest.y * long1 + w) {
    for (int i = 0; i < STEPS; i++) {
      z = min(z + max(e, 0.6 * w) / long1, deepest.y);
      e = texture(cut, at + vec2(lean.x, -lean.y) * z / box.zw).r;
      side = max(side, smoothstep(w * 0.7, -w * 0.7, e));
      if (side > 0.99 || z >= deepest.y) break;
    }
  }
  float all = max(hit, side), deep = z / deepest.y;
  if (all > hit) {
    vec4 e = metal(q, 5.0 * px, r, m);
    vec3 wall = hot(e.x - 0.13 - deep * 0.16 + (texture(crust, q / (90.0 * px) + z * 0.004).b - 0.5) * 0.1) * (1.0 - deep * 0.55) + lit(q1, vec3(g, 0.2), 10.0, px) * 0.05 + cold * 0.2 * max(g.y, 0.0);
    c = mix(wall, c, hit / max(all, 1e-3));
  }
  // the sand that still sticks to it
  if (gone < 1.0) {
    vec4 a = texture(sand, q / (190.0 * px)), b = texture(sand, q / (61.0 * px) + 0.31);
    float n = texture(crust, q / (240.0 * px)).a * 0.6 + a.b * 0.4, edge = min(min(uv.x, 1.0 - uv.x) * box.z, min(uv.y, 1.0 - uv.y) * box.w) / px;
    float keep = min(n + uv.y * 0.3 - gone * 1.5 + 0.06, (edge - 5.0 + (n - 0.5) * 60.0) * 0.02), f = max(fwidth(keep), 0.004), on = smoothstep(-f, f, keep);
    vec2 break1 = slope(keep) * smoothstep(0.09, 0.0, keep);
    vec3 nn = normalize(vec3((a.rg - 0.5) * 1.5 + (b.rg - 0.5) * 1.1 - break1 * 1.6, 1.0));
    vec3 grit = mix(vec3(0.105, 0.075, 0.062), vec3(0.21, 0.145, 0.105), a.b) * (0.62 + 0.55 * b.a);
    vec3 dirt = grit * (lit(q1, nn, -3.0, px) + cold * (1.6 + 2.5 * max(nn.y, 0.0)));
    // it is thin over the iron, and the iron shines through where it splits
    float split = texture(crust, q / (170.0 * px) + 0.2).r;
    float ember = smoothstep(2.0 * px, -16.0 * px, d);
    float glow = texture(crust, q / (240.0 * px)).a * 0.6 + texture(crust, q / (88.0 * px) + 0.5).b * 0.4;
    dirt += hot(0.36 + 0.14 * glow + 0.04 * sin(time * 1.3 + glow * 19.0)) * ember * (0.25 + 0.9 * smoothstep(0.3, 0.75, glow)) * (0.75 + 0.5 * b.a);
    dirt += hot(0.74) * smoothstep(0.05 + 0.10 * gone, 0.0, split) * smoothstep(8.0 * px, -6.0 * px, d) * (0.12 + smoothstep(0.0, 0.25, gone)) * 0.7;
    c = mix(c * all, dirt, on);
    all = mix(all, 1.0, on);
    c /= max(all, 1e-3);
  }
  c += air(q1) * all;
  o = give(c, all);`
    : `
  vec4 a = texture(sand, q / (290.0 * px)), b = texture(sand, q / (93.0 * px) + 0.31);
  float crest = 99.0;
  if (heap.x > 0.0) {
    float x = (uv.x - heap.y) / heap.z, f = exp(-x * x);
    crest = (box.y + box.w - heap.x * (1.0 - f) - q.y) / px + (a.b - 0.5) * 9.0 - 7.0;
    if (crest < 0.0) discard;
    g = normalize(vec2(-2.0 * x * f * heap.x / (heap.z * box.z), -1.0));
  }
  float still = 0.0;
  for (int i = 0; i < 4; i++) {
    // a flat place with round corners, swept by hand: its rim is nowhere quite straight
    vec2 mid = (calm[i].xy + calm[i].zw) * 0.5, much = (calm[i].zw - calm[i].xy) * 0.5, e = (abs(q - mid) - much) / px + 10.0;
    float k = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 10.0 + (b.b - 0.5) * 9.0 + (a.b - 0.5) * 14.0;
    still = max(still, smoothstep(30.0, -6.0, k));
  }
  float lip = max(smoothstep(6.5 * px, 0.0, d), smoothstep(26.0, 0.0, crest)), edge = smoothstep(-0.6, 0.6, d / w);
  // which way the sand looks here: every grain, the rounded edge of a mould, and what the trowel left
  vec2 s = ((a.rg - 0.5) * 1.5 + (b.rg - 0.5) * 1.1) * (1.0 - still * 0.72) - g * lip * 1.3;
  vec3 n = normalize(vec3(s, 1.0));
  float layer = 0.5 + 0.5 * sin((q.y + (a.b - 0.5) * 42.0 * px) / (19.0 * px) + b.b * 2.0);
  vec3 grit = mix(vec3(0.105, 0.075, 0.062), vec3(0.21, 0.145, 0.105), a.b * 0.75 + layer * 0.25) * (0.62 + 0.55 * b.a);
  vec3 l = lit(q1, n, -3.0, px) + q1.t * (0.2 + lip * 0.9) * max(dot(n, normalize(vec3(-g, 0.5))), 0.0);
  // words need calm behind them, and never more light than they can stand
  l *= 1.0 - still * 0.34;
  l /= 1.0 + still * max(max(l.r, l.g), l.b) * 0.6;
  vec3 c = grit * l;
  c += l * l * step(0.93, b.a) * step(0.6, a.a) * 0.05 * (1.0 - still); // a grain that looks at you
  c += cold * grit * (1.6 + 2.5 * max(n.y, 0.0));
  c *= 0.55 + 0.45 * smoothstep(-0.2, 0.5, a.b + 0.2);
  // an empty mould: the way down to its floor
  if (edge < 1.0) {
    // it sloshes as it rises
    float age = since(q, r.x) + (texture(crust, vec2(q.x, q.y * 0.3) / (150.0 * px) + time * vec2(0.13, 0.21)).b - 0.5) * 0.16 * smoothstep(0.0, -5.0 * px, d), full = d < 1.5 * w ? clamp(age / max(fwidth(age), 4e-3) + 0.5, 0.0, 1.0) : 0.0;
    vec3 inside = vec3(0);
    if (full < 1.0) {
      vec2 low = at + vec2(lean.x, -lean.y) * deepest.x / box.zw;
      float e = texture(cut, low).r, floor1 = smoothstep(1.5, -1.5, e / px);
      vec3 wall = normalize(vec3(-g * 1.4, 0.35));
      inside = grit * mix(lit(q1, wall, -14.0, px) * 0.8 + cold * (0.4 + 1.2 * max(-g.y, 0.0)), lit(q1, n, -deepest.x, px) * 0.3 + cold * 0.35, floor1) * (0.45 + 0.4 * smoothstep(0.0, 14.0, d / px + 14.0));
    }
    if (full > 0.0) inside = mix(inside, iron(q, -d, g, r, m, view, q1), full);
    c = mix(inside, c, edge);
  }
  c += air(q1) * (1.0 - still * 0.55);
  o = give(c, 1.0);`
}
}`;
// the same, small, and only what shines
const SHINE = `${FRAG}
in vec2 q;
in vec3 p;
out vec4 o;
${HOT}${METAL}
uniform float share, gone;
void main() {
  vec2 uv = (q - box.xy) / box.zw, at = vec2(uv.x, 1.0 - uv.y);
  float d = texture(cut, at).r;
  vec4 r = texture(run, at);
  vec2 m = texture(mark, at).rg;
  vec4 e = metal(q, -d, r, m);
  float full = smoothstep(2.0 * px, -2.0 * px, d) * step(0.0, e.z);
  if (gone < 1.0) full *= smoothstep(0.03, -0.03, texture(crust, q / (240.0 * px)).a * 0.6 + 0.2 + uv.y * 0.3 - gone * 1.5 + 0.06);
  o = vec4(hot(e.x - e.y * 0.14 + exp(-max(e.z, 0.0) * 3.0) * 0.06) * WARM * full * share, 1.0) * step(0.01, full);
}`;

const FLAT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  CELL = 5; // px between two places that a blow can hit

export function sand(kit, { fine, dots, cell }) {
  const { gl } = kit;
  const names = ['at'],
    face = kit.program(SAND(false, fine), FACE, names),
    bare = kit.program(SAND(true, fine).replaceAll('STEPS', fine ? '12' : '6'), FACE, names),
    shine = kit.program(SHINE, FACE, names);
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function picture(old, w, h, inner, outer, kind, data) {
    const t = old ?? kit.texture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, outer, kind, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    return t;
  }
  // x, y: the left upper corner on the page. regions: [{ draw, from, to, secs, lag }], in the order in which they fill
  function* bed({ x, y, w, h, regions, also, px, old }) {
    const grid = cell * px,
      gw = Math.ceil(w / grid),
      gh = Math.ceil(h / grid),
      map = new Uint8Array(gw * gh);
    const c = Object.assign(document.createElement('canvas'), { width: gw, height: gh }).getContext('2d', { willReadFrequently: true }); // prettier-ignore
    c.lineCap = c.lineJoin = 'round';
    for (const [i, r] of regions.entries()) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, gw, gh);
      c.scale(gw / w, gh / h);
      r.draw(c);
      const { data } = c.getImageData(0, 0, gw, gh);
      for (let k = 0; k < map.length; k++) if (!map[k] && data[k * 4 + 3] > 96) map[k] = i + 1;
      yield;
    }
    const at = ([a, b]) => [(a / w) * gw, (b / h) * gh];
    const times = yield* flood(
      { w: gw, h: gh, map },
      regions.map((r) => ({ ...r, from: at(r.from), to: r.to && at(r.to), via: r.via?.map(at) })),
    );
    const cut = yield* hollow((c) => (regions.forEach((r) => r.draw(c)), also?.(c)), w, h, dots);
    const mw = Math.ceil(w / (CELL * px)),
      mh = Math.ceil(h / (CELL * px));
    return Object.assign(old ?? {}, {
      x,
      y,
      w,
      h,
      px,
      secs: times.secs,
      cut: picture(old?.cut, cut.w, cut.h, gl.R16F, gl.RED, gl.FLOAT, cut.data),
      run: picture(old?.run, gw, gh, gl.RGBA16F, gl.RGBA, gl.FLOAT, times.data),
      // where somebody hit it: how hot it is from that, and the dent that stays
      hits: { w: mw, h: mh, heat: new Float32Array(mw * mh), bytes: new Uint8Array(mw * mh * 2), warm: 0 },
      mark: picture(old?.mark, mw, mh, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(mw * mh * 2)),
      depth: cut.data,
      dots: [cut.w, cut.h],
      times: times.data,
      cells: [gw, gh],
    });
  }
  // only the part of the window that a sheet can cover is touched
  function cut1(b, { rows, view }) {
    const [vw, vh] = view,
      p = b.put ?? FLAT;
    let [x0, y0, x1, y1] = [1, 1, -1, -1];
    for (const x of [b.x, b.x + b.w])
      for (const y of [-b.y, -b.y - b.h]) {
        const q = [0, 4, 8].map((i) => p[i] * x + p[i + 1] * y + p[i + 3]),
          [X, Y, , Z] = [0, 4, 8, 12].map(
            (i) => rows[i] * q[0] + rows[i + 1] * q[1] + rows[i + 2] * q[2] + rows[i + 3],
          );
        [x0, y0, x1, y1] = [
          Math.min(x0, X / Z),
          Math.min(y0, Y / Z),
          Math.max(x1, X / Z),
          Math.max(y1, Y / Z),
        ];
      }
    const more = b.bare ? 14 * b.px : 1,
      at = (v, n, by) => Math.max(0, Math.min(n, Math.round((v * 0.5 + 0.5) * n + by * more)));
    const [l, r, d, u] = [at(x0, vw, -1), at(x1, vw, 1), at(y0, vh, -1), at(y1, vh, 1)];
    if (r <= l || u <= d) return false;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(l, d, r - l, u - d);
    return true;
  }
  const values = (b) => ({
    box: [b.x, -b.y - b.h, b.w, b.h],
    cut: b.cut,
    run: b.run,
    mark: b.mark,
    clock: b.clock,
    plug: [b.plug ?? -1, b.gate ?? -1e6, b.secs],
    px: b.px,
    put: b.put ?? FLAT,
    turned: b.turned ?? [1, 0, 0, 0, 1, 0, 0, 0, 1],
    gone: b.gone ?? 1,
    heap: b.heap ?? [0, 0.5, 1],
  });
  return {
    bed,
    draw(b, common) {
      if (!cut1(b, common)) return;
      gl.bindVertexArray(quad);
      kit.use(b.bare ? bare : face, { ...common, ...values(b), calm: b.calm, deepest: b.deepest });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
    },
    shine(b, common) {
      if (!cut1(b, common)) return;
      gl.bindVertexArray(quad);
      kit.use(shine, { ...common, ...values(b), share: b.share ?? 1 });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
    },
    // how far a place on the page is inside the iron of this box, or below zero
    inside(b, x, y) {
      const u = Math.floor(((x - b.x) / b.w) * b.dots[0]),
        v = Math.floor(((y - b.y) / b.h) * b.dots[1]);
      if (u < 0 || v < 0 || u >= b.dots[0] || v >= b.dots[1]) return -99;
      return -b.depth[v * b.dots[0] + u];
    },
    // when the iron is there
    when(b, x, y) {
      const u = Math.floor(((x - b.x) / b.w) * b.cells[0]),
        v = Math.floor(((y - b.y) / b.h) * b.cells[1]);
      return u < 0 || v < 0 || u >= b.cells[0] || v >= b.cells[1] ? 1e4 : b.times[(v * b.cells[0] + u) * 4];
    },
    hit(b, x, y, reach, power = 1, dent = 1) {
      const { w, h, heat, bytes } = b.hits,
        k = CELL * b.px,
        [cx, cy] = [(x - b.x) / k, (y - b.y) / k],
        r = reach / k;
      for (let j = Math.max(0, Math.floor(cy - r)); j <= Math.min(h - 1, cy + r); j++)
        for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(w - 1, cx + r); i++) {
          const q = 1 - Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / r;
          if (q <= 0) continue;
          heat[j * w + i] = Math.max(heat[j * w + i], Math.min(1.6, q * 2 * power));
          bytes[(j * w + i) * 2 + 1] = Math.max(bytes[(j * w + i) * 2 + 1], 255 * Math.min(1, q * 1.5) * Math.min(1, power) * dent); // prettier-ignore
        }
      b.hits.warm = 9;
    },
    // the dents of one box, in another: rects are pairs of [x, y, w, h], each in px of its own box
    copy(from, to, rects) {
      const [k, q] = [CELL * from.px, CELL * to.px];
      for (const [a, b] of rects)
        for (let j = Math.max(0, Math.floor(b[1] / q)); j < Math.min(to.hits.h, (b[1] + b[3]) / q); j++)
          for (let i = Math.max(0, Math.floor(b[0] / q)); i < Math.min(to.hits.w, (b[0] + b[2]) / q); i++) {
            const x = Math.floor((a[0] + (((i + 0.5) * q - b[0]) / b[2]) * a[2]) / k),
              y = Math.floor((a[1] + (((j + 0.5) * q - b[1]) / b[3]) * a[3]) / k);
            if (x < 0 || y < 0 || x >= from.hits.w || y >= from.hits.h) continue;
            to.hits.bytes[(j * to.hits.w + i) * 2 + 1] = from.hits.bytes[(y * from.hits.w + x) * 2 + 1];
          }
      to.hits.warm = Math.max(to.hits.warm, 0.1);
    },
    // what was hit cools down again
    step(b, dt) {
      if (!(b.hits.warm > 0)) return false;
      b.hits.warm -= dt;
      const { w, h, heat, bytes } = b.hits,
        k = Math.exp(-dt / 2.4);
      for (let i = 0; i < heat.length; i++)
        bytes[i * 2] = Math.min(255, (heat[i] = heat[i] * k - dt * 0.004) * 160);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, b.mark);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RG, gl.UNSIGNED_BYTE, bytes);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      return true;
    },
  };
}
