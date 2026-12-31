/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch do, place by place. There are only the two of them, so they are wherever the reader is.
import { clip, ease, max, min, mix, sin, TAU } from './paintbox.js';

const blinks = (t, by = 0) => ((((t + by) % 3.7) + 3.7) % 3.7 < 0.13 ? 1 : 0);
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

export function acting(k, crew) {
  const { e, W, beds } = k,
    [name, , , writing] = beds,
    beam = -name.y + 4 * e;
  let tapped = 9,
    chase = 0,
    was = 0,
    pace = 0,
    jump = 0,
    vy = 0,
    ride = 3.6,
    hand = null;
  const say = () => (tapped = 0);

  // between the menu and the first box there is only so much room
  const tall = min(1.1, max(0.5, (name.y - (k.wide ? 56 : 94)) / (108 * e)));
  // on the first box: he has pulled the chain, and now has to live with it
  const first = {
    y: name.y - 60 * e,
    play(t) {
      const on = k.pieces[0].t,
        glare = clip(1 - (on - 0.35) / 2.2) * clip((on - 0.2) * 9),
        cheer = tapped < 1.4 ? 1 : 0,
        wave = cheer || (t % 9 > 6.6 && t % 9 < 8.2) ? 1 : 0,
        up = on < 0.12 ? 1 : 0;
      const x = k.cup - (k.wide ? 150 : 104) * e;
      crew.botch({
        at: [x, beam + (cheer ? Math.abs(sin(tapped * 9)) * 9 * e : 0), -18 * e],
        big: tall * 0.92 * e,
        turn: mix(0.25, 0.75, glare),
        lean: -0.2 * glare,
        crouch: up ? 0.5 : 0.08 + 0.05 * sin(t * 2),
        look: wave ? [-0.2, 0.05] : [mix(0.35 * sin(t * 0.7) + 0.25, 0.6, glare), 0.1],
        arms: [wave ? 2.7 + 0.25 * sin(t * 13) : 0.25, glare > 0.1 || up ? 2.2 : 0.3],
        out: [wave ? 0.45 : 0.3, glare > 0.1 ? 0.1 : 0.3],
        bend: [0.35, glare > 0.1 ? 0.9 : 0.5],
        visor: 1 - 0.95 * ease(glare * 1.6),
        blink: blinks(t),
        wag: sin(t * 3) * 0.4 + cheer * sin(t * 18),
      });
      crew.fetch({
        at: [x - 84 * e * tall, beam, -10 * e],
        big: tall * 1.02 * e,
        turn: -0.5,
        sit: 1,
        howl: 0.15 + 0.1 * sin(t * 1.3) + cheer * 0.5,
        wag: t * (cheer ? 22 : 9),
        flap: glare * 0.8 * (1 + 0.4 * sin(t * 20)),
        blink: blinks(t, 1.4),
      });
    },
  };

  // under the first box: he knocks out the plug, the dog runs along the trough with the iron, right past the eye
  const { at, one, two, from } = k.first,
    path = [[from - 70 * e, one[0][1] + 13 * e, 20 * e], one[1].map((v, i) => v + [6, 13, 6][i] * e)],
    then = [two[0].map((v, i) => v + [10, 13, 26][i] * e), [two[1][0] - 70 * e, two[1][1] + 13 * e, 34 * e]];
  const under = {
    y: (at.page[0] + at.page[1]) / 2,
    play(t, s, dt) {
      const plug = k.pieces.find((q) => q.plug === name),
        band = k.pieces[k.pieces.indexOf(plug) + 1].band;
      const hit = plug.t < 0 ? 0.3 + 0.3 * sin(t * 3) : clip(1 - plug.t * 2.4);
      const floor = at(0.27) + 14 * e;
      crew.botch({
        at: [from - 92 * e, floor, -30 * e],
        big: 0.98 * e,
        turn: plug.t < 1.5 ? 0.7 : 0.15,
        look: plug.t < 1.5 ? [0.5, 0.7] : [0.3 * sin(t * 0.8), 0.2],
        arms: [1.4, 2.1 + 0.35 * hit],
        out: [0.2, 0.1],
        bend: [0.6, 0.35],
        lean: -0.1 + 0.2 * hit,
        hold: 'rod',
        aims: [0.62, 0.78, 0.1],
        blink: blinks(t),
        wag: sin(t * 4) * 0.5,
      });
      // the dog is where the head of the iron is
      const run = clip((band.head - Math.abs(at.long) * 0.27) / (band.long * 0.7)),
        want = plug.t < 0 ? 0 : min(run, 1);
      chase += clip(want - chase, -dt * 1.2, dt * 1.2);
      const speed = dt ? Math.abs(chase - was) / dt : 0;
      was = chase;
      pace += (clip(speed * 3) - pace) * min(1, dt * 8);
      const leap = clip((chase - 0.44) / 0.14),
        p = chase < 0.44 ? between(path[0], path[1], chase / 0.44) : chase > 0.58 ? between(then[0], then[1], (chase - 0.58) / 0.42) : between(path[1], then[0], ease(leap)); // prettier-ignore
      if (leap > 0 && leap < 1) p[1] += 46 * e * sin(leap * Math.PI);
      const back = chase < 0.44,
        rest = 1 - pace;
      crew.fetch({
        at: p,
        big: 0.92 * e,
        turn: (back ? Math.PI + 0.5 : 0.55) + rest * (back ? -0.2 : -0.75),
        run: chase * 11,
        pace,
        sit: rest * 0.9,
        wag: t * 14,
        flap: pace * 0.8,
        howl: rest * 0.15,
        blink: blinks(t, 2),
      });
    },
  };

  // at the hammer: he turns the bar, and every blow throws the dog into the air
  const { hammer, tank, wheel } = k;
  const strike = {
    y: -hammer.y - 40 * e,
    play(t, s, dt) {
      const q = hammer.t,
        lifted = q > 0.55 && q < 2.3 ? 1 : 0,
        roll = sin(clip((q - 0.7) / 0.6) * Math.PI);
      if (hammer.strike) vy = 330;
      jump = max(0, jump + vy * dt);
      vy = jump > 0 ? vy - 1500 * dt : 0;
      const [hx, hy, hz] = hand ?? [0, 0, 0],
        far = [hammer.x - hammer.bar.w * 0.4 - hx, hammer.y + 22 * e - hy, hammer.back - hz];
      const x = max(44 * e, hammer.x - hammer.w * 0.5 - 24 * e),
        z = 18 * e;
      hand = crew.botch({
        at: [x + 8 * e, hammer.floor + jump * 0.35 * e, z],
        big: 1.02 * e,
        turn: lifted ? 0.55 : 0.95,
        look: lifted && q > 1.4 ? [-0.6, 0.15] : [0.35, 0.15],
        crouch: q < 0.3 ? 0.8 * (1 - q / 0.3) : q > 2.35 ? 0.5 : 0.05,
        lean: 0.12,
        arms: [1.05 + 0.2 * roll, 1.3 + 0.3 * roll],
        out: [-0.1, 0.05],
        bend: [0.3, 0.2],
        hold: 'rod',
        aims: far,
        visor: q > 2.2 || q < 0.55 ? 0.04 : 1,
        blink: blinks(t),
        wag: sin(t * 5) * 0.4 + (q < 0.5 ? sin(t * 40) : 0),
      });
      crew.fetch({
        at: [hammer.x + hammer.w * 0.36, hammer.floor, z + 8 * e],
        big: 1.05 * e,
        turn: Math.PI + 0.62,
        hop: jump,
        sit: jump > 2 ? 0 : 0.85,
        howl: jump > 2 ? 0.5 : 0.05,
        flap: jump > 2 ? 1.4 : 0,
        wag: t * 9,
        blink: jump > 2 ? 1 : blinks(t, 1),
      });
    },
  };

  // at the tank: he lets the bell down, and gets the steam
  const cool = {
    y: -tank.y,
    play(t) {
      const q = tank.t,
        down = q > 1.2 && q < 2.4,
        wet = q > 2 && q < 4.4;
      const x = tank.x + tank.w * 0.5 - (k.wide ? 70 : 40) * e;
      crew.botch({
        at: [x, tank.top + 17 * e, -4 * e],
        big: 0.94 * e,
        turn: -0.55,
        look: wet ? [0.5, 0.1] : [-0.35, down ? -0.3 : 0.3],
        lean: wet ? -0.25 : 0.05,
        arms: [
          wet ? 2.2 : 1.9 + (down ? 0.5 * sin(t * 12) : 0),
          wet ? 0.6 : 2.4 - (down ? 0.5 * sin(t * 12) : 0),
        ],
        out: [0.15, 0.2],
        bend: [wet ? 1.2 : 0.4, 0.4],
        blink: wet ? 1 : blinks(t),
        wag: sin(t * 4) * 0.5,
      });
      const lookers = tank.x - tank.w * 0.3;
      crew.fetch({
        at: [lookers, tank.floor - 20 * e, 90 * e],
        big: 1.02 * e,
        turn: 0.5 + 0.2 * sin(t * 0.7),
        sit: 1,
        howl: 0.35 + 0.1 * sin(t * 2),
        wag: t * (wet ? 18 : 7),
        flap: wet ? 0.8 : 0,
        blink: blinks(t, 0.8),
      });
    },
  };

  // on the wheel: the empty buckets go up again, and he rides in one until it gets too hot
  const round = {
    y: -wheel.y,
    play(t, s, dt) {
      ride += wheel.speed * dt;
      // from below on the left up to where the stream falls, then he lets himself slide back
      const low = 3.7,
        high = 5.75;
      if (ride > high + 0.6) ride = low;
      const back = clip((ride - high) / 0.6),
        a = mix(min(ride, high), low, ease(back)),
        r = wheel.r + 5 * e;
      const near = clip((min(ride, high) - 5.1) / 0.6) * (1 - back);
      crew.botch({
        at: [wheel.x + sin(a) * r, wheel.y + Math.cos(a) * r - 6 * e, 8 * e],
        big: 0.86 * e,
        turn: 0.35 - near * 0.2,
        look: near > 0.3 ? [0.4, 0.7] : [0.2 * sin(t), 0.1],
        crouch: back > 0 ? 0.7 : 0.15 + near * 0.3,
        arms: near > 0.3 || back > 0 ? [2.8, 2.8 + 0.2 * sin(t * 20)] : [0.6, tapped < 1.5 ? 2.7 : 0.6],
        out: [0.4, 0.4],
        tilt: back > 0 ? sin(back * TAU) * 0.3 : 0,
        blink: back > 0 ? 1 : blinks(t),
        wag: sin(t * 4) * 0.5 + near * sin(t * 30),
      });
      const x = min(k.W - 34 * e, wheel.x + wheel.r + 10 * e);
      crew.fetch({
        at: [x - 20 * e, -writing.y + 62 * e, 34 * e],
        big: 0.98 * e,
        turn: Math.PI + 0.55,
        sit: 0.9,
        nod: max(0, sin(t * 5)) * 0.4,
        howl: 0.25,
        wag: t * 13,
        blink: blinks(t, 1.8),
      });
    },
  };

  // in the end: small, under the whole thing
  const last = {
    y: k.end.y,
    play(t) {
      const { x, low, big } = k.end.stand;
      crew.botch({
        at: [x, low, 60 * e],
        big: big * e,
        turn: 0.5,
        look: tapped < 2 ? [-0.4, 0.1] : [0.35, 0.75],
        arms: [0.4, tapped < 1.6 ? 2.7 + 0.2 * sin(t * 14) : 0.6],
        hold: 'mallet',
        aims: tapped < 0.5 ? [0.8, 0.6, 0] : [0.35, 0.94, 0],
        blink: blinks(t),
        wag: sin(t * 3) * 0.4,
      });
      crew.fetch({
        at: [x - 54 * big * e, low, 64 * e],
        big: big * 1.05 * e,
        turn: -0.35,
        sit: 1,
        howl: 0.4 + (tapped < 2 ? 0.5 : 0) + 0.08 * sin(t * 2),
        wag: t * 9,
        blink: blinks(t, 1),
      });
    },
  };
  const places = [first, under, strike, cool, round, last];
  return {
    say,
    places,
    step(dt, s) {
      tapped += dt;
      const mid = s.y + s.H / 2;
      let best = places[0];
      if (s.y > 2) for (const p of places) if (Math.abs(p.y - mid) < Math.abs(best.y - mid)) best = p;
      best.play(s.t % 600, s, dt);
      return Math.abs(best.y - mid) < s.H * 0.9;
    },
  };
}
