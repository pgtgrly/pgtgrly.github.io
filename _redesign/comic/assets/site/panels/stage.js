/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A talk: one spotlight, one lectern, a full house, and a bomb waiting in the wings.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, sheet, V } from '../kit/geo.js';
import { clamp, mix, smooth, TAU } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { INKS as I, solid } from '../cast/gear.js';
import { Hero } from '../cast/hero.js';
import { merge, P, pen, tint } from '../pen.js';
import { crowd } from './crowd.js';
import { pops, word } from './lettering.js';
import { blink, cam, flat, half } from './props.js';

const FOV = 24;
const SPOT = -1.35; // where the light falls, and so where he stands
const CLAP = 2.6; // seconds of applause
const PEEK = 9; // every so many seconds the bomb looks round the curtain
const RED = tint(0, 100, 85);

const fold = (x0, x1, sway) =>
  sheet(90, 10, (u, w) => {
    const down = 1 - w;
    const z = -0.2 + 0.13 * Math.sin(u * 9 * TAU + 0.7 * Math.sin(u * 9)) * (0.75 + 0.3 * down);
    return [mix(x0, x1, u) + sway * down * down, mix(4, 0, down), z];
  });
const pelmet = () =>
  sheet(320, 8, (u, w) => [
    mix(-6, 6, u),
    3.9 - w * 1.5 * (0.42 + 0.2 * Math.abs(Math.sin(u * 7 * Math.PI))),
    0.12 + (0.05 + 0.08 * w) * Math.sin(u * 190 + 1.5 * Math.sin(u * 44)),
  ]);
const lectern = () =>
  solid(
    merge([
      P(at(box(0.8, 0.95, 0.42, 0.03), 0, 0.47, 0), tint(15, 60, 85), { id: 17 }),
      P(at(box(0.95, 0.06, 0.55, 0.02), 0, 1, 0, 0.2), tint(20, 70, 90), { id: 18 }),
      P(at(can(0.012, 0.012, 0.42, 8), 0.22, 1.18, 0.05, 0.5), I.black, { id: 19, dark: 1 }),
      P(at(ball(0.05, 12, 9), 0.22, 1.37, 0.16), I.black, { id: 19, dark: 1 }),
    ]),
  );
const house = () => [
  flat(
    30,
    14,
    `float d=length((q-vec2(${SPOT},1.45))*vec2(1.,.82));c=d<1.75?vec3(0.,.02,.35):vec3(.55,.75,.15);`,
    -2.4,
    1.6,
  ),
  solid(
    P(at(box(30, 0.3, 6), 0, -0.15, -0.3), tint(0, 40, 65), { id: 12 }),
    pen({
      frag: `if(Nn.y>.7){if(fract(vP.x*1.6)<.035)K=1.;if(length((vP.xz-vec2(${SPOT},.25))*vec2(1.,1.5))<1.3)c=vec3(0.,.04,.55);}`,
    }),
  ),
  solid(P(at(box(30, 0.9, 0.2), 0, -0.6, 2.72), tint(20, 80, 70), { id: 13, dark: 0.35 })),
];

export function stage(v) {
  const scene = new T.Scene();
  const c = cam(FOV, [0, 1.5, 9], [0, 1.5, 0]);
  const [hero, bomb, seats] = [new Hero(), new Bomb(), crowd()];
  const rows = new T.Group().add(...seats);
  const curtains = [fold(-5.6, -2.95, -0.3), fold(2.95, 5.6, 0.3), pelmet()].map((g, i) =>
    solid(P(g, RED, { id: 14 + i })),
  );
  const noise = word('CLAP CLAP', {
    height: 0.34,
    depth: 0.08,
    b: tint(0, 60, 100),
    side: tint(70, 60, 0),
    weight: 0.15,
  });
  const desk = lectern();
  desk.position.set(SPOT, 0, 0.55);
  hero.position.set(SPOT, 0.3, 0);
  hero.scale.setScalar(1.18);
  hero.rotation.y = 0.12;
  scene.add(...house(), ...curtains, desk, hero, bomb, rows, noise);
  Object.assign(v, { scene, cam: c, sun: [-0.35, 0.9, 0.85], span: 4.6, at: [0, 1, 0.6], line: 2.4 });
  // on a phone the balloons are right above him: their tail ends beside his face
  v.anchor = { hero: () => hero.mouth().add(V(v.tall ? 0.5 : 0, 0, 0)) };
  v.fit = (w, h) => {
    const wide = w / h;
    v.tall = wide < 1;
    rows.position.y = v.tall ? 0 : 0.24;
    const x = v.tall ? SPOT : 0;
    const d = v.tall ? Math.max(9.5, 7.2 / wide) : 9;
    c.position.set(x, 1.5, d);
    c.lookAt(x, v.tall ? d * half(FOV) - 0.75 : 1.42, 0);
  };
  let asked = -9;
  v.tap = (ray, S) => {
    asked = v.t;
    S.sound('clap');
  };
  v.step = (dt, S, t) => {
    const k = t - asked;
    const clapping = k < CLAP;
    talk(hero, { t, k, clapping, look: S.gaze(v, hero, 0.8), sooty: S.boom });
    lurk(bomb, S, t, clapping, v.tall);
    seats.forEach((g) => g.step(t, clapping));
    pops(noise, clapping ? (k % 0.9) + 0.01 : 0, 0.88);
    noise.position.set(v.tall ? SPOT : 0.9, v.tall ? 0.95 : 0.72, 2.6);
    noise.rotation.z = -0.06 + 0.05 * Math.floor(k / 0.9);
    curtains[0].rotation.y = 0.012 * Math.sin(t * 1.1);
    curtains[1].rotation.y = 0.012 * Math.sin(t * 1.3);
  };
  return v;
}

/* he talks with both hands, and bows when they clap */
function talk(hero, { t, k, clapping, look, sooty }) {
  const bow = clapping ? smooth(0, 0.4, k) * smooth(CLAP, 2.1, k) : 0;
  const sway = Math.sin(t * 1.9);
  const say = t * 5.5;
  hero.pose({
    hip: [0, 0.52, 0],
    lean: [0.05 + bow * 0.65, 0, 0.04 * sway],
    head: [
      clamp(-look.y * 0.25, -0.25, 0.25) + bow * 0.3,
      clamp(look.x * 0.5 + 0.15, -0.6, 0.6),
      0.05 * sway,
    ],
    hands: [
      [-0.42, 0.72 + 0.16 * Math.max(0, sway), 0.28],
      [0.42, 0.74 + 0.2 * Math.max(0, -sway), 0.28],
    ],
    hold: ['open', sway < -0.2 ? 'point' : 'open'],
    turn: [
      [-0.3, 0.3, 0.2],
      [-0.2, -0.3, -0.2],
    ],
    face: {
      look: [look.x, look.y],
      lid: clapping && k > 0.3 && k < 2.2 ? 0.05 : blink(t, 3.9),
      open: clapping ? 0.1 : 0.2 + 0.35 * Math.abs(Math.sin(say) * Math.sin(say * 0.37)),
      smile: 0.75,
      brow: [0.012 + 0.012 * sway, 0.1],
      soot: sooty ? 0.85 : 0,
    },
    wind: [-0.5, 0.02, -0.3],
    wave: t * 2,
  });
}

/* lit, it looks round the curtain; with the fuse out it has a seat at the front */
function lurk(bomb, S, t, clapping, tall) {
  if (S.fuse === 'out') {
    bomb.position.set(1.05, 0, 1.55);
    bomb.rotation.y = -0.75;
    bomb.scale.setScalar(0.9);
    const hop = clapping ? 0.16 * Math.abs(Math.sin(t * 8)) : 0;
    bomb.run(0, { walk: 0, burn: S.burn, lit: 0, tilt: 0.06 * Math.sin(t * 2), hop });
    return;
  }
  const q = t % PEEK;
  const out = smooth(0.6, 1.2, q) * smooth(5.2, 4.7, q);
  const moving = (q > 0.6 && q < 1.2) || (q > 4.7 && q < 5.4);
  bomb.position.set(tall ? mix(1.2, 0.05, out) : mix(3.6, 2.35, out), 0, -0.5);
  bomb.rotation.y = -0.5;
  bomb.scale.setScalar(1);
  bomb.run(t * 3, { walk: moving ? 1 : 0, burn: S.burn, spin: t * 6, grin: 0.6 });
}
