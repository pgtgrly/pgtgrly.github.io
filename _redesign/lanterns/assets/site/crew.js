/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two at the candle are doing. He strikes the match, keeps the flame going with his fan, and fans harder when you
// scroll. The dog looks after everything that moves on the wall, and barks at whatever comes through it.
import { clip, ease, max, min, mix, sin } from './paintbox.js';

const NEAR = 0.0011; // how far a step takes them
// where they stand, by place on the page: beside the flame, and behind it. At the studio both are on the clear side of it
const BOTCH = [[0, -0.25, 0.16], [0.6, -0.25, 0.16], [0.95, 0.19, 0.06], [1.15, 0.19, 0.06], [1.5, -0.25, 0.16], [3.35, -0.25, 0.16], [3.6, -0.15, -0.4], [4, -0.13, -0.5]]; // prettier-ignore
const FETCH = [[0, 0.27, 0.1], [0.6, 0.27, 0.1], [0.95, 0.42, 0.16], [1.15, 0.42, 0.16], [1.5, 0.27, 0.12], [3.35, 0.27, 0.1], [3.6, 0.13, -0.42], [4, 0.13, -0.5]]; // prettier-ignore
const place = (list, u) => {
  let i = 0;
  while (i < list.length - 2 && u > list[i + 1][0]) i++;
  const [a, b] = [list[i], list[i + 1]],
    k = ease((u - a[0]) / (b[0] - a[0]));
  return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
};

export function crew() {
  const him = { walk: 0, going: 0, at: null },
    dog = { walk: 0, going: 0, at: null };
  let hop = 0,
    fright = 0,
    looks = [0.4, -0.5], // the dog, and
    minds = [0.9, 0.1], // he
    keen = 0;
  function pace(who, [x, z], a, dt) {
    // round the candle with the eye, on foot
    const X = x * Math.cos(a) + z * Math.sin(a),
      Z = x * Math.sin(a) - z * Math.cos(a);
    if (who.at && dt) {
      const far = Math.hypot(X - who.at[0], Z - who.at[1]),
        fast = far / dt;
      who.going += (min(1, fast * 5) - who.going) * (1 - Math.exp(-dt * 9));
      who.walk += min(far, 0.05) / NEAR / 60;
    }
    who.at = [X, Z];
  }
  return {
    // something has happened over there: x, y from -1 to 1 as the dog sees it
    heed(x, y, much = 1) {
      looks = [max(-1, min(1, x)), max(-1, min(1, y))];
      keen = 2.2;
      hop = max(hop, much);
      if (much > 0.7) fright = 1;
    },
    step(dt, u, a) {
      pace(him, place(BOTCH, u), a, dt);
      pace(dog, place(FETCH, u), a, dt);
      hop = max(0, hop - dt * 2.4);
      fright = max(0, fright - dt * 0.9);
      keen = max(0, keen - dt);
    },
    // `dawn` is null, or how long ago the opening began, in seconds
    list({ t, u, heat, dawn }) {
      const [bx, bz] = place(BOTCH, u),
        [fx, fz] = place(FETCH, u),
        blink = t % 4.3 > 4.18 ? 1 : 0,
        out = clip((u - 3.62) / 0.12);
      const b = { name: 'botch', size: 1.4, side: bx, deep: bz, time: t, blink, walk: him.walk, going: him.going, look: [...minds] }; // prettier-ignore
      const f = { name: 'fetch', size: 1.4, side: fx, deep: fz, time: t, blink: (t + 1.7) % 5.1 > 4.96 ? 1 : 0, walk: dog.walk, going: dog.going, long: 1 + 0.7 * dog.going, look: keen ? looks : [0.4 + 0.3 * sin(t * 0.5), -0.55], sit: dog.going < 0.2 && !keen ? 1 : 0, up: 26 * sin(hop * Math.PI) * (hop > 0 ? 1 : 0), wag: 1 }; // prettier-ignore
      const beat = t * (3.4 + 11 * heat),
        swing = sin(beat);
      b.arms = [[0.35 + 0.1 * sin(t), 0.4], [1.0 + (0.16 + 0.34 * heat) * swing, 0.75 + 0.25 * swing]]; // prettier-ignore
      b.hold = { what: 'fan', turn: 1.15 + (0.25 + 0.4 * heat) * sin(beat - 0.7) };
      if (fright > 0) b.arms[0] = [mix(0.35, 2.3, ease(fright * 2)), 0.5];
      if (out > 0) {
        // both of them wave
        b.arms = [
          [mix(0.35, 0.4, out), 0.4],
          [mix(1, 2.35, out), 0.4 + 0.45 * sin(t * 6) * out],
        ];
        b.hold = null;
        b.look = [0.1, -0.1];
        f.look = [0.2, -0.2];
        f.sit = 0;
      }
      if (dawn !== null && dawn < 3.6) {
        // up to the wick with a match, and back
        const near = ease((dawn - 0.2) / 0.5) * (1 - ease((dawn - 1.9) / 0.9));
        b.side = mix(b.side, -0.135, near);
        b.deep = mix(b.deep, 0.03, near);
        b.going = max(b.going, ease((dawn - 1.9) * 4) * (1 - ease((dawn - 2.7) * 4)));
        b.walk += dawn * 3;
        const lift = ease((dawn - 0.35) / 0.5);
        b.arms = [
          [0.3, 0.3],
          [mix(0.5, 1.42, lift) + 0.14 * sin(dawn * 22) * (1 - ease((dawn - 0.35) * 4)), mix(0.4, 0.5, lift)],
        ];
        b.hold = { what: 'match', turn: mix(0.7, 1.1, lift) };
        if (dawn > 2.3) b.hold = { what: 'fan', turn: 1.2 };
        f.look = dawn < 1.5 ? [0.9, -0.3] : [0.3, -1];
        f.sit = 1;
        f.up = dawn > 1.45 ? 24 * max(0, sin((dawn - 1.45) * 7)) * (1 - ease((dawn - 1.45) / 1)) : 0;
      }
      return [b, f];
    },
  };
}
