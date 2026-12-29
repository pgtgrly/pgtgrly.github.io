/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front of the case: gold leaf, breath, and whatever gets pressed against it.
import { gl } from './gl.js';
import { LIGHT } from './paint.js';
// Letters drawn for this glass: tall, thick and thin, with small sharp feet. 100 high, y up.
const foot = (c, x0, x1, y, up, e = 8, h = 3.2, b = 9) => {
  const s = up ? 1 : -1;
  c.moveTo(x0 - e, y);
  c.lineTo(x1 + e, y);
  c.lineTo(x1 + e, y + s * h);
  c.quadraticCurveTo(x1 + 1, y + s * (h + 1), x1, y + s * (h + b));
  c.lineTo(x0, y + s * (h + b));
  c.quadraticCurveTo(x0 - 1, y + s * (h + 1), x0 - e, y + s * h);
  c.closePath();
};
const poly = (c, ...p) => {
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
};
const INK = {
  P(c) {
    poly(c, 13, 0, 41, 0, 41, 100, 13, 100);
    foot(c, 13, 41, 0, 1);
    foot(c, 13, 41, 100, 0, 8);
    c.moveTo(36, 100);
    c.lineTo(58, 100);
    c.bezierCurveTo(88, 100, 101, 90, 101, 72);
    c.bezierCurveTo(101, 53, 86, 43, 57, 43);
    c.lineTo(36, 43);
    c.lineTo(36, 48);
    c.lineTo(52, 48);
    c.bezierCurveTo(66, 48, 71, 57, 71, 72);
    c.bezierCurveTo(71, 87, 66, 95, 53, 95);
    c.lineTo(36, 95);
    c.closePath();
    return 107;
  },
  R(c) {
    poly(c, 13, 0, 41, 0, 41, 100, 13, 100);
    foot(c, 13, 41, 0, 1);
    foot(c, 13, 41, 100, 0, 8);
    c.moveTo(36, 100);
    c.lineTo(60, 100);
    c.bezierCurveTo(88, 100, 100, 91, 100, 75);
    c.bezierCurveTo(100, 62, 91, 53, 76, 50);
    c.bezierCurveTo(92, 47, 95, 37, 97, 22);
    c.bezierCurveTo(98.5, 9, 103, 5, 112, 6);
    c.lineTo(112, 2);
    c.bezierCurveTo(107, -1.5, 100, -2, 93, -2);
    c.bezierCurveTo(74, -2, 69, 8, 68, 24);
    c.bezierCurveTo(67, 40, 63, 47, 50, 47.5);
    c.lineTo(36, 47.5);
    c.lineTo(36, 52.5);
    c.lineTo(53, 52.5);
    c.bezierCurveTo(66, 52.5, 70, 60, 70, 74);
    c.bezierCurveTo(70, 88, 66, 95, 54, 95);
    c.lineTo(36, 95);
    c.closePath();
    return 113;
  },
  A(c) {
    poly(c, 47, 102, 65, 102, 107, 0, 76, 0);
    poly(c, 49, 97, 56, 97, 25, 0, 15, 0);
    poly(c, 28, 26, 88, 26, 86, 32, 30, 32);
    foot(c, 14, 26, 0, 1, 9);
    foot(c, 78, 104, 0, 1, 9);
    return 117;
  },
  N(c) {
    poly(c, 13, 0, 24, 0, 24, 100, 13, 100);
    poly(c, 92, 0, 103, 0, 103, 100, 92, 100);
    poly(c, 13, 100, 43, 100, 103, -2, 92, -2);
    foot(c, 13, 24, 0, 1, 9);
    foot(c, 92, 103, 100, 0, 9);
    poly(c, 3, 100, 30, 100, 24, 90, 15, 96.8, 3, 96.8);
    return 116;
  },
  V(c) {
    poly(c, 6, 100, 38, 100, 69, 2, 60, -2, 51, -2);
    poly(c, 88, 100, 99, 100, 65, -2, 56, 8);
    foot(c, 9, 35, 100, 0, 9);
    foot(c, 88, 99, 100, 0, 9);
    return 106;
  },
  G(c) {
    c.moveTo(93, 72);
    c.bezierCurveTo(86, 88, 76, 96, 64, 96);
    c.bezierCurveTo(46, 96, 39, 78, 39, 50);
    c.bezierCurveTo(39, 20, 46, 4, 64, 4);
    c.bezierCurveTo(73, 4, 78, 10, 78, 20);
    c.lineTo(78, 44);
    c.lineTo(105, 44);
    c.lineTo(105, 12);
    c.bezierCurveTo(94, 3, 80, -2, 62, -2);
    c.bezierCurveTo(28, -2, 8, 18, 8, 50);
    c.bezierCurveTo(8, 82, 28, 102, 60, 102);
    c.bezierCurveTo(72, 102, 82, 98, 90, 92);
    c.lineTo(94, 102);
    c.lineTo(98, 102);
    c.lineTo(98, 72);
    c.closePath();
    foot(c, 78, 105, 44, 0, 8);
    return 116;
  },
};
const NEAR = { AV: -26, VA: -26, RA: -4, PR: 0, AR: 4, GA: 0, AN: 4, NA: 2 }; // letters that sit into each other
export function gild(lines, w, h, px = 2048) {
  // -> a picture: leaf, soft height, outline, painted shade
  const cv = document.createElement('canvas');
  cv.width = px;
  cv.height = Math.round((px * h) / w);
  const c = cv.getContext('2d', { willReadFrequently: true }),
    K = px / w,
    out = new Uint8Array(cv.width * cv.height * 4);
  // every stroke of a letter is kept as its own shape, so where they overlap they simply add up
  const strokes = {},
    cut = (g) =>
      (strokes[g] ||= (() => {
        const l = [];
        let p;
        const t = {};
        for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo'])
          t[k] = (...v) => {
            if (k === 'moveTo') p = new Path2D();
            p[k](...v);
          };
        t.closePath = () => {
          p.closePath();
          l.push(p);
        };
        l.wide = INK[g](t);
        return l;
      })());
  const unit = (lines[0].cap * K) / 100,
    pen = (dx, fat) => {
      for (const L of lines) {
        const sy = (L.cap / 100) * K;
        if (![...L.text].every((g) => g === ' ' || INK[g])) {
          // Should the inscription ever change, set it in the same face as the case label.
          c.save();
          c.font = '600 100px Baskervville, Georgia, serif';
          const m = c.measureText(L.text);
          c.translate(L.x * K + dx, cv.height - L.y * K + dx);
          c.scale((L.wide * K) / Math.max(1, m.width), (L.cap * K) / (m.actualBoundingBoxAscent || 72));
          c.fillText(L.text, 0, 0);
          if (fat) {
            c.lineWidth = fat / sy;
            c.lineJoin = 'round';
            c.strokeText(L.text, 0, 0);
          }
          c.restore();
          continue;
        }
        let wide = 0;
        const at = [];
        [...L.text].forEach((g, i) => {
          if (g === ' ') {
            wide += 40;
            return;
          }
          wide += NEAR[(L.text[i - 1] || '') + g] || 0;
          at.push([g, wide]);
          wide += cut(g).wide;
        });
        const sx = (L.wide * K) / wide;
        for (const [g, X] of at) {
          const m = new DOMMatrix([sx, 0, 0, -sy, L.x * K + X * sx + dx, cv.height - L.y * K + dx]),
            q = new Path2D();
          for (const p of cut(g)) q.addPath(p, m);
          for (const p of cut(g)) {
            const o = new Path2D();
            o.addPath(p, m);
            c.fill(o);
            if (fat) {
              c.lineWidth = fat;
              c.lineJoin = 'round';
              c.stroke(o);
            }
          }
        }
      }
    };
  // Both washes use the same two planes. Read the paint in texture order
  // so the last upload doesn't need another full-size, upside-down copy.
  const W = cv.width,
    H = cv.height,
    a = new Float32Array(W * H),
    b = new Float32Array(W * H);
  const spread = (o, k, r, from = k) => {
    for (let i = 0; i < a.length; i++) a[i] = o[i * 4 + from];
    for (let n = 0; n < 2; n++) {
      for (let y = 0; y < H; y++) {
        let s = 0;
        for (let x = -r; x < W; x++) {
          if (x + r < W) s += a[y * W + x + r];
          if (x - r - 1 >= 0) s -= a[y * W + x - r - 1];
          if (x >= 0) b[y * W + x] = s / (2 * r + 1);
        }
      }
      for (let x = 0; x < W; x++) {
        let s = 0;
        for (let y = -r; y < H; y++) {
          if (y + r < H) s += b[(y + r) * W + x];
          if (y - r - 1 >= 0) s -= b[(y - r - 1) * W + x];
          if (y >= 0) a[y * W + x] = s / (2 * r + 1);
        }
      }
    }
    for (let i = 0; i < a.length; i++) o[i * 4 + k] = a[i];
  };
  const grab = (k) => {
      const d = c.getImageData(0, 0, cv.width, cv.height).data;
      const stride = W * 4;
      for (let y = 0; y < H; y++) {
        const from = y * stride,
          to = (H - y - 1) * stride + k;
        for (let x = 0; x < stride; x += 4) out[to + x] = d[from + x];
      }
    },
    clear = () => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = c.strokeStyle = '#fff';
    };
  clear();
  pen(0, 0);
  grab(0);
  spread(out, 1, Math.max(2, Math.round(unit * 3.2)), 0);
  clear();
  pen(0, unit * 1.9);
  grab(2);
  clear();
  pen(0, unit * 15);
  grab(3);
  spread(out, 3, Math.round(unit * 5));
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  cv.width = cv.height = 1;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
export const PANE_V = `uniform mat4 uVP; uniform vec4 uPane; out vec3 vP; out vec2 vU; void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1); vU = p; vP = vec3(uPane.xy + p * uPane.zw, 0.); gl_Position = uVP * vec4(vP, 1.); }`;
// breath grows and fades; a pressed nose stays
export const FOG_F = `in vec2 vU; out vec4 oC; uniform sampler2D tC; uniform float uDt; uniform vec4 uPuff[6], uNose[4], uWipe; uniform vec2 uAsp; uniform sampler3D tN; void main(){ vec4 f = texture(tC, vU); vec2 p = vU * uAsp; f.r *= exp(-uDt * .30); f.r = max(0., f.r - uDt * .010); for(int i = 0; i < 6; i++){ if(uPuff[i].w <= 0.) continue; vec2 d = p - uPuff[i].xy; d.y *= 1.25; float n = texture(tN, vec3(p * 3., .3)).x - .5; float r = length(d) / uPuff[i].z + n * .5; f.r = min(1., f.r + uPuff[i].w * uDt * smoothstep(1., .15, r)); } for(int i = 0; i < 4; i++){ if(uNose[i].w <= 0.) continue; vec2 d = p - uNose[i].xy; float r = length(d * vec2(1., 1.18)) / uNose[i].z; float k = smoothstep(1., .82, r); f.g = max(f.g, uNose[i].w * k * (.55 + .45 * smoothstep(.55, .95, r))); f.r *= 1. - .8 * k * uNose[i].w; } float w = smoothstep(uWipe.z, uWipe.z * .5, length(p - uWipe.xy)) * uWipe.w; f.r *= 1. - w; f.b = max(f.b * exp(-uDt * .02), 0.); oC = f; }`;
const TUBE = `vec3 tube(vec3 P, vec3 R, float rough){ vec2 g = uLamp.yz - P.yz; float q = dot(R.yz, R.yz), t = dot(g, R.yz) / max(q, 1e-4); if(t <= 0.) return vec3(0.); vec2 m = g - R.yz * t; float x = P.x + R.x * t, w = .035 + rough * t; return uLampC * 6. * exp(-dot(m, m) / (w * w)) * smoothstep(uLamp.x + w, uLamp.x - w, abs(x)) * (.05 / (.05 + rough * t * .7)); }`;
export const PANE_F = `in vec3 vP; in vec2 vU; out vec4 oC; ${LIGHT} ${TUBE} uniform sampler2D tG, tB; uniform vec4 uPane, uBig, uFlag; uniform vec2 uR, uNav; float hush(vec2 u){ return max(max(uFlag.x * smoothstep(uFlag.z, uFlag.z - uFlag.w, u.x + (u.y - .5) * .05), uFlag.y * smoothstep(uFlag.z, uFlag.z - uFlag.w, u.y)), .97 * smoothstep(uNav.x - .25, uNav.x - .055, u.x + (u.y - 1.) * .3) * smoothstep(uNav.y - .10, uNav.y, u.y)); }
float whorl(vec2 p, vec2 c, float a, float r){ p -= c; float s = sin(a), k = cos(a); p = vec2(k * p.x + s * p.y, -s * p.x + k * p.y) / vec2(r * .74, r); float d = length(p); if(d > 1.) return 0.; float n = texture(tN, vec3(p * .35, c.x * 3.)).x; return smoothstep(1., .7, d) * (.35 + .65 * smoothstep(-.2, .6, sin((length(p * vec2(1., .8) - vec2(0., .22)) + n * .28) * 44.))) * (.35 + .9 * n); }
void main(){ vec3 V = normalize(uE - vP); vec2 q = (vP.xy - uText.xy) / uText.zw; vec4 l = vec4(0.); vec2 dh = vec2(0.); if(q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.){ l = texture(tL, q); vec2 e = 1.5 / vec2(textureSize(tL, 0)); dh = vec2(texture(tL, q + vec2(e.x, 0.)).g - texture(tL, q - vec2(e.x, 0.)).g, texture(tL, q + vec2(0., e.y)).g - texture(tL, q - vec2(0., e.y)).g); } l *= uGold;
  vec2 s = gl_FragCoord.xy / uR; vec4 g = texture(tG, vU); float lit_ = 1. - hush(s); g *= lit_; vec3 c = vec3(0.); // no light falls on the glass where the hall is dark, so nothing on it shows
  float a = 0.;
  // breath: tiny drops that catch the lamp and smear what is behind them. The gold holds a little of it round its edges
  float n = texture(tN, vec3(vP.xy * 9., .5)).x, n2 = texture(tN, vec3(vP.xy * 41., .2)).y, n3 = texture(tN, vec3(vP.xy * 2.3, .8)).z; float f = smoothstep(.02, .85, (g.r + l.a * .20 * smoothstep(.35, .7, n3)) * (.75 + .5 * n)); vec3 behind = textureLod(tB, s, 2.2).rgb * .5 + textureLod(tB, s, 3.6).rgb * .5; vec3 mist = behind * .82 + uLampC * .070 * (.7 + .6 * n2) + uSunC * .008; c = mist; a = f * .82;
  float prints = 0.; prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.085, 1.10), .35, .019); prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.105, 1.15), .20, .020); prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.128, 1.13), .05, .019); prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.905, 1.30), -.4, .020); prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.575, .72), .5, .019); prints += whorl(vP.xy, uBig.xy + uBig.zw * vec2(.930, 1.22), -.3, .018);
  float grease = g.g * (.55 + .6 * n2) + prints * .55 * lit_; c = mix(c, behind * 1.2 + uLampC * .075 + uSunC * .006, clamp(grease * 1.6, 0., 1.) * (1. - a)); a = max(a, grease * .40);
  // old glass: a broad pale sweep where a cloth went, dust along the bottom, and the lamp's own reflection
  float sweep = smoothstep(.10, .0, abs(fract(length(vP.xy - vec2(-.9, .2)) * 1.6) - .5) - .28) * smoothstep(.45, .8, n3); c = c * a + uLampC * lit_ * (.0045 * sweep + .010 * smoothstep(.10, 0., vU.y) * n) * (1. - a);
  // the leaf: a thin dark edge, then gold laid in small squares
  float line = max(l.b - l.r, 0.), leaf = l.r, soft_ = max(l.a - l.b, 0.) * .30; c *= 1. - soft_; a = mix(a, 1., soft_); c = mix(c, vec3(.020, .010, .006), line * .92); a = mix(a, 1., line * .92);
  if(leaf > .003){ vec2 m = vP.xy * 13.; m.x += .37 * floor(m.y); vec2 id = floor(m), fq = fract(m); float r1 = fract(sin(dot(id, vec2(41.3, 289.1))) * 45758.5), r2 = fract(sin(dot(id, vec2(91.7, 13.3))) * 24634.6); vec4 w1 = texture(tN, vec3(vP.xy * 5., r1)), w2 = texture(tN, vec3(vP.xy * 23., r2)); vec3 N = normalize(vec3(-dh * 3.0 + (w1.xy - .5) * .15 + (w2.xy - .5) * .10 + (vec2(r1, r2) - .5) * .07, 1.)); vec3 R = reflect(-V, N);
    // what the leaf sees is the inside of the case: its lamp, warm wood, dark velvet
    vec3 env = mix(vec3(.050, .018, .010), vec3(.36, .25, .14), smoothstep(-.35, .55, R.y)); env += uLampC * 1.9 * exp(-pow((R.y - .56 - .10 * R.x) / .15, 2.)); env += uLampC * .50 * exp(-pow((R.y - .08 + .2 * R.x) / .22, 2.)); env += uLampC * .20; vec3 gold = vec3(1.0, .625, .190); vec3 o = gold * env * (.82 + .3 * w2.z); float seam = smoothstep(.06, .0, min(min(fq.x, 1. - fq.x), min(fq.y, 1. - fq.y)) + (w2.x - .5) * .06); o *= 1. - .16 * seam; float worn = smoothstep(.74, .80, w2.w * .55 + w1.z * .5); o = mix(o, vec3(.10, .035, .02), worn * .45);
    // leaf is thin enough for the sun behind it: it glows at its edge on the sunny side, and faintly all through
    float hem = clamp(dot(-normalize(dh + 1e-5), normalize(uSun.xy)), 0., 1.) * smoothstep(.02, .12, length(dh)) ; o += uSunC * (.090 * hem + .006) * vec3(1., .72, .30) * uShade; c = mix(c, o, leaf); a = mix(a, 1., leaf); }
  oC = vec4(c, a); }`;
export const CASE_F = `in vec3 vP, vN, vU; in vec4 vC; flat in int vK; out vec4 oC; ${LIGHT} ${TUBE} uniform sampler2D tK; uniform vec3 uHole; void main(){ vec3 N = normalize(vN), V = normalize(uE - vP); vec3 c = sq(vC.rgb); vec4 n = texture(tN, vP * vec3(6., 6., 6.)), n2 = texture(tN, vP * 31.), n3 = texture(tN, vP * vec3(90., 14., 90.)); if(vK == 8){ oC = vec4(c * 7., 1.); return; }
  if(vK == 5){ // brass, rubbed bright on its edges, darker where nobody can reach
    vec3 T = normalize(cross(N, abs(N.x) > .7 ? vec3(0., 0., 1.) : vec3(1., 0., 0.))); float br = texture(tN, vec3(dot(vP, vec3(.7, 1.3, 1.)) * 9., vU.y * 61., vU.y * 23.)).x - .5; N = normalize(N + (texture(tN, vP * vec3(2.2, 2.2, 5.)).xyz - .5) * .07 + T * br * .05); vec3 R = reflect(-V, N); float out_ = smoothstep(.15, -.45, R.z);
    vec3 env = mix(vec3(.075, .016, .012), vec3(.20, .15, .10), smoothstep(-.7, .4, R.y)); env = mix(env, vec3(.30, .19, .095) + uSunC * .16 * pow(max(dot(R, uSun), 0.), 6.) * uShade, out_); env += tube(vP, R, .10) * .55 + tube(vP, R, .42) * .60; float tar = smoothstep(.2, 1., vU.z); float spot = smoothstep(.62, .8, texture(tN, vP * vec3(3.1, 3.1, 3.1)).w); vec3 k = c * mix(vec3(.55, .42, .36), vec3(1.), tar) * (1. - .16 * spot); oC = vec4(k * env * 2.1 * (.30 + .70 * tar), 1.); return; }
  if(vK == 13){ vec3 t = texture(tK, vU.xy).rgb; c = t * t; vec3 G = N * sign(dot(N, V)); Stuff q; q.col = c; q.gloss = .05; q.fuzz = 0.; q.thin = 1.; q.ao = 1.; q.soft = .3; q.under = c * 1.25; oC = vec4(lit(vP, G, G, V, q), 1.); return; }
  Stuff m; m.col = c; m.gloss = vC.a; m.ao = clamp(vU.z, 0., 1.); m.thin = 0.; m.soft = .2; m.under = c; m.fuzz = 0.; if(vK == 11){ m.fuzz = 1.; m.col *= .55 + .9 * n.x * (.8 + .4 * n2.y); { vec3 X = vP - uSun * (vP.z / uSun.z); vec2 q = (X.xy - uText.xy) / uText.zw; m.ao *= 1. - .0 * q.x; } N = normalize(N + (n.xyz - .5) * .5 + (n2.xyz - .5) * .35); } if(vK == 4){ m.col *= .5 + 1. * texture(tN, vP * vec3(1.5, 22., 22.)).x; m.gloss = .6; } if(vK == 22){ vec2 d = vP.xy - uHole.xy; float r = length(d * vec2(1., 1.14)) + (n.x - .5) * .014, k = smoothstep(uHole.z * 3.2, uHole.z, r); if(r < uHole.z) discard; float g = texture(tN, vec3(vP.x * 1.1, vP.y * 15. + k * 2.2, vU.x * .02)).x * .65 + texture(tN, vec3(vP.x * 3.1, vP.y * 60. + k * 3., .4)).y * .35; m.col *= .42 + 1.05 * g; m.col *= mix(1., .30, smoothstep(uHole.z * 1.35, uHole.z, r)) * (1. - .35 * k); m.ao *= .75; } oC = vec4(lit(vP, N, N, V, m), 1.); }`;

// the frame: a rounded lip at the glass, a hollow, a broad band with screws, and the velvet we stand on
import { Mason, M } from './mason.js';
export function frame_(hx, hy, cy, lo, phone) {
  const b = new Mason(),
    x = hx * (phone ? 0.975 : 0.984),
    hi = cy + hy * 1.15,
    k = phone ? 0.8 : 1,
    br = [0.8, 0.5, 0.185],
    P = [
      [0, -0.02, 0.3],
      [0, 0.004, 0.5],
      [0.003, 0.01, 1],
      [0.008, 0.013, 1],
      [0.013, 0.01, 0.8],
      [0.015, 0.004, 0.25],
      [0.018, 0.004, 0.3],
      [0.02, 0.012, 0.9],
      [0.024, 0.02, 1],
      [0.034, 0.024, 1],
      [0.05, 0.0245, 1],
      [0.066, 0.024, 1],
      [0.07, 0.019, 1],
      [0.073, 0.008, 0.5],
      [0.3, 0.004, 0.4],
    ].map(([a, h, o]) => [a * k, h, o]),
    up = [0, 0, 1];
  b.as(M.gilt, br, 0.8);
  const side = (a, c, out) =>
    b.run(
      P,
      Array.from({ length: 13 }, (_, i) => ({
        p: a.map((v, j) => v + ((c[j] - v) * i) / 12),
        out,
        up,
        u: i,
      })),
    );
  side([-x, hi, 0], [-x, lo, 0], [-1, 0, 0]);
  side([x, lo, 0], [x, hi, 0], [1, 0, 0]);
  {
    const l = [-x - 0.35, lo, 0.0005],
      r = [x + 0.35, lo, 0.0005];
    side(l, r, [0, -1, 0]);
  }
  const screw = (X, Y) =>
    b.lathe(
      [
        [0.0052 * k, 0, 0.6],
        [0.005 * k, 0.0016, 1],
        [0.003 * k, 0.0026, 1],
        [0.0001, 0.0028, 1],
      ].map((q) => q),
      { x: 0, y: 0, z: 0, seg: 14 },
    );
  for (const s of [-1, 1])
    for (const [X, Y] of [
      [s * (x + 0.05 * k), lo + 0.12],
      [s * (x + 0.05 * k), cy + hy * 0.55],
      [s * x * 0.97, lo - 0.05 * k],
      [s * x * 0.33, lo - 0.05 * k],
    ]) {
      const n = b.v.length / 14;
      screw();
      for (let i = n; i < b.v.length / 14; i++) {
        const o = i * 14,
          [px, py, pz, nx, ny, nz] = b.v.slice(o, o + 6);
        b.v[o] = X + px;
        b.v[o + 1] = Y - pz;
        b.v[o + 2] = 0.0245 + py;
        b.v[o + 3] = nx;
        b.v[o + 4] = -nz;
        b.v[o + 5] = ny;
      }
    }
  const y = lo - 0.073 * k;
  b.as(M.velvet, [0.075, 0.01, 0.013], 0.02).face(
    [
      [-3, y, 0.008],
      [3, y, 0.008],
      [3, y - 0.16, 1.35],
      [-3, y - 0.16, 1.35],
    ],
    { n: [0, 1, 0], ao: [0.35, 0.35, 1, 1] },
  );
  return b.done();
}
