/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Generate the little crescent marks left by trainers in the sports hall.
// From the dominoes folder run:
// node _src/scuffs.mjs > assets/site/hall/scuffs.js
// ../node_modules/.bin/prettier --write assets/site/hall/scuffs.js
//
// The original lacquer pass looked for all 76 arcs at every pixel.
// Bake each mark as three pairs of 16-bit coordinates. Drawing just
// the short curves keeps both the download and the GPU work small.
const fract = (x) => x - Math.floor(x);
const hash = (x, y) => {
  const a = fract(x * 0.1031),
    b = fract(y * 0.1031);
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + b + 2 * d) * (a + d));
};
const pair = (a, b) => Math.round(a * 65535) * 65536 + Math.round(b * 65535);
const arcs = [];
for (const [seed, n, gain] of [
  [3, 46, 0.8],
  [8, 30, 0.5],
]) {
  for (let i = 0; i < n; i++) {
    const angle = hash(i, seed + 4);
    const radius = 0.02 + 0.12 * hash(i, seed + 7);
    const length = 0.15 + 0.7 * hash(i + 3, seed);
    const intensity = (0.3 + 0.7 * hash(i, seed + 1)) * gain;
    arcs.push(pair(hash(i, seed), hash(seed, i)), pair(angle, radius), pair(length, intensity));
  }
}
const title =
  '/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */';
console.log(title + '\n// Regenerate with _src/scuffs.mjs.\nexport const arcs = [' + arcs + '];');
