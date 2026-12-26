/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two characters at work. The robot types the place: at a table, on a ladder, and what he has not typed he fishes
// out of the sea. The dog runs ahead of you with a letter in his mouth, because one of the words is not finished yet.
import { clamp, mix } from '../kit/shape.js';
import { cast, game, spelling } from '../words.js';
import { apps } from '../apps.js';
import { INK } from '../inks.js';
import { ROW, JETTY, ground } from '../place/ground.js';
import { HARBOUR, HILLTOP, LEGS, MORNING, NAME, STREET } from '../walk/stops.js';
import { BOAT, BOTCH, FETCH, LADDER, PERCH, POSES, REST, SWAP, TABLE } from './acts.js';
import { TIP, token } from './props.js';

const AHEAD = 0.16; // how far in front of you he runs, as a part of the way
const CATCH = 9; // seconds from one fish to the next
const FLIGHT = 1.7;
const HOP = 0.7;
const WALK = 2.6; // from the ladder to where he has his coffee
const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const hop = (t, high) => (t < HOP ? Math.sin((t / HOP) * Math.PI) * high : 0);

export function crew(w) {
  const { bot, dog, typewriter, ladder, brush, rod, boat } = w.place.crew;
  bot.poses = POSES;
  const { before, after } = spelling(game);
  const late = after.slice(before.length);
  const carried = late ? token(w.place.stuff, late[0]) : null;
  if (carried) dog.joints.head.add(carried);
  const run = { x: 0, z: 0, a: 0, v: 0, hop: 9 }; // the dog on his way
  const met = { bot: 9, dog: 9 }; // how long ago you said hello
  let where = -1; // the stop the robot is at
  let caught = -1;
  let idle = 0; // how long the newest wall has been done
  const spot = (list, i) => ({ ...list[i], ...(w.tall ? list[i].tall : null) });
  const stop = () => (w.at[2] > SWAP ? Math.min(w.at[0] + 1, BOTCH.length - 1) : w.at[0]);

  function settle() {
    const i = stop();
    const { at, turn, size, pose } = spot(BOTCH, i);
    where = i;
    bot.group.scale.setScalar(size);
    bot.group.rotation.set(0, turn ?? ROW.a - 0.35, 0);
    typewriter.visible = i === NAME;
    ladder.visible = i === STREET;
    brush.visible = i === STREET;
    rod.visible = i === HARBOUR;
    boat.visible = i === MORNING;
    if (w.typeset.done >= 1) idle = WALK;
    bot.pose(pose, { snap: true }).look(0, 0).feel(null);
    if (at) bot.group.position.set(at[0], ground(...at), at[1]);
  }

  const ACTS = [
    // at his table
    (g) => {
      const { turn, size } = spot(BOTCH, NAME);
      const reach = TABLE * (size / 2);
      typewriter.scale.setScalar(size / 2);
      typewriter.position.set(
        g.position.x + Math.sin(turn) * reach,
        0,
        g.position.z + Math.cos(turn) * reach,
      );
      typewriter.position.y = ground(typewriter.position.x, typewriter.position.z) - 0.05;
      g.position.y = typewriter.position.y;
      typewriter.rotation.y = turn + Math.PI;
      typewriter.carriage.position.x = 0.45 - ((w.t * 0.22) % 1) * 0.9;
      bot.pose(met.bot < 1.6 ? 'wave' : 'type');
    },
    // on the ladder, one line lower every time a line is done
    (g, dt) => {
      const foot = ground(...LADDER.at);
      const wall = w.place.newest.plot[4];
      ladder.position.set(LADDER.at[0], foot - 0.2, LADDER.at[1]);
      ladder.rotation.set(LADDER.lean, LADDER.turn, 0, 'YXZ');
      const busy = w.typeset.done < 1;
      idle = busy ? 0 : idle + dt;
      const up = Math.max(w.tall ? PERCH : 0, (1 - w.typeset.done) * wall - 1.35);
      const gone = w.tall ? 0 : clamp(idle / WALK);
      const [x, z] = [
        mix(LADDER.at[0], REST[0], gone),
        mix(LADDER.at[1] + up * LADDER.lean + 0.6, REST[1], gone),
      ];
      g.position.set(x, gone ? ground(x, z) : foot + up, z);
      g.rotation.y = busy ? BOTCH[STREET].turn : gone > 0 && gone < 1 ? Math.PI / 2 : -0.35;
      brush.visible = busy;
      bot.pose(met.bot < 1.6 ? 'wave' : busy ? 'print' : gone > 0 && gone < 1 ? 'walk' : 'mug');
    },
    // on the jetty, with a line in the water
    (g, dt) => {
      const { up, size } = BOTCH[HARBOUR];
      g.position.y = up - 0.12 * size;
      const water = -(g.position.y / size);
      const part = (w.t % CATCH) / CATCH;
      const n = Math.floor(w.t / CATCH);
      const pull = clamp((part - 0.62) / 0.12) * clamp((0.97 - part) / 0.05);
      const bite = part > 0.55 && part < 0.62 ? Math.sin(w.t * 26) * 0.12 : 0;
      const end = mix(water, TIP.y - 1.15, pull);
      const sway = Math.sin(w.t * 2.1) * 0.12 * pull;
      rod.line.scale.set(1, TIP.y - end, 1);
      rod.line.rotation.x = sway;
      rod.float.visible = pull < 0.05;
      rod.float.position.set(TIP.x, water + 0.05 + Math.sin(w.t * 1.7) * 0.05 - Math.abs(bite), TIP.z);
      rod.catches.forEach((o, k) => {
        o.visible = pull > 0.02 && k === n % rod.catches.length;
        o.position.set(TIP.x, end - 0.55, TIP.z + sway);
        o.rotation.y = Math.sin(w.t * 1.3) * 0.7 - 1.2;
      });
      if (pull > 0.5 && caught !== n) {
        caught = n;
        if (dt) w.noise('splash');
      }
      // he shows you what he has got
      bot
        .pose('fish')
        .look(pull > 0.3 || met.bot < 2 ? 1 : 0.1, 0)
        .feel(pull > 0.3 ? 'happy' : null);
    },
    // on the blocks, or next to whatever is there instead
    (g) => {
      const { hill } = w;
      const flying = hill.since < FLIGHT;
      hill.beside(g);
      if (flying) g.position.y += Math.sin((hill.since / FLIGHT) * Math.PI) * 9;
      g.rotation.x = flying ? (hill.since / FLIGHT) * -Math.PI * 2 : 0;
      const glad = hill.since < 14 && !flying;
      bot.pose(hill.burning >= 0 ? 'brace' : glad ? 'cheer' : met.bot < 2 ? 'cheer' : 'wave');
    },
    // out on the water before anybody is up
    (g) => {
      const bob = Math.sin(w.t * 1.1) * 0.1;
      boat.position.set(BOAT.at[0], bob, BOAT.at[1]);
      boat.rotation.set(Math.sin(w.t * 0.7) * 0.03, BOAT.turn, Math.sin(w.t * 0.9) * 0.04, 'YXZ');
      g.position.y = BOAT.deck + bob;
      bot.pose('sit').look(met.bot < 2.5 ? 1 : 0.15, 0.1);
    },
  ];

  // the dog keeps ahead of you
  function follow(dt) {
    const [i, , x] = w.at;
    const next = x >= 0.9 ? i + 1 : i;
    const home = spot(FETCH, next);
    let [tx, tz] = home.at ?? w.hill.head();
    if (x > 0.08 && x < 0.9 && LEGS[i]) {
      const p = LEGS[i].getPointAt(clamp(x * x * (3 - 2 * x) + AHEAD));
      [tx, tz] = [p.x + 1.6, p.z];
    }
    const [dx, dz] = [tx - run.x, tz - run.z];
    const far = Math.hypot(dx, dz);
    run.v = mix(run.v, far > 0.25 ? clamp(far * 1.4, 0, 26) : 0, 1 - Math.exp(-dt * 5));
    if (far > 0.25) {
      const step = Math.min(far, run.v * dt);
      run.x += (dx / far) * step;
      run.z += (dz / far) * step;
    }
    const to = far > 0.8 ? Math.atan2(dx, dz) : home.turn;
    run.a += near(to, run.a) * (1 - Math.exp(-dt * 6));
    dog.pose(far > 0.8 ? 'trot' : met.dog < 1.6 ? 'bow' : w.hill.since < 12 && i === HILLTOP ? 'bow' : 'sit');
    const size = dog.group.scale.x || home.size;
    dog.group.scale.setScalar(mix(size, home.size, 1 - Math.exp(-dt * 3)));
  }

  // what he stands on: the grass, the jetty, the boat, or nothing, and then he swims
  function floor(x, z) {
    if (x > 26 && x < 53 && Math.abs(z - JETTY) < 2) return 1.55;
    if (boat.visible && Math.hypot(x - BOAT.at[0], z - BOAT.at[1]) < BOAT.wide)
      return BOAT.deck + Math.sin(w.t * 1.1) * 0.1;
    return Math.max(ground(x, z), -0.55 * dog.group.scale.x);
  }

  return {
    meet(who) {
      met[who] = 0;
      if (who === 'dog') {
        w.says.say(dog.group, 'wuf', INK.teal, 4);
        return w.noise('bark');
      }
      w.says.say(bot.group, `I am ${cast.robot}`, INK.shell, 6);
      w.noise('hello');
      if (where === NAME) w.place.name.forEach((g, k) => (g.userData.hop = -k * 0.09));
    },
    // straight to where he would be by now
    place() {
      const home = spot(FETCH, w.at[0]);
      const [x, z] = home.at ?? w.hill.head();
      Object.assign(run, { x, z, a: home.turn, v: 0 });
      dog.group.scale.setScalar(home.size);
      dog.pose('sit', { snap: true });
      settle();
    },
    tick(dt) {
      met.bot += dt;
      met.dog += dt;
      if (stop() !== where) settle();
      follow(dt);
      ACTS[where](bot.group, dt);
      bot.tick(dt);
      dog.tick(dt);
      if (carried) carried.visible = !(w.hill.since < 16) && (apps.at === 0 || w.at[0] !== HILLTOP);
    },
    draw() {
      const g = dog.group;
      g.position.set(run.x, floor(run.x, run.z) + hop(met.dog, 2.4), run.z);
      g.rotation.y = run.a;
    },
  };
}
