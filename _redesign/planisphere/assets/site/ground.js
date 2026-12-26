/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light that the sky throws on the land just now: the Moon or the Sun, the glow of a city, the flash of the bomb, and the lamps people have left on.
import { mix, smooth } from './kit/shape.js';
import { rad, mod } from './sky.js';
import { mul, turned, flip, unitv, toDir, turnBy } from './turns.js';
import { band, pinned, still, pic } from './stage.js';
import { city, front } from './views.js';
import { live } from './moment.js';
import { sign } from './written.js';
import { beam } from './seek.js';

const RISES = 1.4; // seconds in which a place comes up into the picture, once it is built
let lamp = 1; // the wind of the bang puts the lamps out for a moment
export function step(dt) {
  const to = sign.blast > 0.1 && sign.blast < 2.6 ? 0 : 1;
  lamp += (to - lamp) * Math.min(1, dt * (to ? 1.6 : 14));
}

export const glowOf = (m) => city[m.land[0]].map((v, j) => mix(v, city[m.land[1]][j], m.swap));
export const flashOf = () => (sign.blast ? Math.exp(-sign.blast * 2.2) * 2.4 * sign.mixed : 0);

// the light that has a direction, and its colour. day: how bright it is
function keyLight(m, day, into) {
  const moon = m.lit * smooth(-0.02, 0.22, m.moon[2]) * m.fade;
  if (day > 0.05)
    return {
      from: turned(into, [m.sun[0], m.sun[1], Math.max(0.08, m.sun[2])]),
      colour: [2.4 * day, 2.1 * day, 1.6 * day],
      softly: 1,
    };
  if (moon > 0.1)
    return {
      from: turned(into, m.moon),
      colour: [0.135, 0.165, 0.235].map((v) => v * smooth(0.1, 0.3, moon)),
      softly: 1.3,
    };
  return {
    from: [-0.5, 0.32, 0.8],
    colour: [0.04, 0.05, 0.078].map((v) => v * smooth(0.1, 0.04, moon)),
    softly: 9,
  };
}
// how far round one can see at the foot of the picture
function sight(m, K) {
  const low = turned(flip(m.cam), toDir(K * pic.asp, -K)),
    d = Math.atan2(low[0], low[1]) - m.az * rad;
  return Math.min(Math.PI, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) + 0.12);
}
// everything the land has to know, in its own frame (earth.js reads it)
function lightOn(kind, m, K, px, crew) {
  const { t } = live,
    sun = m.sun[2],
    day = smooth(-0.09, 0.16, sun) * (1 - m.veil),
    dusk = Math.exp(-(((sun + 0.045) / 0.135) ** 2)) * (1 - m.veil),
    turn = turnBy(front(kind)),
    into = flip(turn),
    key = keyLight(m, day, into),
    town = glowOf(m),
    far = Math.hypot(town[0], town[1]) || 1,
    glow = town[2] * (1 - day),
    flash = flashOf();
  return {
    view: mul(m.cam, turn),
    K,
    az: mod(m.az - front(kind), 360) * rad,
    wide: sight(m, K),
    dpr: px,
    key: unitv(key.from),
    keyC: key.colour,
    softly: key.softly,
    up: [0.021 + 0.62 * day + 0.05 * dusk, 0.031 + 0.72 * day + 0.05 * dusk, 0.058 + 0.95 * day + 0.1 * dusk],
    side: [0.017 + 0.3 * day + 0.12 * dusk, 0.026 + 0.33 * day + 0.06 * dusk, 0.03 + 0.4 * day + 0.05 * dusk],
    fog: [
      0.011 + 0.16 * day + 0.06 * dusk,
      0.0205 + 0.22 * day + 0.03 * dusk,
      0.025 + 0.32 * day + 0.03 * dusk,
    ],
    cityC: [glow, glow * 0.44, glow * 0.15],
    cityD: turned(into, [town[0] / far, town[1] / far, 0]).slice(0, 2),
    hush: mix(kind === 'canal' ? 0.09 : 0.13, 0.42, day),
    novaD: turned(into, turned(m.hand, sign.spark || [0, 0, 1])),
    novaC: [flash * 0.55, flash * 0.42, flash * 0.28],
    deep: [0.0016 + 0.03 * day, 0.0042 + 0.06 * day, 0.0068 + 0.09 * day],
    lamp: lamp * (1 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 3.1)) * (1 - day * 0.85),
    lampOn: (id) => (id === 'seek' ? (beam ? beam.on : 0.25) : 1),
    tent: reader(t),
    crew,
    bones: [null, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, Math.sin(t * 0.7) * 0.012]], // the boat on the water
  };
}
export function draw(soil, kind, m, all, px, crew) {
  const here = soil.places[kind];
  if (!here) return;
  soil.draw(kind, lightOn(kind, m, all.uK, px, kind === 'hill' ? crew : null), all);
  here.since = here.since < 0 ? live.t : here.since;
  const rise = pinned || still || band ? 0 : (1 - smooth(0, RISES, live.t - here.since)) ** 2,
    change = m.swap < 0.5 ? smooth(0, 0.5, m.swap) : 1 - smooth(0.5, 1, m.swap);
  soil.lay(change * 0.62 + rise * 0.5, 1, all);
}
// the reader in the tent, as a few round shapes that the lamp throws on the cloth. Now and then a page turns
function reader(t) {
  const k = t % 11,
    page = k < 1.1 ? Math.sin((k / 1.1) * Math.PI) : 0,
    nod = Math.sin(t * 0.5) * 0.012;
  return {
    a: [
      -0.27,
      -0.1,
      0.06,
      -0.26,
      -0.14 + nod,
      0.75,
      -0.22,
      -0.12,
      0.1,
      0.26,
      -0.24,
      0.3,
      -0.24,
      -0.12,
      0.5,
      0.05 - 0.1 * page,
      -0.22,
      0.36,
    ],
    b: [
      -0.3,
      -0.06,
      0.54,
      -0.24,
      -0.15 + nod,
      0.77,
      0.26,
      -0.24,
      0.3,
      0.4,
      -0.16,
      0.05,
      0.04,
      -0.24,
      0.4 + 0.1 * page,
      0.17 - 0.26 * page,
      -0.25,
      0.58 + 0.06 * page,
    ],
    r: [0.165, 0.115, 0.085, 0.065, 0.042, 0.035],
  };
}
