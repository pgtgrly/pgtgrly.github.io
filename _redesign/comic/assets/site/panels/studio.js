/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: its own mark, on the loose. The robot keeps an eye on the fuse, over a mug of coffee. The dog would like to be thrown something.
import { printed } from '../story.js';
import * as T from '../kit/three.min.js';
import { at, box, V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { Dog } from '../cast/dog.js';
import { INKS as I, solid } from '../cast/gear.js';
import { Robot } from '../cast/robot.js';
import { P, tint } from '../pen.js';
import { apps } from '../apps.js';
import { mark, pops, word } from './lettering.js';
import { blink, cam, flat, half, still } from './props.js';

const FOV = 24;
const [NEAR, FAR] = [7.4, 20.4]; // the camera, for a wide panel and for a tall one
const SIP = 7; // seconds from one sip to the next
// the fuse is pinched, his fingers find out, and he goes back to his place: seconds after the button
const [PINCH, HOT, HOME] = [0.42, 0.75, 2.1];

const noise = (text, look) => word(text, { height: 0.36, depth: 0.08, weight: 0.15, a: [0, 0, 0], ...look });

export function studio(v) {
  const scene = new T.Scene();
  const c = cam(FOV, [0, 1.15, NEAR], [0, 1.05, 0]);
  const [bomb, robot, dog] = [new Bomb(false), new Robot(), new Dog()];
  const badge = new T.Group(); // the studio's mark: a bomb on an orange disc
  const disc = still(solid(P(new T.CircleGeometry(1.52, 96), I.orange, { flat: 1, id: 45 })));
  const rim = still(solid(P(new T.RingGeometry(1.5, 1.72, 96), [0, 0, 0], { flat: 1, id: 46, line: 1.4 })));
  disc.position.set(0, 1.12, -1.4);
  rim.position.set(0, 1.12, -1.38);
  badge.add(bomb, disc, rim);
  bomb.position.y = 0.1;
  bomb.scale.setScalar(1.75);
  const pff = noise('PFF', { b: tint(20, 0, 0), side: tint(70, 20, 0) });
  const woof = noise('WOOF', { b: tint(0, 10, 60), side: tint(0, 70, 100) });
  const clear = { value: new T.Vector2(0, 9) }; // no stars where the words are
  scene.add(
    badge,
    robot,
    dog,
    pff,
    woof,
    flat(
      40,
      20,
      'K=1.;vec2 i=floor(q*5.),f=fract(q*5.)-.5;if(!(q.x>uSky.x&&q.y<uSky.y)&&h2(i)>.965&&length(f)<.10+.1*h2(i+3.))K=0.;',
      -5,
      2,
      { uSky: clear },
      'uniform vec2 uSky;',
    ),
    solid(P(at(box(40, 0.2, 5), 0, -0.1, 0.5), tint(80, 55, 10), { dark: 0.5 })),
  );
  Object.assign(v, {
    scene,
    cam: c,
    sun: [-0.6, 0.85, 0.8],
    span: 3.4,
    at: [-1, 1, 0],
    line: 2.6,
    blacks: [0.25, 0.46],
    anchor: {},
  });
  let place = {};
  v.fit = (w, h) => {
    const wide = w / h;
    // The print hangs above the words across the whole stacked layout.
    const tall = matchMedia('(max-width: 47rem)').matches;
    const d = tall ? FAR * Math.max(1, 0.77 / wide) : NEAR;
    const H = d * half(FOV);
    badge.position.x = tall ? 0 : Math.min(0, 2.45 - H * wide);
    c.position.set(0, 1.15, d);
    const Y = tall ? 3.08 - H : 1.06;
    const deep = (d + 5) / d;
    c.lookAt(0, Y, 0);
    clear.value.set(
      tall ? -99 : -0.04 * H * wide * deep,
      1.15 + (Y - 1.15) * deep + H * deep * (tall ? 0.06 : 0.74),
    );
    const x = badge.position.x;
    place = tall
      ? { robot: 2.35, dog: -2.35, size: 1.2, reach: 0.86 }
      : { robot: Math.min(x + 1.98, -0.5), dog: x - 1.1, size: 1.02, reach: 0.68 };
    v.at = [x, 1, 0];
  };

  let print,
    role,
    flip = 0,
    pose = 0;
  v.turn = (app) => {
    const visible = !!printed();
    bomb.visible = !visible;
    if (visible) {
      role = app.motion;
      if (!print) {
        print = mark(app, { a: tint(0, 0, 0), b: tint(0, 18, 65), side: tint(100, 65, 0) });
        badge.add(print);
      } else print.print(app);
      // Float the plate just off its orange backing so that perspective
      // keeps the two concentric, even at the edge of a wide panel.
      print.scale.setScalar(2.08);
      print.position.set(0, 1.28, -0.98);
      pose = 0;
      flip = 0;
    }
    if (print) print.visible = visible;
  };
  v.turn(apps.app);
  v.flip = (S) => {
    flip = S.still ? 0 : 1;
    if (S.still) pose = pose > 0 ? -0.2 : 0.2;
    since.wave = v.t;
    since.bark = v.t;
    S.sound('pop');
  };
  let was = 'lit';
  const since = { pinch: -9, bark: -9, wave: -9 };
  v.tap = (ray, S) => {
    const hit = (o) => ray.intersectObject(o, true).length;
    if (hit(dog)) {
      since.bark = v.t;
      S.sound('bark');
    } else if (hit(robot)) {
      since.wave = v.t;
      S.sound('hello');
    } else if (printed()) v.flip(S);
    else S.choose(S.fuse === 'out' ? 'lit' : 'out');
  };
  v.step = (dt, S, t) => {
    if (S.fuse !== was) {
      was = S.fuse;
      if (was === 'out') since.pinch = t;
    }
    if (print?.visible) {
      flip = Math.max(0, flip - dt * 1.3);
      const w = S.still ? 0 : t,
        phase = Math.sin(w * 2.35);
      print.rotation.set(
        0.06 * phase,
        (role === 'attract' ? 0.43 : 0.18) * phase + flip * Math.PI * 2,
        pose + (role === 'orbit' ? 0.18 : 0.065) * phase,
      );
      print.position.y =
        1.28 + 0.105 * Math.sin(Math.PI * flip) + (role === 'pour' ? 0.15 * Math.abs(phase) : 0.036 * phase);
      print.position.x = role === 'orbit' ? 0.14 * phase : 0;
    }
    const k = print?.visible ? 9 : t - since.pinch;
    const lit = S.fuse !== 'out' || k < PINCH;
    const look = S.gaze(v, bomb, 0.7);
    bomb.rotation.y = clamp(look.x * 0.5, -0.5, 0.5);
    bomb.run(lit ? t * 2.6 : 0, {
      walk: lit ? 0.9 : 0,
      burn: 0.8,
      lit: lit ? 1 : 0,
      spin: t * 6,
      grin: lit ? 0.6 + 0.3 * Math.sin(t * 8) : 0,
      tilt: lit ? 0 : 0.06 * Math.sin(t * 1.5),
    });
    const spark = (print?.visible ? print : bomb.star).getWorldPosition(V());
    mind(robot, { t, k, spark, place, lit, S, v, hello: t - since.wave });
    wait(dog, { t, bark: t - since.bark, spark, place, lit, S, v });
    pops(pff, k - PINCH, 1.1);
    pff.position.set(spark.x - 0.72, spark.y + 0.1, 1);
    pff.rotation.z = 0.2;
    pops(woof, t - since.bark, 0.9);
    woof.position.copy(dog.head.getWorldPosition(V())).add(V(0.1, 0.62 * place.size, 0.6));
    woof.rotation.z = 0.14;
  };
  return v;
}

/* the robot stands by with his coffee. When somebody asks him to, he pinches the fuse with two fingers, and it hurts */
function mind(robot, { t, k, spark, place, lit, S, v, hello }) {
  const go = smooth(0, 0.3, k) * (1 - smooth(1.5, HOME, k));
  const hurt = k > HOT && k < HOME;
  const wave = hello < 1.6;
  const sip = lit || k > HOME ? smooth(0, 0.5, t % SIP) * smooth(2.2, 1.7, t % SIP) : 0;
  const look = S.gaze(v, robot, 0.8);
  robot.scale.setScalar(place.size);
  robot.position.set(mix(place.robot, spark.x + place.reach, go), 0, mix(0.7, 0.95, go));
  robot.rotation.y = mix(-0.42, -0.75, go);
  robot.updateMatrixWorld(true);
  const tip = robot.worldToLocal(spark.clone());
  const idle = wave ? [-0.44, 1.02, 0.14] : [-0.3, 0.52, 0.16];
  const burnt = [-0.36 + 0.07 * Math.sin(t * 34), 0.82 + 0.05 * Math.sin(t * 27), 0.3];
  robot.pose({
    hip: [0, 0.5 + 0.008 * Math.sin(t * 2.4) + (hurt ? 0.05 * Math.abs(Math.sin(t * 9)) : 0), 0],
    lean: [0, 0, 0.12 * go],
    head: [sip * -0.16 - look.y * 0.15, look.x * 0.35 - 0.12, 0.05 * Math.sin(t * 0.9) - 0.08 * go],
    hands: [
      hurt
        ? burnt
        : go > 0.02
          ? [mix(idle[0], tip.x + 0.03, go), mix(idle[1], tip.y - 0.12, go), mix(idle[2], tip.z, go)]
          : idle,
      [mix(0.34, 0.2, sip), mix(0.58, 0.72, sip), mix(0.3, 0.42, sip)],
    ],
    hold: [hurt || wave ? 'open' : go > 0.3 ? 'point' : 'grip', 'grip'],
    turn: [
      [0, 0, wave ? 0.3 * Math.sin(t * 10) : 0],
      [0, 0, 0],
    ],
    face: {
      look: go > 0.1 ? [-0.8, 0.5] : [look.x, look.y],
      lid: go > 0.1 && !hurt ? 0.55 : blink(t, 3.4),
      mood: hurt ? 'pinched' : sip > 0.5 || wave ? 'glad' : S.boom ? 'out' : 'open',
      crack: S.boom,
    },
    wind: [hurt ? 0.5 * Math.sin(t * 20) : 0.1, 0, 0],
    wave: t,
  });
  robot.carry(1, t);
}

/* the dog sits as close as he is allowed to, and watches the spark */
function wait(dog, { t, bark, spark, place, lit, S, v }) {
  const loud = bark < 0.55;
  const look = S.gaze(v, dog, 0.9);
  dog.scale.setScalar(place.size * 0.98);
  dog.position.set(place.dog, 0, 0.95);
  dog.rotation.y = 0.45;
  const up = spark.x > place.dog && lit ? 0.32 : 0.05;
  dog.pose({
    sit: 1,
    hop: loud ? 0.09 * Math.sin((bark / 0.55) * Math.PI) : 0,
    head: [
      loud ? -0.35 : -up + 0.03 * Math.sin(t * 5),
      S.hand ? look.x * 0.45 : 0.25 * lit,
      lit ? 0.05 : 0.24,
    ],
    flap: loud ? 0.75 : 0.06 + 0.05 * Math.sin(t * 3),
    wag: Math.sin(t * (lit ? 15 : 4)),
    open: loud ? 1 : lit ? 0.55 + 0.15 * Math.sin(t * 9) : 0.1,
    face: {
      look: S.hand ? [look.x, look.y] : [0.5, lit ? 0.7 : 0],
      lid: blink(t, 4.1),
      mood: loud ? 'pinched' : S.boom ? 'out' : 'open',
      crack: false,
    },
  });
}
