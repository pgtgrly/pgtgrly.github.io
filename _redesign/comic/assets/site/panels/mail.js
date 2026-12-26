/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters page: more post than one desk can hold. The bomb goes past behind it, and the dog goes after the bomb with a letter for it.
import * as T from '../kit/three.min.js';
import { at, box, V } from '../kit/geo.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { Dog } from '../cast/dog.js';
import { solid } from '../cast/gear.js';
import { Hero } from '../cast/hero.js';
import { merge, P, pen, tint } from '../pen.js';
import { blink, cam, flat } from './props.js';

const [PILE, FLYING, READ] = [64, 9, 6];
const WOW = 1.2; // seconds everything is in the air for
const ROUND = 5; // seconds to read one letter and throw it away
const LAP = 9.4; // how far the bomb runs before it comes round again
const WRITING =
  'vec2 q=vP.xy;float d=abs(q.y-.155+(.25-abs(q.x))*.62);if(d<.007&&vP.z<-.008)K=1.;if(vP.z>.008)for(int i=0;i<3;i++)if(abs(q.y+float(i)*.045)<.006&&q.x>-.16&&q.x<.08-float(i)*.05)K=1.;';

const post = () => {
  const dice = rng(21);
  const paper = pen({ frag: WRITING });
  const letter = () => {
    const m = solid(
      merge([
        P(box(0.5, 0.32, 0.02, 0.004, 1), [0, 0, 0], { id: 70 + ((dice() * 20) | 0) }),
        P(at(box(0.06, 0.075, 0.025), 0.19, 0.1, 0), tint(0, 90, 60), { id: 95, line: 0.6 }),
      ]),
      paper,
    );
    m.r = [dice(), dice(), dice()];
    return m;
  };
  const pile = Array.from({ length: PILE }, () => {
    const m = letter();
    const side = dice() < 0.5 ? -1 : 1;
    const out = Math.abs(dice() + dice() - 1);
    m.position.set(side * (1.75 + out * 2.6), 0.04 + (1 - out) * dice() * 0.95, 0.1 + dice() * 1.1);
    m.rotation.set(-1.2 + dice() * 0.9, dice() * 3, (dice() - 0.5) * 0.6);
    m.low = m.position.y;
    return m;
  });
  const flying = Array.from({ length: FLYING }, letter);
  const done = Array.from({ length: READ }, (_, i) => {
    const m = letter();
    m.position.set(0.72 + dice() * 0.12, 0.92 + i * 0.024, 0.4);
    m.rotation.set(-Math.PI / 2, 0, dice() - 0.5);
    return m;
  });
  return { pile, flying, done, open: letter(), carried: letter() };
};
const desk = () =>
  solid(
    merge([
      P(at(box(2.6, 0.09, 0.95, 0.02), 0, 0.86, 0.35), tint(10, 50, 85), { id: 10 }),
      ...[-1.15, 1.15].map((x) =>
        P(at(box(0.12, 0.84, 0.7, 0.01), x, 0.42, 0.35), tint(20, 60, 90), { id: 11 }),
      ),
    ]),
  );
const DOTS =
  'c=vec3(0.,.52,.16);vec2 k=fract(q*1.7+vec2(step(.5,fract(q.y*.85))*.5,0.))-.5;if(length(k)<.13)c=vec3(0.,.2,.04);';

export function mail(v) {
  const scene = new T.Scene();
  const c = cam(22, [0, 1.3, 7], [0, 1, 0]);
  const [hero, bomb, dog, all] = [new Hero(), new Bomb(), new Dog(), post()];
  scene.add(
    flat(30, 14, DOTS, -3, 1.6),
    solid(P(at(box(30, 0.2, 9), 0, -0.1, 0), tint(45, 0, 60), { id: 9 })),
    desk(),
    ...all.pile,
    ...all.flying,
    ...all.done,
    all.open,
    all.carried,
    hero,
    bomb,
    dog,
  );
  hero.position.set(0, 0.28, -0.25);
  hero.scale.setScalar(1.15);
  Object.assign(v, { scene, cam: c, sun: [-0.6, 0.9, 0.7], span: 4, at: [0, 0.8, 0.3], line: 2.3 });
  v.anchor = { hero: () => hero.mouth() };
  v.fit = (w, h) => {
    const near = w / h < 1.4;
    c.position.set(0, 1.35, near ? 8.2 : 6.6);
    c.lookAt(0, near ? 1.12 : 0.98, 0);
  };
  let up = -9;
  v.tap = (ray, S) => {
    up = v.t;
    for (const m of all.pile) m.v = 2 + m.r[0] * 3.4;
    S.sound('paper');
  };
  v.step = (dt, S, t) => {
    const wow = t - up < WOW;
    const thrown = smooth(3.9, 4.3, t % ROUND);
    answer(hero, { t, wow, thrown, look: S.gaze(v, hero, 0.8), watched: !!S.point(v), sooty: S.boom });
    hold(all.open, hero, thrown, wow);
    drift(all.flying, t);
    fall(all.pile, dt);
    deliver({ bomb, dog, letter: all.carried }, S, t);
  };
  return v;
}

function answer(hero, { t, wow, thrown, look, watched, sooty }) {
  const reading = Math.sin(t * 1.9);
  hero.pose({
    hip: [0, 0.5, 0],
    lean: [0.06, 0, 0],
    head: [
      wow ? -0.35 : watched ? -look.y * 0.2 : 0.22,
      watched ? clamp(look.x * 0.5, -0.5, 0.5) : -0.1 + 0.16 * reading,
      0,
    ],
    hands: wow
      ? [
          [-0.5, 1.05, 0.1],
          [0.5, 1.05, 0.1],
        ]
      : [
          [-0.22, 0.74, 0.42],
          [mix(0.2, 0.5, thrown), mix(0.74, 1.02, thrown), mix(0.42, 0.1, thrown)],
        ],
    hold: wow ? ['open', 'open'] : ['grip', thrown > 0.5 ? 'open' : 'grip'],
    face: {
      look: wow ? [0, 0.7] : watched ? [look.x, look.y] : [reading * 0.6, -0.7],
      open: wow ? 0.7 : 0.1,
      smile: wow ? 0.3 : 0.6,
      brow: [wow ? 0.05 : 0, 0.1],
      lid: blink(t, 3.1),
      soot: sooty ? 0.85 : 0,
    },
    wave: t * 2,
  });
}
function hold(letter, hero, thrown, wow) {
  const [a, b] = hero.hands.map((h) => h.getWorldPosition(V()));
  letter.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.1, a.z + 0.02);
  letter.rotation.set(0.5, Math.PI, thrown * 5);
  letter.scale.setScalar(1.25);
  if (thrown > 0)
    letter.position.set(mix(letter.position.x, 2.4, thrown), 1.4 + Math.sin(thrown * 3) * 0.7, 0.3);
  letter.visible = !wow;
}
function drift(letters, t) {
  letters.forEach((m, i) => {
    const k = (t * (0.16 + 0.08 * m.r[0]) + m.r[1]) % 1;
    m.position.set((m.r[2] - 0.5) * 7.6 + Math.sin(k * 9 + i) * 0.35, 3.1 - k * 3.2, -0.6 + m.r[0] * 1.5);
    m.rotation.set(Math.sin(k * 11 + i), k * 6 + i, Math.cos(k * 9 + i) * 0.8);
  });
}
function fall(pile, dt) {
  for (const m of pile) {
    if (!m.v) continue;
    m.v -= 7 * dt;
    m.position.y = Math.max(m.low, m.position.y + m.v * dt);
    m.rotation.z += dt * 4 * (m.r[1] - 0.5);
    if (m.position.y === m.low) m.v = 0;
  }
}
function deliver({ bomb, dog, letter }, S, t) {
  const calm = S.fuse === 'out';
  const x = -4.6 + ((t * 1.2) % LAP);
  bomb.position.set(calm ? -0.86 : x, calm ? 0.9 : 0, calm ? 0.42 : -1.05);
  bomb.scale.setScalar(calm ? 0.72 : 0.95);
  bomb.rotation.y = calm ? 0.3 : 1;
  bomb.run(calm ? 0 : t * 2.4, {
    walk: calm ? 0 : 1,
    burn: S.burn,
    lit: calm ? 0 : 1,
    spin: t * 6,
    grin: calm ? 0 : 0.6,
    legs: !calm,
    tilt: calm ? 0.04 * Math.sin(t * 2) : 0,
  });
  // on a quiet day he waits by the desk with it
  dog.position.set(calm ? -1.62 : x - 1.25, 0, calm ? 0.95 : -1.05);
  dog.rotation.y = calm ? 0.55 : 1.15;
  dog.scale.setScalar(calm ? 0.95 : 1);
  dog.pose({
    step: x * 0.8,
    run: calm ? 0 : 1,
    sit: calm ? 1 : 0,
    head: calm ? [-0.05, 0, 0.12] : [-0.1, -0.3, 0],
    flap: calm ? 0.06 : 0.35 + 0.25 * Math.sin(x * 5),
    wag: Math.sin(t * 13),
    open: 0.25,
    face: { look: [0.3, 0.1], lid: blink(t, 3.7), mood: calm ? 'glad' : 'open' },
  });
  letter.position.copy(dog.teeth()).add(V(0.02, -0.02, 0.06));
  letter.rotation.set(0.15, dog.rotation.y * 0.45, 0.1 * Math.sin(t * 9));
  letter.scale.setScalar(1.05);
}
