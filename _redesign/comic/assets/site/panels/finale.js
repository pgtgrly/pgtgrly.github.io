/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The back cover: everybody on the wall, with the sun going down and a fuse that has nearly run out.
import { printed } from '../story.js';
import * as T from '../kit/three.min.js';
import { at, box, V } from '../kit/geo.js';
import { clamp, smooth, TAU } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { Dog } from '../cast/dog.js';
import { solid } from '../cast/gear.js';
import { Hero } from '../cast/hero.js';
import { Robot } from '../cast/robot.js';
import { merge, P, pen, tint } from '../pen.js';
import { before, tiles } from '../speller.js';
import { apps } from '../apps.js';
import { mark, tile, word } from './lettering.js';
import { back, blink, cam, flat, half, pin, puffs } from './props.js';

const FOV = 24;
const FUSE = 3.2; // seconds from lighting it to the bang
const FLY = 1.3; // seconds everybody is in the air
const LETTER = 2.6; // seconds the big word stays
const WALL = 0.1; // the top of it
const SMOKE = 26;
const TILT = [0.12, -0.2, 0.08, 0.22, -0.1, 0.16, -0.14, 0.1]; // how each letter comes down again

const SUNSET =
  'vec2 k=q-vec2(0.,uSunY);float d=length(k),a=atan(k.y,k.x),g=clamp((q.y+1.)/7.,0.,1.);c=mix(vec3(0.,.50,.85),vec3(.72,.45,0.),g);if(d<2.55)c=vec3(0.,.16,.98);for(int i=0;i<3;i++){float y=uSunY-1.2+float(i)*.5;if(d<2.55&&abs(q.y-y)<.07+.05*vn(q*vec2(1.2,1.)+float(i))-.03*float(i))c=vec3(0.,.55,.9);}if(abs(d-2.55)<.03)K=1.;if(uBoom>.01){float s=step(.5,fract(a*3.5+vn(vec2(a*3.,1.))*.4));vec3 b=s>.5?vec3(0.,.05,.95):vec3(0.,.85,1.);if(d<1.6)b=vec3(0.);c=mix(c,b,uBoom);if(uBoom>.5)K=0.;}';
const BRICKS =
  'if(vP.y<-.08){vec2 q=vP.xy*vec2(2.2,5.);q.x+=step(.5,fract(q.y*.5))*.5;vec2 f=fract(q);if(f.y<.1||f.x<.045)K=step(.3,vn(vP.xy*3.));}';
const wall = () =>
  solid(
    merge([
      P(at(box(40, 1.2, 3), 0, -0.62, -0.2), tint(25, 55, 50), { id: 8 }),
      P(at(box(40, 0.16, 3.2), 0, 0.02, -0.2), tint(10, 40, 40), { id: 9 }),
    ]),
    pen({ frag: BRICKS }),
  );

/* the word itself, four letters that shake */
class Boom {
  constructor() {
    this.g = word('BOOM', {
      height: 1.25,
      weight: 0.23,
      depth: 0.4,
      bevel: 0.03,
      a: tint(0, 0, 90),
      b: tint(0, 55, 100),
      side: tint(0, 100, 100),
      gap: 0.1,
      each: true,
    });
  }
  // behind everybody's heads where the picture is wide, above them where it is tall
  step(k, tall, x) {
    this.g.visible = k >= 0 && k < LETTER;
    if (!this.g.visible) return;
    if (tall) this.g.position.set(0, 3.9, 1.7);
    else this.g.position.set(x + 0.1, 2.8, -1.6);
    this.g.scale.setScalar((tall ? 0.72 : 0.92) * back(clamp(k / 0.22)) * smooth(LETTER, 2.1, k) + 0.001);
    this.g.L.forEach((l, i) => {
      l.position.y = [0, 0.18, 0.1, -0.08][i] + 0.03 * Math.sin(k * 40 + i);
      l.rotation.z = [0.14, -0.06, 0.08, -0.12][i];
    });
  }
}
const smoke = (all, k, x) =>
  all.forEach((p, i) => {
    const q = k < 0 ? -1 : k * 0.55 - p.r[3] * 0.15;
    p.visible = q > 0 && q < 1.6;
    if (!p.visible) return;
    const a = (i / SMOKE) * TAU;
    const R = 2.7 * (1 - Math.exp(-q * 4)) * (0.4 + p.r[0]);
    p.position.set(Math.cos(a) * R + x * 0.2, 0.6 + Math.sin(a) * R * 0.6 + q * 1.1, -0.6 - p.r[1]);
    p.scale.setScalar((0.35 + 0.5 * p.r[2]) * smooth(0, 0.12, q) * smooth(1.6, 0.7, q) + 0.001);
  });
// how high something is k seconds after the bang
const thrown = (k, high, time = FLY) => (k >= 0 && k < time ? Math.sin((k / time) * Math.PI) * high : 0);

export function finale(v) {
  const scene = new T.Scene();
  const c = cam(FOV, [0, 1.6, 9.5], [0, 1.6, 0]);
  const [hero, robot, dog, bomb, boom] = [new Hero(), new Robot(), new Dog(), new Bomb(), new Boom()];
  const u = { uBoom: { value: 0 }, uSunY: { value: 1.5 } };
  const seats = tiles.map((one) => tile(one, 0.56, 0.32));
  let stamps;
  v.turn = (app) => {
    if (printed()) {
      if (!stamps) {
        stamps = Array.from({ length: 5 }, () => mark(app));
        scene.add(...stamps);
      } else for (const m of stamps) m.print(app);
    }
    if (stamps) for (const m of stamps) m.visible = !!printed();
    for (const m of seats) m.visible = !printed();
  };
  v.turn(apps.app);
  const clouds = puffs(SMOKE, [0, 0, 0], 9, { line: 1.2 });
  const needle = pin();
  needle.position.set(-0.3, 0.34, 0.02);
  needle.rotation.z = 0.7;
  needle.scale.setScalar(0.9);
  hero.head.add(needle);
  scene.add(
    flat(60, 30, SUNSET, -7, 1.6, u, 'uniform float uBoom,uSunY;'),
    wall(),
    boom.g,
    hero,
    robot,
    dog,
    bomb,
    ...seats,
    ...clouds,
  );
  Object.assign(v, { scene, cam: c, sun: [0.35, 0.85, 0.9], span: 4.4, at: [0, 1, 0], line: 2.6 });
  v.anchor = { hero: () => hero.mouth().add(V(v.tall ? 0.42 : 0, 0.05, 0)) };
  v.fit = (w, h) => {
    const wide = w / h;
    v.tall = wide < 1;
    const d = v.tall ? Math.max(11.5, 4.9 / wide / 2 / half(FOV)) : 9;
    c.position.set(0, 1.5, d);
    c.lookAt(0, v.tall ? d * half(FOV) - 1.15 : 1.62, 0);
    u.uSunY.value = v.tall ? 3 : 2.4;
    v.size = v.tall ? 1.02 : 1.12;
    v.room = v.tall ? 3 : 3.5; // for the row of letters
    v.mid = v.tall ? -0.36 : 0.24; // clear of the signs, with a place for the bomb
  };
  let lit = null; // when the fuse was lit
  let bang = null; // and when it went off
  v.tap = (ray, S) => {
    if (S.boom) S.choose('again');
    else S.choose(S.fuse === 'out' ? 'lit' : 'out');
    lit = null;
  };
  v.step = (dt, S, t) => {
    const burning = S.fuse !== 'out' && !S.boom;
    lit = burning ? (lit ?? t) : null;
    const left = burning ? FUSE - (t - lit) : 9;
    if (left <= 0) {
      bang = t;
      S.sound('boom');
      S.quake();
    }
    // now: seconds since the bang, or -1. scared: it is about to happen
    const now = S.boom ? (bang === null ? 9 : t - bang) : -1;
    const at = {
      t,
      now,
      left,
      scared: burning && !S.boom,
      sooty: S.boom,
      look: S.gaze(v, hero, 1),
      size: v.size,
    };
    u.uBoom.value = S.boom ? smooth(1.6, 0.5, now) : 0;
    const top =
      printed() && stamps
        ? row(stamps, stamps.length, v, at, true)
        : row(seats, S.late ? tiles.length : before.length, v, at);
    needle.visible = S.needle;
    v.breathless = now >= 0 && now < FLY + 0.4;
    sit(hero, v.mid, top, at);
    lean(robot, v.mid - 0.98 * v.size, top, at);
    watch(dog, v.mid + 0.9 * v.size, top, at);
    fuse(bomb, v.mid + (Math.max(top.half, 1.2) + 0.5) * v.size, at);
    boom.step(now, v.tall, v.mid);
    smoke(clouds, now, bomb.position.x);
  };
  return v;
}

/* the letters of the game, side by side, to sit on. Without a game they sit on the wall */
function row(seats, n, v, { now, size }, marks = false) {
  if (!n) return { y: WALL, half: 0 };
  const step = Math.min(0.6 * size, v.room / n);
  const k = step / 0.6;
  seats.forEach((g, i) => {
    g.visible = i < n;
    g.scale.setScalar(marks ? 0.56 * k : k);
    g.position.set(
      v.mid + (i - (n - 1) / 2) * step,
      WALL + 0.28 * k + thrown(now, 1 + ((i * 7) % 3) * 0.4, 1.2),
      0.3,
    );
    g.rotation.z = now < 0 ? 0 : now < 1.2 ? now * 6 * (i % 2 ? 1 : -1) : TILT[i % TILT.length];
  });
  return { y: WALL + 0.56 * k, half: (n * step) / 2 / size };
}

const FACE = {
  calm: { open: 0.3, smile: 0.9, brow: [0.02, 0.1], pupil: 0.46 },
  scared: { look: [0.8, -0.3], open: 0.4, smile: -0.7, brow: [0.05, 0.4], pupil: 0.46 },
  sooty: { open: 0, smile: 0.1, brow: [0.05, 0.2], pupil: 0.3 },
  shocked: { open: 0.8, smile: -0.5, brow: [0.05, 0.2], pupil: 0.3 },
};
const SITTING = {
  hip: [0, 0.16, 0],
  feet: [
    [-0.14, -0.02, 0.36],
    [0.14, 0, 0.36],
  ],
  knee: [
    [-0.3, 0.6, 1],
    [0.3, 0.6, 1],
  ],
};
/* he waves; he holds on to his head; he thinks about what he has done */
function sit(hero, x, top, { t, now, scared, sooty, look, size }) {
  const wave = Math.sin(t * 8);
  const shocked = sooty && now < 1.6;
  hero.scale.setScalar(size * 1.15);
  hero.position.set(x - 0.06, top.y + thrown(now, 1.1), 0.22);
  hero.rotation.z = now >= 0 && now < FLY ? (now / FLY) * TAU : 0;
  hero.pose({
    ...SITTING,
    lean: [scared ? 0.1 : -0.04, 0, 0.02 * Math.sin(t)],
    head: [clamp(-look.y * 0.25, -0.3, 0.3), clamp(look.x * 0.5, -0.6, 0.6), 0.05 * Math.sin(t * 1.1)],
    hands: scared
      ? [
          [-0.3, 0.86, 0.12],
          [0.3, 0.86, 0.12],
        ]
      : [[sooty ? -0.42 : -0.36, 0.29, 0.2], sooty ? [0.42, 0.3, 0.2] : [0.46, 0.98 + 0.03 * wave, 0.16]],
    hold: ['open', 'open'],
    turn: [
      [0, 0, scared ? -0.6 : 0],
      [0, 0, scared ? 0.6 : sooty ? 0 : -0.1 + 0.3 * wave],
    ],
    face: {
      look: [look.x, look.y],
      lid: scared ? 1 : blink(t, sooty ? 2.6 : 3.7),
      ...FACE[scared ? 'scared' : shocked ? 'shocked' : sooty ? 'sooty' : 'calm'],
      soot: sooty ? 0.95 : 0,
    },
    wind: sooty ? [0.3, -0.3, -0.1] : [0.6, 0.15, -0.1],
    wave: t * 2.4,
  });
  hero.hair.rotation.x = sooty ? -0.35 : 0;
  hero.hair.scale.y = sooty ? 1.22 : 1;
}
/* the robot has seen this before: he finishes his coffee */
function lean(robot, x, top, { t, now, left, scared, sooty, look, size }) {
  const flinch = scared && left < 0.9;
  const sip = smooth(0, 0.6, t % 5) * smooth(2, 1.4, t % 5);
  robot.scale.setScalar(size * 1.02);
  robot.position.set(x, top.y + thrown(now, 1.7), 0.2);
  robot.rotation.set(0, 0.22, now >= 0 && now < FLY ? (-now / FLY) * TAU : 0);
  robot.pose({
    ...SITTING,
    head: [
      sip * -0.14,
      clamp(look.x * 0.4, -0.5, 0.5) + (scared ? 0.35 : 0),
      sooty ? 0.14 : 0.03 * Math.sin(t),
    ],
    hands: [
      [-0.32, 0.27, 0.16],
      [0.2, 0.36 + 0.12 * sip, 0.38],
    ],
    face: {
      look: scared ? [0.8, 0] : [look.x, look.y],
      lid: blink(t, 3.1),
      mood: sooty ? 'out' : flinch ? 'pinched' : sip > 0.5 ? 'glad' : 'open',
      crack: sooty,
    },
    wind: sooty ? [-0.5, -0.8, 0] : [0.35, 0.1, 0],
    wave: t,
  });
  robot.carry(1, t);
}
/* the dog would do it all again */
function watch(dog, x, top, { t, now, scared, sooty, look, size }) {
  dog.scale.setScalar(size * 0.92);
  dog.position.set(x, top.y + thrown(now, 0.9, 1.1), 0.3);
  dog.rotation.y = scared ? 0.7 : 0.15;
  const pleased = scared || sooty;
  dog.pose({
    sit: 1,
    head: [
      clamp(-look.y * 0.2, -0.2, 0.2),
      scared ? 0.2 : clamp(look.x * 0.5, -0.5, 0.5),
      sooty ? 0.2 : 0.06 * Math.sin(t * 0.9),
    ],
    flap: now >= 0 && now < 1.1 ? 1.1 : 0.08 + 0.05 * Math.sin(t * 3),
    wag: Math.sin(t * (pleased ? 15 : 7)),
    open: pleased ? 0.8 : 0.2,
    face: { look: scared ? [0.8, 0] : [look.x, look.y], lid: blink(t, 4.7), mood: sooty ? 'glad' : 'open' },
  });
}
function fuse(bomb, x, { t, now, left, scared, sooty, size }) {
  const swell = scared ? 1 + 0.22 * smooth(1.3, 0, left) + (left < 1.3 ? 0.03 * Math.sin(t * 50) : 0) : 1;
  bomb.visible = !(sooty && now < 0.5);
  bomb.scale.setScalar(size * 1.05);
  bomb.position.set(x, WALL, 0.25);
  bomb.rotation.y = -0.45;
  bomb.run(scared ? t * 3 : 0, {
    walk: scared ? 0.35 : 0,
    burn: sooty ? 0.06 : scared ? clamp(left / FUSE, 0.05, 1) * 0.8 : 0.7,
    lit: scared ? 1.2 : 0,
    spin: t * 8,
    grin: scared ? 1 : 0,
    hot: scared ? smooth(1.1, 0, left) : 0,
    tilt: sooty ? 0.3 : 0.04 * Math.sin(t * 1.7),
  });
  bomb.core.scale.setScalar(swell);
}
