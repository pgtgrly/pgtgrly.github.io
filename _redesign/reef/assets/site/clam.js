/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Open the clam to its fullest span. Loose gems rise, fall and settle with the valves.
import { place, sin, cos, min, mix, ease, bloom, oval } from './paintbox.js';
import { bubbles, pulse, tile } from './tide.js';
import { lid, lip, valves } from './shell.js';
import { jewel } from './nacre.js';
import { divers, guest } from './divers.js';
import { ledge } from './nursery.js';

import { swim } from './fish.js';
import { bank, shelf } from './shelf.js';

const feet = tile(-507, -212, 1014, 412, (c) => ledge(c, 0, 771, 0.63), 1.08);
const switcher = document.querySelector('[data-shell]');
export function clam() {
  let up = false,
    from = 0,
    opened = -3,
    sent = -3,
    dir = 1;
  const lift = (s) => (s.calm ? +up : mix(from, +up, ease((s.t - opened) / 0.79)));
  function status() {
    const label = up ? 'Lower the shell' : 'Lift the shell';
    if (switcher) {
      if (switcher.textContent !== label) switcher.textContent = label;
      switcher.toggleAttribute('data-open', up);
    }
  }
  return {
    pieces: [...valves, shelf, feet],
    change(s, d) {
      from = lift(s);
      up = false;
      dir = d;
      sent = opened = s.t;
      status();
    },
    tap(s) {
      from = lift(s);
      up = !up;
      opened = s.t;
      status();
    },
    draw(s) {
      const { c, t, calm } = s;
      const age = calm ? 7 : (t - opened) / 0.91,
        open = lift(s),
        spring = calm ? 0 : pulse((t - sent) / 0.47),
        bounce = pulse(age),
        wake = min(1, spring + bounce);
      const sway = sin(t * 0.77);
      bank(c, 309);
      c.save();
      c.translate(0, -5 + 18 * sway);
      oval(c, 0, -15, 493, 420, bloom(c, 0, -69, 463, '#79ffed69', '#1dccc532', '#16aabb00'));
      place(c, 291 + 63 * cos(t * 0.52), -201 + 15 * sin(t * 0.61), 0.055 * sin(t * 1.47), 0.52, () =>
        swim(c, t + 0.41, 'sun', 0.78),
      );
      place(c, 0, 239, 0, 0.89, () => feet(c));
      lid(c, t, open, wake);
      lip(c, t, open, wake);
      jewel(c, t, s.app, open, up, dir * spring, bounce, age);
      if (s.app?.guest === 'fizz' && open > 0.01) guest(c, t, open);
      divers(c, t, open, wake);
      bubbles(c, -157, 56, t + 0.23, 5, 337);
      bubbles(c, 149, 51, t + 1.41, 7, 395);
      c.restore();
    },
  };
}
