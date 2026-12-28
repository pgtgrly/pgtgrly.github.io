/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the whole sheet adds up to: a cat, looking at you. Colours here are not colours: they say how dark, how red and how green the doodles are (red and green together mean black).
import { gl, Program, picture, square } from './gl.js';
import { SW, SH, CX, CY } from './sheet.js';
import { rng, TAU, mix } from '../kit/shape.js';
export const eyes = () => [
    [CX - 455, CY + 912],
    [CX + 455, CY + 912],
  ],
  nose = () => [CX, CY + 1318],
  mouth = () => [CX, CY + 1520],
  tip = () => [CX - 1010, CY + 1318]; // where things are on the sheet
const D = (t, g = 0, b = 0, a = 1) =>
  `rgba(${Math.round(t * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
const C = (c, a = 1) => D(c[0], c[1], c[2], a); // the same, from a list
const board = (k) => {
  const w = SW,
    h = SH,
    c = document.createElement('canvas');
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const x = c.getContext('2d');
  x.scale(k, k);
  x.translate(0, CY);
  x.lineCap = x.lineJoin = 'round';
  return x;
};
const curve = (x, p, shut, more) => {
  const n = p.length,
    m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!more) x.beginPath();
  if (shut) {
    x.moveTo(...m(p[n - 1], p[0]));
    for (let i = 0; i < n; i++) x.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n]));
    x.closePath();
  } else {
    x.moveTo(...p[0]);
    for (let i = 1; i < n - 1; i++)
      x.quadraticCurveTo(...p[i], ...(i === n - 2 ? p[n - 1] : m(p[i], p[i + 1])));
  }
};
const glow = (x, cx, cy, rx, ry, col, a, turn = 0, hard = 0) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  x.scale(rx, ry);
  const g = x.createRadialGradient(0, 0, hard, 0, 0, 1);
  g.addColorStop(0, C(col, a));
  g.addColorStop(1, C(col, 0));
  x.fillStyle = g;
  x.beginPath();
  x.arc(0, 0, 1, 0, TAU);
  x.fill();
  x.restore();
};
const both = (f) => {
  f(1);
  f(-1);
}; // left and right of the middle

// under the fur: where it is light, dark, striped; and, on its own, where there is fur at all
const HEAD = [
    [-330, 400],
    [-640, 540],
    [-880, 820],
    [-985, 1150],
    [-900, 1470],
    [-620, 1720],
    [-280, 1810],
    [0, 1826],
    [280, 1810],
    [620, 1720],
    [900, 1470],
    [985, 1150],
    [880, 820],
    [640, 540],
    [330, 400],
    [0, 366],
  ],
  EAR = [
    [900, 760],
    [905, 330],
    [800, 40],
    [760, 46],
    [520, 190],
    [230, 470],
    [420, 700],
  ],
  BODY = [
    [-1010, 2900],
    [-900, 1900],
    [-600, 1520],
    [0, 1420],
    [600, 1520],
    [900, 1900],
    [1010, 2900],
  ];
function under() {
  const x = board(0.25),
    m = board(0.125),
    X = (q) => CX + q,
    at = (p, s = 1) => p.map((q) => [CX + q[0] * s, q[1]]);
  x.fillStyle = D(0.1);
  x.fillRect(0, -CY, SW, SH);
  m.fillStyle = '#000';
  m.fillRect(0, -CY, SW, SH);
  m.fillStyle = '#fff';
  const all = [at(BODY).reverse(), at(EAR), at(EAR, -1).reverse(), at(HEAD)];
  for (const p of all) {
    curve(m, p, 1);
    m.fill();
  }
  x.save();
  x.beginPath();
  for (const p of all) curve(x, p, 1, 1);
  x.clip();
  const soft = (p, w, col, a) => {
    for (let i = 0; i < 5; i++) {
      x.strokeStyle = C(col, a / 3);
      x.lineWidth = w * (1.7 - i * 0.28);
      curve(x, p);
      x.stroke();
    }
  };
  // shoulders and chest
  x.fillStyle = D(0.5, 0.1);
  curve(x, at(BODY), 1);
  x.fill();
  glow(x, CX, 2060, 430, 470, [0.1, 0.1], 0.97, 0, 0.35);
  both((s) => {
    for (let i = 0; i < 5; i++)
      soft(
        [
          [X(s * (420 + i * 60)), 1760 + i * 130],
          [X(s * (640 + i * 60)), 1730 + i * 135],
          [X(s * (900 + i * 40)), 1840 + i * 135],
        ],
        46,
        [0.9, 0.34],
        0.9,
      );
  });
  // ears
  both((s) => {
    x.fillStyle = D(0.56, 0.08);
    curve(x, at(EAR, s), 1);
    x.fill();
    x.fillStyle = D(0.36, 0.78);
    curve(
      x,
      at(
        [
          [800, 640],
          [800, 330],
          [745, 170],
          [600, 290],
          [440, 480],
          [620, 640],
        ],
        s,
      ),
      1,
    );
    x.fill();
    glow(x, X(s * 640), 540, 190, 250, [0.86, 0.5], 0.8, s * -0.5);
  });
  // the head
  x.fillStyle = D(0.44, 0.06);
  curve(x, at(HEAD), 1);
  x.fill();
  both((s) => {
    glow(x, X(s * 860), 1240, 250, 520, [0.68, 0.3], 0.75, s * -0.12);
    glow(x, X(s * 470), 1215, 430, 210, [0.16, 0.2], 0.9, s * 0.16);
    glow(x, X(s * 160), 700, 160, 330, [0.2, 0.2], 0.75, s * -0.2);
    glow(x, X(s * 700), 1430, 240, 190, [0.42, 0.85], 0.55);
  });
  glow(x, CX, 1050, 110, 380, [0.36, 0.5], 0.7);
  glow(x, CX, 1800, 640, 150, [0.84, 0.4], 0.85);
  // stripes
  const k = [0.93, 0.34],
    a = 0.97;
  both((s) => {
    soft(
      at(
        [
          [60, 380],
          [82, 560],
          [70, 790],
        ],
        s,
      ),
      40,
      k,
      a,
    );
    soft(
      at(
        [
          [205, 400],
          [222, 520],
          [205, 660],
        ],
        s,
      ),
      50,
      k,
      a,
    );
    soft(
      at(
        [
          [380, 450],
          [362, 540],
          [330, 604],
        ],
        s,
      ),
      50,
      k,
      a,
    );
    soft(
      at(
        [
          [330, 604],
          [500, 560],
          [650, 606],
        ],
        s,
      ),
      32,
      k,
      0.8,
    );
    for (let i = 0; i < 4; i++)
      soft(
        at(
          [
            [930 - i * 14, 900 + i * 150],
            [800 - i * 20, 960 + i * 142],
            [650 - i * 55, 985 + i * 150],
          ],
          s,
        ),
        44 - i * 4,
        k,
        a,
      );
    soft(
      at(
        [
          [745, 880],
          [860, 800],
          [900, 740],
        ],
        s,
      ),
      32,
      k,
      a,
    );
  });
  soft(
    at([
      [0, 366],
      [4, 500],
      [0, 660],
    ]),
    34,
    k,
    0.9,
  );
  // muzzle and chin
  both((s) => glow(x, X(s * 165), 1500, 330, 215, [0.04, 0.5], 1, 0, 0.6));
  glow(x, CX, 1690, 230, 130, [0.05, 0.4], 1, 0, 0.45);
  glow(x, CX, 1240, 130, 170, [0.2, 0.45], 0.85);
  x.restore();
  return [x.canvas, m.canvas];
}
// over the fur: eyes, nose, mouth, whiskers. white is [half width, half height] of the white spots in the eyes, in squares
function over(white) {
  const x = board(SW > 3000 ? 0.7 : 0.75),
    r = rng(7),
    X = (q) => CX + q,
    up = (p) => [p[0], p[1] - CY];
  eyes()
    .map(up)
    .forEach(([cx, cy], n) => {
      const s = n ? 1 : -1,
        P = (q) => q.map((p) => [cx + p[0] * s, cy + p[1]]),
        eye = P([
          [-330, 92],
          [-238, -120],
          [-60, -256],
          [120, -262],
          [268, -168],
          [348, -20],
          [262, 170],
          [80, 262],
          [-120, 244],
          [-262, 172],
        ]);
      curve(x, eye, 1);
      x.strokeStyle = D(0.97, 1, 1);
      x.lineWidth = 26;
      x.stroke();
      for (let i = 0; i < 12; i++) {
        x.lineWidth = 60 - i * 3.4;
        curve(
          x,
          eye.slice(0, 6).map((p, j) => [p[0], p[1] - (j % 5 ? 12 - i : 0)]),
        );
        x.stroke();
      }
      x.fillStyle = D(0.34, 0, 1);
      x.fill();
      x.save();
      curve(x, eye, 1);
      x.clip();
      for (let i = 0; i < 900; i++) {
        const a = r() * TAU,
          k = r(),
          u = 190 + k * 60,
          v = u + 40 + r() * 90;
        x.strokeStyle = k < 0.5 ? D(0.1 + r() * 0.2, 0, 1, 0.8) : D(0.5 + r() * 0.35, 0, 1, 0.7);
        x.lineWidth = 2.5 + r() * 5;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * u, cy + Math.sin(a) * u);
        x.lineTo(cx + Math.cos(a + 0.05) * v, cy + Math.sin(a + 0.05) * v);
        x.stroke();
      }
      glow(x, cx, cy - 250, 420, 190, [0.92, 0.8, 1], 0.9);
      x.fillStyle = D(1, 1, 1);
      x.beginPath();
      x.ellipse(cx, cy + 4, 212, 226, 0, 0, TAU);
      x.fill();
      x.restore();
      // the white spots, with a picture in each
      x.fillStyle = D(0.1);
      const [w, h] = white;
      curve(
        x,
        Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * TAU,
            c = Math.cos(a),
            t = Math.sin(a),
            k = (Math.abs(c) ** 3.2 + Math.abs(t) ** 3.2) ** (-1 / 3.2);
          return [cx + c * k * w * 1.03, cy - 46 + t * k * h * 1.03];
        }),
        1,
      );
      x.fill();
      x.beginPath();
      x.ellipse(cx + s * 96, cy + 132, 38, 30, 0.5 * s, 0, TAU);
      x.fill();
      x.strokeStyle = D(0.98, 1, 1);
      for (const [p, w] of [
        [
          [
            [-318, 96],
            [-360, 150],
            [-384, 168],
          ],
          30,
        ],
        [
          [
            [300, -128],
            [366, -172],
            [420, -236],
          ],
          26,
        ],
      ]) {
        x.lineWidth = w;
        curve(x, P(p));
        x.stroke();
      }
    });
  const [nx, ny] = up(nose()),
    snout = [
      [nx - 128, ny - 60],
      [nx, ny - 92],
      [nx + 128, ny - 60],
      [nx + 96, ny + 18],
      [nx + 22, ny + 82],
      [nx - 22, ny + 82],
      [nx - 96, ny + 18],
    ];
  curve(x, snout, 1);
  x.fillStyle = D(0.7, 1);
  x.fill();
  x.strokeStyle = D(0.95, 1, 1);
  x.lineWidth = 15;
  x.stroke();
  glow(x, nx - 34, ny - 48, 74, 24, [0.16, 1], 0.9);
  for (const s of [-1, 1]) {
    x.fillStyle = D(1, 1, 1);
    x.beginPath();
    x.ellipse(nx + s * 62, ny + 14, 26, 15, s * -0.5, 0, TAU);
    x.fill();
  }
  x.strokeStyle = D(0.97, 1, 1);
  x.lineWidth = 19;
  curve(x, [
    [nx, ny + 78],
    [nx + 3, ny + 130],
    [nx, ny + 176],
  ]);
  x.stroke();
  for (const s of [-1, 1]) {
    curve(x, [
      [nx, ny + 172],
      [nx + s * 60, ny + 262],
      [nx + s * 190, ny + 262],
      [nx + s * 262, ny + 178],
    ]);
    x.stroke();
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      x.fillStyle = D(0.9, 1, 1);
      x.beginPath();
      x.arc(X(s * (150 + (i % 3) * 66)), 1452 + Math.floor(i / 3) * 42 + (i % 3) * 6, 8, 0, TAU);
      x.fill();
    }
  }
  // whiskers: long lines that run right off the face
  for (const s of [-1, 1])
    for (const [y0, x1, y1, bend] of [
      [1440, 1180, 1190, -70],
      [1462, 1300, 1330, -40],
      [1492, 1290, 1500, 10],
      [1520, 1150, 1660, 40],
    ]) {
      x.beginPath();
      const a = [X(s * 235), y0],
        b = [X(s * x1), y1],
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
      const n = 40,
        pt = (t) => [
          mix(mix(a[0], m[0], t), mix(m[0], b[0], t), t),
          mix(mix(a[1], m[1], t), mix(m[1], b[1], t), t),
        ];
      for (let i = 0; i < n; i++) {
        x.strokeStyle = D(0.94, 0, 0);
        x.lineWidth = mix(13, 5, i / n);
        x.beginPath();
        x.moveTo(...pt(i / n));
        x.lineTo(...pt((i + 1) / n));
        x.stroke();
      }
    }
  return x.canvas;
}

const HAIR_V = `uniform sampler2D uUnder, uFur; uniform vec2 uMid, S; out vec4 vC; out vec2 vQ;
float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){ float id = float(gl_InstanceID); vec2 p = fract(vec2(.5) + id * vec2(.7548776662, .5698402910)) * S; vec3 r = vec3(h1(id * .013 + 1.), h1(id * .017 + 5.), h1(id * .011 + 9.)); vec3 u = textureLod(uUnder, p / S, 0.).rgb;
  vec2 v = p - uMid; float y = v.y + 1200.; float face = 1. - smoothstep(.95, 1.12, length(v * vec2(1., 1.25) / vec2(1000., 900.))); vec2 d = normalize(vec2(v.x * 1.1, v.y + 60.) + .001); if (y < 700.) d = normalize(mix(d, vec2(sign(v.x) * .25, -1.), .45)); if (y > 1800.) d = normalize(vec2(v.x * .0012, 1.));
  float a = (r.x - .5) * .75; d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d; float L = mix(46., 118., r.y) * mix(1.25, .8, smoothstep(700., 200., length(v))), w = mix(3.2, 7.5, r.z);
  float t = float(gl_VertexID >> 1), s = float(gl_VertexID & 1) * 2. - 1.; vec2 n = vec2(-d.y, d.x), q = p + d * L * (t - .3) + n * s * w + n * (r.y - .5) * 16. * t * t; vec3 e = textureLod(uUnder, (p + d * L * .3) / S, 0.).rgb;
  float skin = textureLod(uFur, p / S, 0.).r; vC = vec4(clamp(u.r + (r.x - .46) * mix(.30, .62, smoothstep(.05, .4, u.r)), .02, 1.), u.gb, smoothstep(.4, .6, skin)); vQ = vec2(t, s); vec2 c = q / S * 2. - 1.; gl_Position = vec4(c, 0., 1.); }`;
const HAIR_F = `in vec4 vC; in vec2 vQ; out vec4 col; void main(){ float w = 1. - vQ.x * .8; col = vec4(vC.rgb, vC.a * .72 * smoothstep(w, w * .55, abs(vQ.y)) * smoothstep(1., .75, vQ.x)); }`;
const FLAT_V = `out vec2 vU; void main(){ vU = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(vU * 2. - 1., 0., 1.); }`,
  FLAT_F = `in vec2 vU; uniform sampler2D uP; out vec4 col; void main(){ col = texture(uP, vU); }`;
// The two passes are reused on resize. Compile them with the rest of the sheet.
let flat, hair;
export function pens() {
  flat = new Program(FLAT_V, FLAT_F);
  hair = new Program(HAIR_V, HAIR_F);
}
// The layers of the coat are large on a phone. Once texImage2D has
// consumed a layer, give its backing store back before painting the next.
function plate(canvas, mip) {
  const t = picture(canvas, { mip });
  canvas.width = 0;
  return t;
}
// paints the cat once. row 0 of the picture is the top of the sheet
export function portrait(white, big) {
  const w = big ? 2200 : 1300,
    h = Math.round((w * SH) / SW),
    t = gl.createTexture(),
    f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 9, gl.RGBA8, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.viewport(0, 0, w, h);
  const [u, m] = under(),
    a = plate(u, false),
    c = plate(m, false),
    n = Math.round((SW * SH) / 122);
  gl.disable(gl.BLEND);
  flat.use({ uP: { t: a } });
  square();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  hair.use({ uUnder: { t: a }, uFur: { t: c }, uMid: [CX, CY + 1200], S: [SW, SH] });
  square(n);
  gl.deleteTexture(a);
  gl.deleteTexture(c);
  const b = plate(over(white), true);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  flat.use({ uP: { t: b } });
  square();
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(f);
  gl.deleteTexture(b);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { t };
}
