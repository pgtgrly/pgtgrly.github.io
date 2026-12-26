/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The omelette on its rice: a soft closed pod with a word written on it in sauce. Cut along the top, it falls open like a curtain.
import { beads, write } from '../kit/strokes.js';
import { drawn } from '../kit/geo.js';
import { BLISTER, Cloth } from './cloth.js';

const WIDE = 12.4; // half the sheet
const LONG = 11.7,
  ROUND = 6.3; // half the pod's length and width
const WORD = { w: 14.6, h: 3.6, z: 2.35 }; // where the sauce goes, in centimetres on the pod

const SHAPE = /* glsl */ `${BLISTER}
uniform float uCut, uWrite, uBoil; uniform sampler2D uWord;
const float LONG = ${LONG.toFixed(2)}, ROUND = ${ROUND.toFixed(2)};
float sauce_(vec2 p){
  vec2 q = vec2(p.x / ${WORD.w.toFixed(2)} + .5, .5 - (p.y - ${WORD.z.toFixed(2)}) / ${WORD.h.toFixed(2)}); if (min(q.x, q.y) < 0. || max(q.x, q.y) > 1.) return 0.; float s = 0.;
  for (int i = 0; i < 5; i++) { vec2 o = i == 0 ? vec2(0.) : vec2(i < 3 ? float(i * 2 - 3) : 0., i < 3 ? 0. : float(i * 2 - 7)); vec4 k = texture2D(uWord, q + o * vec2(.0012, .005)); s += k.r * smoothstep(uWrite + .004, uWrite - .004, k.g * .96); } return s / 5.;
}
Egg egg(vec2 p){
  Egg e; float n1 = fbm(vec3(p * .24, 12.)), n2 = fbm(vec3(p * .7, 15.)), side = p.y < 0. ? -1. : 1.;
  // a leaf-shaped heap: high in the middle, drawn in at both ends
  float x = p.x / LONG, taper = pow(max(1. - x * x, 0.), .64), half_ = ROUND * taper * (1. + .05 * (n1 - .5)), cut = uCut * smoothstep(1., .55, abs(x) + (1. - uCut) * .5);
  float lip = half_ * mix(1.16, .92, cut) * cut + (n1 - .5) * 1.8 * cut, out_ = half_ * (1. + .62 * cut) + (vn(vec3(p.x * .42, side, 3.)) - .5) * 1.1 * cut, z = abs(p.y);
  float up = 4.7 * pow(taper, .7), k = clamp(z / max(half_, .01), 0., 1.), pod = up * pow(max(1. - pow(k, 2.05), 0.), .72);
  // skin: what is left of it between the lip and the plate. Cut, it lies down like a cloth that has been let go
  float skin = clamp((z - lip) / max(out_ - lip, .01), 0., 1.), fall_ = mix(up * pow(max(1. - pow(skin, 1.8), 0.), .85), up * .44 * (1. - smoothstep(-.25, 1., skin)) + .16 * sin(skin * 5. + n1 * 12.) * skin, cut);
  float h = mix(pod, fall_, smoothstep(0., .25, cut)); h += (n1 - .5) * .9 * taper * (1. - cut) + .13 * sin(z * 2.1 + n1 * 14.) * smoothstep(.35, .8, k) * taper * (1. - cut);
  // inside: curds that were never quite set, sliding out over the rice
  float zz = z / (.35 + .65 * cut); vec2 run = vec2(p.x * .8, zz * .5 * side); float w1 = fbm(vec3(p.x * .20, zz * .16 * side, 33.)), w2 = fbm(vec3(p.x * .55, zz * .34 * side, 35.));
  vec3 big = curds(vec2(p.x * .52, zz * .34 * side) + w1 * 1.6), small = curds(vec2(p.x * 1.5, zz * 1.1 * side) + w2 * 2.); float crease = smoothstep(.16, .0, big.y), in_ = smoothstep(lip + .25, lip - .35, z) * smoothstep(.02, .10, cut);
  float bed = up * .72 * pow(max(1. - pow(z / max(out_, .01), 1.6), 0.), .8), soft_ = bed + (w1 - .5) * 2.4 + big.x * .62 + small.x * .20 * smoothstep(.42, .6, w2);
  h = mix(h, soft_, in_); h += cut * .14 * exp(-pow((z - lip) / .45, 2.)) * smoothstep(1., .8, abs(x));
  float word = (1. - in_) * step(0., p.y) * sauce_(vec2(p.x, mix(p.y, skin * half_, smoothstep(0., .2, cut)))); h += word * .20;
  float gone = step(1., abs(x)) + step(out_ + .12, z);
  e.at = vec3(p.x, max(h, .05) + .35, p.y);
  e.brown = word > .02 && uCut > .02 ? -word : (1. - in_) * clamp(smoothstep(.44, .84, fbm(vec3(p * vec2(.40, 1.0), 22.))) * .24 + .10 * smoothstep(.86, 1., skin), 0., 1.) * (1. - word);
  e.wet = max(.52 * (1. - in_), max(in_ * clamp(.62 + crease + .6 * smoothstep(.45, .65, vn(vec3(run * 1.3, 40.))), 0., 1.), word)); e.white = mix(.25 * smoothstep(.5, .7, n2), smoothstep(.50, .64, fbm(vec3(p.x * .42, z * 1.0, 50.) + (n1 - .5) * 2.2)), in_); e.thin = gone > 0. ? 2. : mix(.14, .30, in_);
  return e;
}`;
// the word as a line of sauce. red: how thick, green: when it was laid down
function wordPicture(text) {
  const t = write([text], { height: 1, gap: 0.3 }),
    dots = beads(t, 0.02);
  return drawn(
    1024,
    256,
    (x, w, h) => {
      x.fillStyle = '#000';
      x.fillRect(0, 0, w, h);
      const sx = (w * 0.94) / t.box.w,
        sy = h * 0.62;
      for (const [r, red] of [
        [15, 90],
        [11.5, 170],
        [8, 255],
      ])
        dots.forEach(([a, b], i) => {
          const f = i / dots.length;
          x.fillStyle = `rgb(${red},${Math.round(f * 255)},0)`;
          x.beginPath();
          x.arc(w / 2 + a * sx, h / 2 - b * sy, r * (1 + 0.16 * Math.sin(i * 0.31)), 0, 7);
          x.fill();
        });
      wordPicture.tip = (f) => {
        const d = dots[Math.min(dots.length - 1, Math.floor(f * dots.length))];
        return [((d[0] * sx) / w) * WORD.w, WORD.z - ((d[1] * sy) / h) * WORD.h];
      };
    },
    { data: true },
  );
}

export class Plated {
  constructor(eye, text) {
    const word = wordPicture(text);
    word.flipY = true;
    this.tip = wordPicture.tip;
    this.own = { uCut: { value: 0 }, uWrite: { value: 1 }, uBoil: { value: 0 }, uWord: { value: word } };
    this.cloth = new Cloth(eye, SHAPE, this.own, {
      wide: WIDE,
      fine: 0.32,
      sauce: {
        head: `uniform sampler2D uWord; uniform float uCut, uWrite;`,
        body: /* glsl */ `vec2 w = vec2(q.x / ${WORD.w.toFixed(2)} + .5, .5 - (q.y - ${WORD.z.toFixed(2)}) / ${WORD.h.toFixed(2)}); float s = 0.;
        if (uCut > .02) s = smoothstep(.12, .4, -k.x); else if (min(w.x, w.y) > 0. && max(w.x, w.y) < 1.) { vec4 t = texture2D(uWord, w); s = smoothstep(.22, .42, t.r) * smoothstep(uWrite + .004, uWrite - .004, t.g * .96) ; }
        if (s > 0.) { f.color = mix(f.color, vec3(.42, .022, .008), s); f.deep = mix(f.deep, vec3(.9, .06, .02), s); f.rough = mix(f.rough, .05, s); f.wet = mix(f.wet, 1.4, s); f.thin = mix(f.thin, .5, s); }`,
      },
    });
    this.mesh = this.cloth.mesh;
  }
  cook(gl, { cut, write: w, boil }) {
    this.cloth.cook(gl, { uCut: cut, uWrite: w, uBoil: boil });
  }
}
