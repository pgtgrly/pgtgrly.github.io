/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Day and night, rain and dawn. The walk brings them; the two buttons bring them when you like.
import { clamp } from '../kit/shape.js';
import { root } from '../page.js';
import { dawnAt, nightAt, rainAt } from './stops.js';

export function weather(w) {
  const { U } = w.place;
  const signs = w.type.U;
  const asked = { night: null, rain: null };
  let front = 0; // how much of the page night has reached
  let rain = 0;
  let dark = false;
  const now = () => w.at[0] + w.at[2];
  const wanted = () => ({
    night: asked.night ?? nightAt(now()),
    rain: asked.rain ?? rainAt(now(), w.at[1]),
  });
  return {
    get night() {
      return front;
    },
    get rain() {
      return rain;
    },
    get dark() {
      return front > 0.5;
    },
    ask(what) {
      const on = what === 'night' ? front > 0.5 : rain > 0.5;
      asked[what] = (asked[what] ?? +on) ? 0 : 1;
      return asked[what];
    },
    // as it is here, at once
    settle() {
      ({ night: front, rain } = wanted());
    },
    tick(dt) {
      const want = wanted();
      const step = want.night - front;
      // walking brings it bit by bit; a button lets it wash over the page
      front =
        asked.night === null && Math.abs(step) < 0.25
          ? want.night
          : front + clamp(step, -dt * 0.45, dt * 0.45);
      rain += clamp(want.rain - rain, -dt * 0.8, dt * 0.8);
      if (dark === front > 0.5) return;
      dark = !dark;
      root.classList.toggle('night', dark);
    },
    draw() {
      const s = now();
      const dawn = dawnAt(s);
      signs.uFront.value = front;
      signs.uRain.value = rain;
      U.uDark.value = front > 0.5 ? 1 : 0;
      U.uCover.value = 0.42 + rain * 0.9;
      U.uWind.value = 1 + rain;
      U.uWarm.value = dawn;
      const sun = dawn > 0 ? [1, 0.085, -0.1] : s > 0.5 ? [0.55, 0.62, 0.45] : [0.42, 0.4, -0.82];
      U.uSun.value.set(...sun).normalize();
      U.uMoon.value.set(...(s > 2.4 ? [-0.3, 0.6, -0.74] : [0.78, 0.3, 0.1])).normalize();
    },
  };
}
