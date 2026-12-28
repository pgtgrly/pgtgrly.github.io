/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run from this world with Node. Keep both files.
// node _src/blue.mjs > assets/site/cloud/blue.js
// ../node_modules/.bin/prettier --write assets/site/cloud/blue.js
//
// The 64 by 64 texture never depends on the visitor or the camera.
// Bake the 16 million comparisons and 16 million repulsion updates
// here. The shader samples only red, so store one byte per place.
// Blue noise: a small square of numbers in which no two neighbours are alike, so that what is left out of one picture never makes a pattern.
export const BLUE = 64;
const SOFT = 1.6; // places: how far one point keeps the next away

/** The next point always goes where there is most room. Its turn is its number. */
export function blueNoise(n = BLUE) {
  const push = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [a, b] = [Math.min(x, n - x), Math.min(y, n - y)];
      push[y * n + x] = Math.exp(-(a * a + b * b) / (2 * SOFT * SOFT));
    }
  const full = new Float32Array(n * n);
  for (let i = 0; i < full.length; i++) full[i] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 1e-3;
  const out = new Uint8Array(n * n * 4);
  for (let turn = 0; turn < n * n; turn++) {
    let at = 0;
    for (let i = 1; i < full.length; i++) if (full[i] < full[at]) at = i;
    out.fill((turn / (n * n)) * 256, at * 4, at * 4 + 4);
    const [px, py] = [at % n, (at / n) | 0];
    for (let y = 0; y < n; y++) {
      const row = ((y - py + n) % n) * n;
      for (let x = 0; x < n; x++) full[y * n + x] += push[row + ((x - px + n) % n)];
    }
    full[at] = 1e9;
  }
  return out;
}

const rgba = blueNoise();
const red = rgba.filter((_, k) => k % 4 === 0);
process.stdout.write(
  '/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */' +
    '\n' +
    '// Light jitter from _src/blue.mjs. The sampling order repeats every 64 pixels.\n' +
    'export const BLUE=' +
    BLUE +
    ';\nexport const blueNoise=()=>new Uint8Array([' +
    red.join(',') +
    ']);\n',
);
