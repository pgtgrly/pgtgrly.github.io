/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One field for each talk: rings of stones that fall in towards the middle and then out again, from one flower to another.
import { PITCH } from '../topple.js';
import { code } from './ink.js';

const COLUMN = 0.0275;
export const SWIRL = 70; // how much later the wave is on the near side of a ring than on the far side

// ground, petals, the inside of a petal, heart, rim
const DRESS = [
  ['ivory', 'red', 'pink', 'yellow', 'navy'],
  ['navy', 'sky', 'white', 'yellow', 'blue'],
  ['yellow', 'green', 'mint', 'red', 'ivory'],
  ['ivory', 'blue', 'sky', 'orange', 'red'],
  ['red', 'ivory', 'yellow', 'navy', 'orange'],
  ['green', 'white', 'pink', 'red', 'yellow'],
];

/* a flower as colours: turn from -PI to PI, q from 0 in the middle to 1 on the rim */
function flower(seed, side) {
  const dress = DRESS[(seed + side * 3 + side * (seed % 2)) % DRESS.length];
  const [ground, petal, inside, heart, rim] = dress;
  const petals = side ? 12 - (seed % 3) * 2 : 6 + (seed % 3);
  const lean = side ? 0.55 : 0;
  return (turn, q) => {
    if (q > 0.93) return rim;
    const a = turn + lean * q * 2;
    const c = Math.abs(Math.cos((a * petals) / 2));
    const long = 0.3 + 0.56 * c ** (side ? 0.8 : 1.25);
    const second = 0.3 + 0.44 * Math.abs(Math.sin((a * petals) / 2)) ** 0.9;
    if (q < 0.13) return heart;
    if (q < 0.2) return side ? rim : ground;
    if (q < long * 0.62 && c > 0.62) return inside;
    if (q < long) return petal;
    if (q < second) return side ? heart : inside;
    return q > 0.86 ? petal : ground;
  };
}

/* rings around x, z. The fronts all look towards the visitor: beyond the middle the rings fall inwards, on this side outwards */
export function bloom(set, x, z, r, from, seed) {
  const [up, down] = [flower(seed, 0), flower(seed, 1)];
  const first = 3;
  const last = Math.floor(r / PITCH);
  for (let i = first; i <= last; i++) {
    const rho = i * PITCH;
    const count = Math.floor((2 * Math.PI * rho) / COLUMN);
    for (let k = 0; k < count; k++) {
      const a = ((k + 0.5) / count) * 2 * Math.PI - Math.PI;
      const beyond = Math.abs(a) < Math.PI / 2;
      const q = rho / (last * PITCH);
      const late = (SWIRL * Math.abs(a)) / Math.PI;
      set.add(
        x + rho * Math.sin(a),
        0,
        z - rho * Math.cos(a),
        beyond ? -a : Math.PI - a,
        from + late + (beyond ? last - i : last + i - first),
        beyond ? 99 : last - i,
        1,
        code(up(a, q)),
        code(down(a, q)),
      );
    }
  }
  return from + SWIRL + last * 2;
}
