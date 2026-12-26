/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper roll: its cuts, the moving pictures behind some of them, what is behind the rest, and the two spools it runs between.
import { HEAD, LIGHT } from './common.js';

// the paper: its cuts, what is behind them, and the two spools it runs between
export const PAPER = `${HEAD}
${LIGHT}
uniform highp sampler2D tH;
uniform vec4 uP;
uniform vec4 uRoll;
uniform vec4 uSp;
uniform float uPit, uRows, uSkew, uPull;
uniform vec3 uTis[8];
uniform vec4 uZc;
uniform float uZz, uSoft, uEnd;
uniform sampler2D tK;
uniform vec4 uStage; // the part with moving pictures: its top and bottom, how far the tissue has slid, slots to a track
uniform float uCell; // how long its slots are
uniform sampler2D tOld, tNew; // the tissue there, before and after
uniform vec4 uBurn; // a hole burnt in the sheet: x, y, radius, how much it still glows
// uP: left, width, y of the bar, position under the bar. uRoll: top spool y, its radius, bottom spool y, its radius
vec2 slot(vec2 q, out float col) { // distance to the nearest cut, in px. minus is inside
  float m = uSp.x, t = floor((q.x - m) / uPit);
  col = 0.;
  if (t < 0. || t > 87.) return vec2(9., 0.);
  vec4 s = texelFetch(tH, ivec2(int(t), int(clamp(q.y / 4., 0., uRows - 1.))), 0);
  float hw = uPit * .40, x = q.x - m - (t + .5) * uPit;
  col = s.z;
  if (s.y <= s.x) return vec2(9., 0.);
  float y = max(max(s.x + hw - q.y, q.y - s.y + hw), 0.);
  return vec2(length(vec2(x, y)) - hw, x / hw);
}
// moving pictures: the slots stay where they are, and coloured tissue slides sideways behind them.
// Every slot shows a strip of the picture before on one side and of the picture after on the other
vec2 lattice(vec2 q, out vec4 pane) {
  float wide = uPit / uStage.w, f = (q.x - uSp.x) / wide, t = floor(f), all = 88. * uStage.w;
  pane = vec4(0);
  if (t < 0. || t >= all) return vec2(9., 0.);
  float hw = wide * .42, x = (f - t - .5) * wide, off = mod(t, 2.) * .5;
  float a = uStage.x + (floor((q.y - uStage.x) / uCell + off) - off) * uCell, b = min(a + uCell, uStage.y) - uCell * .05;
  a = max(a, uStage.x) + uCell * .05;
  vec2 at = vec2((t + .5) / all, (q.y - uStage.x) / (uStage.y - uStage.x));
  float seam = mix(-1.25, 1.25, uStage.z);
  pane = mix(texture(tOld, at), texture(tNew, at), smoothstep(.12, -.12, x / hw - seam));
  pane.rgb *= 1. - .35 * smoothstep(.3, .0, abs(x / hw - seam)) * step(uStage.z, .99);
  float y = max(max(a + hw - q.y, q.y - b + hw), 0.);
  return vec2(length(vec2(x, y)) - hw, x / hw);
}
float lamp(vec2 px) { // how much of the lamp inside reaches this spot
  vec2 c = (px - vec2(uR.x * .5, uSp.z)) / vec2(uP.y * .62, uSp.w);
  return exp(-dot(c, c) * 1.05);
}
vec3 tissue(vec2 px, vec3 t) {
  float w = .80 + .34 * fb(px * vec2(.09, .03)) + .16 * (ns(px * .7) - .5);
  return t * (1.15 + 1.7 * lamp(px)) * w * vec3(1.05, 1., .92);
}
vec3 behind(vec2 px, float col, float x) { // brass tubes with a lamp among them, or tissue
  if (col > .5) return tissue(px, uTis[int(col + .5)]);
  float fall = lamp(px), n = fb(px * .045);
  float u = clamp(x, -1., 1.) * .9, k = sqrt(1. - u * u);
  float seg = fract(px.y / 57. + floor(px.x / uPit) * .137), col2 = smoothstep(.05, .02, abs(seg - .5));
  float hot = pow(k, 3.) * (.35 + .85 * fall) * (.70 + .6 * n) + .25 * exp(-pow((u + .30) / .16, 2.));
  vec3 tube = mix(vec3(1.5, .40, .045), vec3(9., 5.1, 1.9), sat(hot)) * (1. + .35 * col2);
  float bar = smoothstep(uSp.y + 1., uSp.y - 1., abs(px.y - uP.z));
  vec3 c2 = tube;
  vec3 b = vec3(1., .72, .34) * (.8 + 1.3 * smoothstep(uSp.y, -uSp.y, px.y - uP.z));
  b *= 1. - .93 * smoothstep(uSp.y * .52, uSp.y * .40, abs(px.y - uP.z));
  return mix(c2, b, bar);
}
void rodY(vec2 px, float cy, float r, Mat m, float x, float z) {
  float n = clamp((cy - px.y) / r, -1., 1.);
  vec3 N = vec3(0, n, sqrt(max(0., 1. - n * n))), rd = ray(px);
  vec3 P = vec3((px.x - uR.x * .5) / uU, (uEye - px.y) / uU, z + N.z * r / uU);
  lit(P, N, rd, m, .92, 1., 1.);
}
float gH = 0.;
void paint() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  if (uZz > 1.) px = uZc.xy + (px - uZc.zw) / uZz;
  float L = uP.x, W = uP.y, X = px.x - L;
  oA = oL = oR = vec4(0, 0, 0, uZz > 1. ? 0. : 1.);
  if (uZz > 1. && (X < -14. * uU / 50. || X > W + 14. * uU / 50. || px.y > uEnd)) {
    oA.a = -1.;
    return;
  }
  vec3 rd = ray(px), P = vec3((px.x - uR.x * .5) / uU, (uEye - px.y) / uU, 0.);
  float ty = uRoll.x, tr = uRoll.y, by = uRoll.z, br = uRoll.w;
  // the row of punches in front of the paper, over the bar
  float yr = uP.z, hr = uSp.y * .74;
  if (abs(px.y - yr) < hr) {
    rodY(px, yr, hr, Mat(BRASS * (.95 + .2 * ns(vec2(px.x * .02, px.y * 2.))), .22, 1., 0.), 0., .35);
    {
      float n = (yr - px.y) / hr;
      oA.rgb += BRASS * (.10 + .55 * exp(-pow((n - .45) / .22, 2.)));
    }
    float t = floor((X - uSp.x) / uPit);
    if (t >= 0. && t < 88.) {
      vec2 q = vec2(X - uSp.x - (t + .5) * uPit, px.y - yr);
      vec4 k = texelFetch(tK, ivec2(int(t) + 21, 2), 0);
      float r = uPit * .27, d = length(q) - r;
      float in_ = smoothstep(.5, -.5, d * uDpr);
      if (in_ > 0.) {
        float f = texelFetch(tK, ivec2(int(t), 3), 0).x;
        oA = mix(oA, vec4(vec3(.012) + f * vec3(3.2, 1.7, .6), 1.), in_);
        oL *= 1. - in_ * .94;
        oR *= 1. - in_ * .94;
      }
    }
    return;
  }
  // the ends of the spools
  float fl = 14. * uU / 50.;
  if (X < 0. || X > W) {
    float x = X < 0. ? -X : X - W;
    bool up = px.y < (ty + by) * .5;
    float cy = up ? ty : by, rf = 1.55 * uU;
    if (x < fl && abs(px.y - cy) < rf) {
      float rid = X < 0. ? .16 * sin(px.y * .55) : 0.;
      float n = clamp((cy - px.y) / rf, -1., 1.);
      float ex = (x / fl * 2. - 1.);
      vec3 N = normalize(vec3((X < 0. ? -1. : 1.) * pow(abs(ex), 3.) * sign(ex) * 1.2, n + rid * (1. - abs(n)),
        sqrt(max(.02, 1. - n * n))));
      lit(P + vec3(0, 0, .4), N, rd, Mat(BRASS * (.8 + .3 * fb(px * .13)), .20, 1., 0.), .9, 1., 1.);
      return;
    }
    float sh = .30 * uU;
    if (abs(px.y - cy) < sh) {
      rodY(px, cy, sh, Mat(vec3(.62, .63, .65), .22, 1., 0.), 0., -.2);
      return;
    }
    if (abs(px.y - yr) < uSp.y) {
      rodY(px, yr, uSp.y, Mat(BRASS * .9, .24, 1., 0.), 0., -.3);
      return;
    }
    Mat m = wood(vec2(P.x * 1.2, P.y * .8), vec3(.05, .014, .007), vec3(.20, .06, .025));
    float a = smoothstep(rf * 1.5, rf * .9, abs(px.y - cy));
    lit(P - vec3(0, 0, 1.), vec3(0, 0, 1), rd, m, .30 - .15 * a, .35, .35);
    return;
  }
  // where on the paper is this, and which way does it face
  float py = uP.w + px.y - uP.z, sn = 0.;
  bool wound = false;
  if (px.y < ty) {
    float k = (ty - px.y) / tr;
    if (k > 1.) {
      lit(P - vec3(0, 0, 2.), vec3(0, 0, 1), rd, wood(P.xy, vec3(.05, .014, .007), vec3(.18, .055, .024)), .16,
        .2, .2);
      return;
    }
    py = uP.w + ty - uP.z - tr * asin(k);
    sn = k;
    wound = true;
  } else if (px.y > by) {
    float k = (px.y - by) / br;
    if (k > 1.) {
      lit(P - vec3(0, 0, 2.), vec3(0, 0, 1), rd, wood(P.xy, vec3(.05, .014, .007), vec3(.18, .055, .024)), .16,
        .2, .2);
      return;
    }
    py = uP.w + by - uP.z + br * asin(k);
    sn = -k;
    wound = true;
  }
  vec2 q = vec2(X - uSkew, py);
  float col;
  vec4 pane = vec4(0, 0, 0, 1);
  bool stage = q.y > uStage.x && q.y < uStage.y;
  vec2 sd = stage ? lattice(q, pane) : slot(q, col);
  float open = smoothstep(.35, .65, pane.a); // where there is nothing to show, card lies behind the slot and shuts it
  float hole = smoothstep(uSoft, -uSoft, sd.x * uDpr * uZz) * open, shut = smoothstep(.9, -.9, sd.x * uDpr) * (1. - open);
  // where the bomb went off: a hole with a black edge
  float char_ = 1e3;
  if (uBurn.z > 0.) {
    char_ = length(q - uBurn.xy) + (fb(q * .11) - .5) * uBurn.z * .55 + (fb(q * .5) - .5) * 9. - uBurn.z;
    float through = smoothstep(1., -1., char_ * uDpr);
    hole = max(hole, through);
    if (through > .5) col = 0., stage = false;
  }
  // the sheet: fibres, slow waves, a century of handling
  float wv = sin(py * .011 + X * .004) * .5 + sin(py * .023 - X * .009 + 2.) * .3 + fb(q * .018) - .5;
  vec2 gr = vec2(fb(q * .018 + vec2(.05, 0)) - fb(q * .018), sin(py * .011 + .012) - sin(py * .011 - .012))
    * vec2(.9, 1.6);
  float fib = ns(q * vec2(.9, .22)) * .5 + ns(q * vec2(.25, 1.1) + 31.) * .5;
  if (uZz > 3.) {
    float zf = smoothstep(3., 12., uZz);
    fib = mix(fib, ns(q * vec2(2.6, .9) + 5.) * .45 + ns(q * vec2(9., 3.4)) * .30
      + ns(q * vec2(3., 23.) + 3.) * .25, zf);
  }
  vec3 N = normalize(vec3(-gr.x * 1.3 + (fib - .5) * mix(.05, 1.1, smoothstep(3., 30., uZz)), sn
    - gr.y * .6 * (1. - abs(sn)) + uPull * .05 * sin(X * .02 + py * .05), sqrt(max(.02, 1. - sn * sn))));
  float ed = min(X, W - X);
  vec3 a = mix(vec3(.86, .735, .52), vec3(.80, .655, .43), smoothstep(.35, .75, fb(q * .009 + 40.)));
  a *= .93 + .13 * fib;
  a *= mix(.70, 1., smoothstep(0., 16., ed + 5. * fb(vec2(py * .06, 3.))));
  float sp = ns(q * .31 + 11.);
  a *= 1. - .16 * smoothstep(.80, .92, sp);
  a *= 1. - .15 * shut;
  a *= mix(vec3(1), vec3(.10, .06, .05), smoothstep(14., 1., char_ + 5. * fib));
  // printed on it: the maker's edge lines and the wavering line a player follows to play loud or soft
  float e1 = smoothstep(1.1, .3, abs(ed - uSp.x * .52));
  a = mix(a, vec3(.36, .10, .08), e1 * .55);
  float sh = 1.;
  if (wound) {
    sh = .35 + .65 * sqrt(max(0., 1. - sn * sn));
  }
  float edge = smoothstep(ty - 4., ty + 26., px.y) * smoothstep(by + 4., by - 22., px.y);
  float ao = mix(.55, 1., edge) * sh * smoothstep(-6., 18., abs(px.y - yr) - hr + 5.);
  float s0 = mix(1., .62, exp(-pow(max(0., px.y - yr - hr) / 9., 2.))) * sh, s1 = s0;
  Mat m = Mat(a, .62, 0., .0);
  lit(P, N, rd, m, ao, s0, s1);
  oL.rgb *= mix(.66, .58, uPh);
  oR.rgb *= mix(.66, .58, uPh);
  oA.rgb = oA.rgb * mix(1.2, 1.5, uPh) + a * vec3(1., .80, .56) * mix(.05, .16, uPh) * ao;
  float lip = smoothstep(2.4 * uU / 50. + .5, .2, sd.x) * mix(.4, 1., open);
  oL.rgb *= 1. - .45 * lip;
  oR.rgb *= 1. - .45 * lip;
  oA.rgb *= 1. - .3 * lip;
  // the lamp inside comes a little through the sheet, with the bar as a shadow
  float fall = lamp(px), thru = 1. - smoothstep(.0, .55, abs(sn));
  if (thru > 0.) {
    float tr2 = .18 * thru * (1. - .75 * smoothstep(uSp.y * 1.7, uSp.y * .8, abs(px.y - yr)));
    oA.rgb += a * vec3(1., .60, .26) * (.6 + 1.25 * fall) * tr2 * (.8 + .5 * fib);
    float rim = smoothstep(2.6 * uU / 50. + .6, 0., sd.x) * open;
    oA.rgb += vec3(1.5, .62, .16) * rim * rim * .42 * (.4 + fall);
    if (hole > 0.) {
      vec3 b = (stage ? tissue(px, pow(pane.rgb, vec3(2.1))) : behind(px, col, sd.y)) * mix(.03, 1., smoothstep(.25, 1., thru));
      float sx = smoothstep(0., -1.8, sd.x);
      b *= .55 + .45 * sx;
      if (uZz > 4.) {
        float th = smoothstep(3.2, .2, sd.x) * (1. - hole) * smoothstep(4., 30., uZz);
        oA.rgb *= 1. - .62 * th * (.7 + .6 * fib);
        float tuft = smoothstep(.62, .80, ns(q * vec2(11., 5.) + 9.));
        oA.rgb *= 1. - .22 * tuft * smoothstep(10., 60., uZz);
      }
      oA.rgb = mix(oA.rgb, b, hole);
      oL.rgb = mix(oL.rgb, vec3(0), hole);
      oR.rgb = mix(oR.rgb, vec3(0), hole);
      if (uZz > 1.) {
        oA.rgb *= 1. - hole * smoothstep(1.6, 7., uZz);
        gH = hole;
      }
    }
    // the edge of a fresh burn still glows
    oA.rgb += vec3(4.2, 1.0, .12) * uBurn.w * exp(-pow((char_ - 1.) / 3.4, 2.)) * (.35 + 1.3 * ns(q * .3 + uT * 3.));
  } else {
    oA.rgb *= 1. - .55 * hole;
    oL.rgb *= 1. - .5 * hole;
    oR.rgb *= 1. - .5 * hole;
  }
}
// near by, alpha says where the paper is cut away
void main() {
  paint();
  if (uZz > 1. && oA.a >= 0.) oA.a = gH;
}`;
