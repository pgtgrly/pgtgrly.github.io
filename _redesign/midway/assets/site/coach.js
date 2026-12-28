/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The carriage rocks on its suspension. A tap on either side gives
// the baton to that performer, and the other one turns to listen.
import { oval, sin, cos, abs, max } from './paintbox.js';
import { carvings, robot, dog, guest } from './carvings.js';
import { shell } from './car.js';
import { mirror, fascia } from './signs.js';

export function buildCoach(sharp) {
  return { ...shell(sharp), ...carvings(sharp) };
}

function blink(t, period) {
  return max(0, 1 - abs((t % period) - 0.53) * 8.2);
}
export function carriage(c, b, t, app, act) {
  const { flash, bot, dog: wag, late } = act;
  const nudge = flash * sin(t * 17);
  oval(c, 0, 303, 423, 30, '#120923a9');
  c.save();
  c.translate(0, nudge * 7 + 3 * sin(2 * t));
  c.rotate(nudge * 0.023);
  mirror(c, b, app, t, flash);
  c.save();
  c.translate(-266, 6);
  robot(c, b, t, bot, blink(t, 5.3));
  c.restore();
  c.save();
  c.translate(266, 7);
  dog(c, b, t, wag, blink(t, 3.9));
  c.restore();
  if (app?.guest === 'fizz') {
    c.save();
    c.translate(9, 100 - 10 * flash + 7 * cos(t * 3.2));
    guest(c, t, 0.5 + 0.5 * sin(3.2 * t));
    c.restore();
  }
  fascia(c, b, app, t, late, flash);
  c.restore();
}
