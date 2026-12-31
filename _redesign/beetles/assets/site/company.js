/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, Fetch and the lamp, wherever they are: on the hills, on the big one's back, on the edge of the cabinet, on a thread down
// the wall of it, on a hill in the night, and on the first hills again. draw() gives back where the light is.
import { clip, ease, mix, max, hypot, sin, cos, abs, PI } from './paintbox.js';
import { step as part } from './hours.js';
import { ground as heightAt } from './shell.js';
import { DEEP } from './view.js';
import { at, on, turn, scaled, moved, unit, back } from './forms.js';

export const WALK = { from: -3.5, to: 1.35, z: -1.35, secs: 3.9 }; // where he goes in the first seconds
export const walkAt = (t) => mix(WALK.from, WALK.to, ease(clip(t / WALK.secs)));
const SMALL = 0.135; // beside the big one

export function company({ crew, lamp }) {
  // his right hand holds the rod: it points to where the rod ends
  const reach = (m, tip) => unit(moved(back(m), tip)).map((v, i) => [1.8, 4.6, 0.6][i] + v * 2.65);
  const blink = (t) => ((t * 0.31) % 1 > 0.965 ? 0.1 : 1);
  function light(hand, tip, k, swing, t) {
    const drop = k * 5.4,
      p = [tip[0] + sin(swing) * drop, tip[1] - cos(swing) * drop, tip[2]];
    lamp.rod(hand, tip, k * 0.28);
    lamp.put(p, tip, k, t);
    return p;
  }

  // on the big one. m: its place. show: seconds since the opening began. fly: 1 in the air. now: what the visitor did
  function ride(s, m, { show, fly, now }) {
    const { u, t } = s,
      end = u > 2,
      run = end ? 0 : part(u, 0.02, 0.075),
      walking = !end && show < WALK.secs,
      going = walking || (run > 0 && run < 1),
      glad = now.knock < 1.4 ? 1 : 0,
      hop = 0.9 * Math.exp(-now.knock * 3) * abs(sin(now.knock * 9)),
      x = mix(walkAt(show), 0, run),
      z = mix(WALK.z, -6.1, run),
      up = mix(heightAt(x, max(-4, z)), 2.32, run) - 0.05 + hop + sin(run * PI) * 0.7,
      size = SMALL * mix(1, 1.5, end ? 0 : part(u, 0.1, 0.6)),
      whole = hypot(m[0], m[4], m[8]),
      seat = on(m, at(x, up, z), turn(mix(walking ? 1.2 : 0.3, PI, run)), scaled(size));
    const tip = moved(m, [
      mix(x + 0.7, 0.4 * sin(t * 1.3), run),
      mix(up + 2.45, 5.6 + 0.3 * sin(t * 2.1), run),
      mix(z + 0.5, -13.2, run),
    ]);
    const { hands } = crew.botch(seat, {
      walk: going ? t * 8.5 : null,
      sit: run > 0.95 ? 1 : 0,
      right: reach(seat, tip),
      left: going ? [-2.8, 3 + sin(t * 8.5), 0.8 + cos(t * 8.5)] : fly ? [1.2, 3.4, 2.6] : [-2.5, 2.4 + 0.2 * sin(t * 1.4), 1.6],
      turn: walking ? 0.5 : 0.35 * sin(t * 0.5) * (1 - fly),
      nod: fly ? 0.05 : 0.08 * sin(t * 0.9),
      tip: 0.06 * sin(t * 1.1),
      blink: blink(t),
      joy: glad,
      wings: fly * (0.7 + 0.3 * sin(t * 31)) + glad * 0.8,
      stir: t * 2 + fly * t * 9,
      x: 0.4 * sin(t * 0.5),
    }); // prettier-ignore
    const dx = mix(max(-3.6, walkAt(show - 0.5) - 1.55), 0, run),
      dz = mix(WALK.z + 0.25, -4.0, run),
      dy = mix(heightAt(dx, max(-4, dz)), 2.25, run) + hop * 0.7 + sin(run * PI) * 0.9;
    crew.fetch(on(m, at(dx, dy, dz), turn(mix(walking ? 1.35 : 0.6, PI, run)), scaled(size * 0.92)), {
      run: going ? t * 13 : null,
      wag: sin(t * 11) * (0.4 + 0.6 * glad),
      flap: fly * (0.9 + 0.3 * sin(t * 23)),
      turn: 0.4 * sin(t * 0.8),
      nod: 0.1 * sin(t * 1.7),
      howl: fly * 0.5,
      joy: max(fly, glad),
      hang: fly * 0.4,
    });
    return light(
      hands[1],
      tip,
      size * whole,
      now.swing + 0.1 * sin(t * 1.7) + (going ? 0.16 * sin(t * 6.4) : 0),
      t,
    );
  }

  // from the edge of the cabinet to the end of the page. m: the place of the big one, once it comes back
  function wait(s, view, edge, m, now) {
    const { u, t } = s,
      { W, H } = view,
      far = DEEP - 3.4,
      px = view.each(far),
      k = ((view.broad ? 0.145 : 0.112) * H * px) / 11, // his size in the cabinet
      let1 = part(u, 2.02, 2.16), // he lets himself down
      five = part(u, 2.86, 3),
      down = part(u, 3.12, 3.38), // and stands on a hill
      over = part(u, 3.85, 3.93), // and jumps
      glad = now.knock < 1.4 ? 1 : 0;
    const start = [view.broad ? W * 0.6 : W * 0.47, edge],
      bx = mix(start[0], W * mix(0.5, 0.55, view.tall), let1) + let1 * sin(t * 0.7) * W * 0.03,
      by = mix(start[1], mix(H * 0.42, view.broad ? H * 0.13 : H * 0.18, five) + 5 * sin(t * 1.1), let1) + let1 * ((k * 5.5) / px); // prettier-ignore
    const hill = [0.4, mix(-26, -6.8, part(u, 3.1, 3.4)), -23],
      feet = [view.X(bx, far), view.Y(by, far), -far].map((v, i) => mix(v, hill[i], down)),
      size = mix(k, 0.27, down),
      face = mix(mix(-0.3, 0.3 * sin(t * 0.4), let1), 0.25 * sin(t * 0.5), down);
    let botch = on(at(...feet), turn(face), scaled(size)),
      dog = on(
        at(...[view.X(mix(view.broad ? W * 0.76 : W * 0.17, W * 0.17, let1), far), view.Y(mix(edge, by - 0.02 * H, let1), far), -far].map((v, i) => mix(v, hill[i] + [-2.3, -0.12, 0.5][i], down))),
        turn(mix(mix(0.5, 0.9 + 0.5 * sin(t * 0.5), let1), 0.7, down)),
        scaled(size * 0.88),
      ); // prettier-ignore
    // the rod
    const lz = DEEP - 6.6,
      inside = [
        view.X(mix(view.broad ? W * 0.8 : W * 0.83, mix(W * (0.5 - 0.2 * sin(u * 11)), W * (view.broad ? 0.36 : 0.37), five), let1) + 6 * sin(t * 1.3), lz),
        view.Y(mix(edge + H * 0.09, mix(H * 0.46, H * (view.broad ? 0.17 : 0.13), five), let1), lz),
        -lz,
      ]; // prettier-ignore
    const raised = [hill[0] + 1.0 + 0.5 * sin(t * 0.8), hill[1] + 6.4, hill[2] + 1.6];
    let tip = inside.map((v, i) => mix(v, raised[i], down)),
      glow = mix(0.17, 0.25, down);
    if (over > 0 && m) {
      const whole = hypot(m[0], m[4], m[8]),
        y = heightAt(WALK.to, WALK.z) - 0.05 + 0.9 * Math.exp(-now.knock * 3) * abs(sin(now.knock * 9)),
        there = on(m, at(WALK.to, y, WALK.z), turn(0.3), scaled(SMALL)),
        dx = WALK.to - 1.55,
        beside = on(
          m,
          at(dx, heightAt(dx, WALK.z + 0.25) - 0.05, WALK.z + 0.25),
          turn(0.6),
          scaled(SMALL * 0.92),
        ),
        lift = sin(over * PI) * 3;
      botch = there.map((v, i) => mix(botch[i], v, over) + (i === 7 ? lift : 0));
      dog = beside.map((v, i) => mix(dog[i], v, over) + (i === 7 ? lift * 1.2 : 0));
      const to = moved(m, [WALK.to + 0.7, y + 2.5, WALK.z + 0.5]);
      tip = to.map((v, i) => mix(tip[i], v, over));
      glow = mix(glow, SMALL * whole, over);
    }
    const hanging = let1 * (1 - down),
      swarm = part(u, 3.3, 3.4) * (1 - part(u, 3.78, 3.84));
    const { hands } = crew.botch(botch, {
      sit: 1 - let1,
      right: reach(botch, tip),
      left: hanging > 0.4 ? [-0.7, 9.8, 1.4] : let1 < 0.5 ? [-2.6, 1.2, 0.6] : [-2.8, 3 + 0.4 * sin(t * 2), 1.2],
      nod: mix(0.12 + 0.06 * sin(t), -0.2, swarm),
      turn: mix(-0.3, 0, down) + 0.3 * sin(t * 0.6),
      blink: blink(t),
      joy: max(swarm, glad),
      stir: t * 1.8,
      x: -0.5 * (1 - down),
      y: -0.4 * (1 - down),
      wings: hanging * (0.25 + 0.1 * sin(t * 3)) + swarm * (0.5 + 0.4 * sin(t * 5)) + glad * 0.6,
    }); // prettier-ignore
    crew.fetch(dog, {
      wag: sin(t * 10) * 0.8,
      turn: 0.4 * sin(t * 0.7),
      nod: mix(0.25 * (1 - down), -0.35, swarm),
      howl: swarm * (0.4 + 0.4 * sin(t * 1.4)),
      hang: hanging * 0.7,
      flap: 0.06 * sin(t * 2),
      joy: glad,
    });
    if (let1 > 0.02 && u < 3.5) {
      const gone = part(u, 3.36, 3.48) * 40;
      const neck = moved(dog, [0, 4, 0]);
      lamp.thread(
        [hands[0][0], hands[0][1] + gone, hands[0][2]],
        [hands[0][0], hands[0][1] + 44, hands[0][2]],
        0.03,
      );
      lamp.thread([neck[0], neck[1] + gone, neck[2]], [neck[0], neck[1] + 44, neck[2]], 0.03);
    }
    return light(hands[1], tip, glow, now.swing + 0.12 * sin(t * 1.9), t);
  }
  return { ride, wait };
}
