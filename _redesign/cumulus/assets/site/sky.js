/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The table of the sky for each hour: the first one worked out from the air (air.js), the later ones painted the same way round.
import { air, WIDE, TALL } from './air.js';
import { mix, smooth } from './flight.js';

const RAD = Math.PI / 180;
const ROSE = [0.07, 0.0231, 0.0336]; // light that has gone round and round between cloud and haze gathers low in the sky, and it is rosy
const LOW = 13; // how close to the horizon it stays

/** Which way things look: how high, and how far round from the left (minus: away behind the cloud), in degrees. */
export const towards = (high, side) => [
  -Math.cos(high * RAD) * Math.cos(side * RAD),
  Math.sin(high * RAD),
  Math.cos(high * RAD) * Math.sin(side * RAD),
];

/** go(sine of the height, turn from the sun) for every place of a table */
const table = (go) => {
  const out = new Float32Array(WIDE * TALL * 4);
  for (let j = 0; j < TALL; j++) {
    const v = ((j + 0.5) / TALL) * 2 - 1;
    for (let i = 0; i < WIDE; i++) {
      const u = ((i + 0.5) / WIDE) * 2 - 1;
      out.set([...go(Math.sign(v) * v * v, Math.sign(u) * u * u * Math.PI, i, j), 1], (j * WIDE + i) * 4);
    }
  }
  return out;
};

/** up, mid, low: the colours from straight overhead to the horizon; glow: what is left of the day where the sun went down. */
function painted({ up, mid: middle, low, glow }) {
  return table((sin, turn) => {
    const s = Math.max(0, sin);
    const c = mix(mix(low, middle, smooth(0, 0.16, s)), up, smooth(0.1, 0.75, s));
    const near = Math.exp(-((turn / 1.15) ** 2)) * Math.exp(-s * 11);
    return c.map((v, k) => v + (glow[k] - low[k]) * near);
  });
}

/** The end of the day: { data, sun, look } */
function day(high) {
  const a = air(high * RAD);
  const data = table((sin, turn, i, j) => {
    const at = (j * WIDE + i) * 4;
    const rose = Math.exp(-sin * LOW) * (0.6 + 0.4 * Math.cos((((i + 0.5) / WIDE) * 2 - 1) * 3));
    return ROSE.map((c, k) => a.sky[at + k] + c * rose);
  });
  return { data, plain: a.sky, sun: a.sun };
}

const read = (data, sin, turn) => {
  const u = Math.sign(turn) * Math.sqrt(Math.abs(turn) / Math.PI);
  const v = Math.sign(sin) * Math.sqrt(Math.abs(sin));
  const at = (Math.floor((v * 0.5 + 0.5) * (TALL - 1)) * WIDE + Math.floor((u * 0.5 + 0.5) * (WIDE - 1))) * 4;
  return [data[at], data[at + 1], data[at + 2]];
};
const mean = (data, heights) => {
  const sum = [0, 0, 0];
  for (const s of heights)
    for (let i = 0; i < 12; i++)
      read(data, s, (i / 6 - 1) * 3.1).forEach((c, k) => (sum[k] += c / 12 / heights.length));
  return sum;
};

/** Every hour with its table and what follows from it. turn: how far round the sun is from straight ahead. */
export function skies(hours, high, turn) {
  const out = {};
  for (const [name, h] of Object.entries(hours)) {
    let { beams, above, below } = h;
    let data;
    if (h.sky) data = painted(h.sky);
    else {
      const d = day(high);
      data = d.data;
      beams = [d.sun.map((v) => v * 2.3), [0, 0, 0], [0, 0, 0]];
      above = mean(d.plain, [0.2, 0.45, 0.7, 0.95]).map((v) => v * Math.PI * 2.2);
      below = mean(d.plain, [-0.02, 0.05, 0.12]).map((v, i) => (v * 0.6 + d.sun[i] * 0.05) * Math.PI * 0.25);
    }
    // the colour of the distance to the left, ahead and to the right
    const mist = [-0.45, 0, 0.45].map((x) => read(data, 0.012, x + turn));
    out[name] = { data, beams, above, below, mist };
  }
  return out;
}
