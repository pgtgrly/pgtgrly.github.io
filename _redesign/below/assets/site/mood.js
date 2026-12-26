/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours of the seven places, one hue for each, and how the air changes from one to the next.
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

// four inks for each place, from line to light: the rim, the exchange, the tram, the garden, the workshop, the shops, the water
const INKS = [
  ['#111722', '#2e4054', '#7191a1', '#dfeae6'],
  ['#0f1a16', '#24402f', '#5f8a55', '#d6e2a0'],
  ['#1a0d12', '#4a2529', '#a4603a', '#f3c98a'],
  ['#1d1230', '#46315f', '#94709f', '#e6cbe0'],
  ['#1c0c14', '#5a2430', '#b65d45', '#ffd3a0'],
  ['#0b1a22', '#1c444f', '#4c8d8e', '#cfeede'],
  ['#231e2c', '#57506a', '#ada3b0', '#fff4e2'],
].map((l) => l.map(hex));
const DROPS = INKS.length * 4 * 3; // numbers the shader has room for

// the mist in each place, and what it turns into where no light falls
const MIST = ['#bcd3d6', '#b9c98c', '#d99c72', '#c9a3d2', '#e79f78', '#9fd3c9', '#f1dfc6'].map(hex);
const LAST = hex('#f7e0ba'); // the colour of everything that is very far away
// where the light stands on the screen (from the middle, half the picture is 1), how wide it is; the sky in it, round it, at the top
const LIGHT = {
  wide: [
    [0.06, 0.12, 0.95],
    [0.08, -0.02, 0.7],
    [0.05, 0.06, 0.68],
    [0.05, 0.12, 0.72],
    [0.42, -0.36, 0.52],
    [0.02, 0.1, 0.72],
    [0.18, 0.1, 0.9],
  ],
  tall: [
    [0.05, -0.08, 0.66],
    [0.05, -0.1, 0.54],
    [0.05, -0.26, 0.5],
    [0.05, -0.28, 0.54],
    [0.02, -0.5, 0.36],
    [0.05, -0.02, 0.52],
    [0.02, 0.36, 0.62],
  ],
};
const SKY = [
  ['#eef5ee', '#8ea9b3', '#a9bfc6'],
  ['#edf2c4', '#5e7a52', '#22352a'],
  ['#ffebc4', '#8a5a6a', '#2c1a30'],
  ['#ffe9ee', '#8566a0', '#33204c'],
  ['#ffe2b6', '#94505a', '#331724'],
  ['#eafbe8', '#4f8f98', '#17333f'],
  ['#fff6e2', '#a494ac', '#4b4560'],
].map((l) => l.map(hex));
const GLOOM = [
  [0.46, 0.52, 0.6],
  [0.22, 0.3, 0.27],
  [0.31, 0.21, 0.31],
  [0.33, 0.25, 0.43],
  [0.38, 0.2, 0.25],
  [0.19, 0.31, 0.37],
  [0.46, 0.43, 0.54],
];

const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const between = (list, u) => {
  const i = Math.max(0, Math.min(list.length - 2, Math.floor(u)));
  return mix(list[i], list[i + 1], Math.max(0, Math.min(1, u - i)));
};

// `kinds`: which of the seven places there are, in their order. `u` counts them, with a fraction for the way between two
export class Mood {
  constructor(kinds, tall) {
    const pick = (list) => kinds.map((k) => list[k]);
    Object.assign(this, {
      last: kinds.length - 1,
      mist: pick(MIST),
      sky: pick(SKY),
      gloom: pick(GLOOM),
      light: pick(LIGHT[tall ? 'tall' : 'wide']),
    });
    this.ramp = new Float32Array(DROPS);
    this.ramp.set(pick(INKS).flat(2));
  }
  // everything the shader wants to know about the light at `u`
  at(u) {
    const i = Math.min(this.last - 1, Math.floor(u));
    const t = smooth(Math.min(1, u - i));
    const [a, b] = [this.sky[i], this.sky[i + 1]];
    const [x, y, wide] = between(this.light, i + t);
    return {
      bath: [x, y, wide, 1],
      skyIn: mix(a[0], b[0], t),
      skyOut: mix(a[1], b[1], t),
      skyTop: mix(a[2], b[2], t),
      gloom: between(this.gloom, i + t),
    };
  }
  // the colour of the mist one looks through to something at `u` of the way that is `d` from the eye
  air(u, d) {
    const far = Math.max(0, Math.min(1, (d - 12) / 40));
    const light = 0.66 + 0.4 * far;
    return mix(between(this.mist, u - 0.25 * far), LAST, 0.55 * Math.max(0, Math.min(1, (d - 34) / 70))).map(
      (v) => v * light,
    );
  }
  // a sheet takes the colours of its place, and near the next one it begins to take those
  hue(u) {
    const i = Math.floor(u);
    return Math.max(0, Math.min(this.last, i + smooth(Math.max(0, Math.min(1, (u - i - 0.42) / 0.4)))));
  }
}
