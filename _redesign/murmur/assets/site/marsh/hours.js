/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the light is like at each stop: an afternoon in mist, the sun going down, the night, and the next morning.
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const COLOURS = ['top', 'middle', 'low', 'glow', 'disc', 'ink'];

// top, middle, low: the sky from above to the horizon. glow: the light round the sun. disc: the sun. ink: whatever stands against the light.
// sun: how bright it is. haze: how much the mist hides what is far off. stars: how many. shade: how dark the two on the jetty are
const hour = (colours, rest) => ({
  ...Object.fromEntries(colours.split(' ').map((c, i) => [COLOURS[i], rgb(c)])),
  pale: rgb('#f4ead8'),
  ...rest,
});
const HOURS = [
  hour('#b9c1cb #d9d6d3 #eed9c4 #ffc58f #ff5a1f #1a1a22', { sun: 1, haze: 1, stars: 0, shade: 0.4 }),
  hour('#c9b9b4 #ecc9a4 #f9cd93 #ffb466 #ff6a22 #20181c', { sun: 1, haze: 1.1, stars: 0, shade: 0.45 }),
  hour('#a9a6ba #dab5ad #f5b27f #ff9550 #ff5a1f #1c151d', { sun: 1, haze: 0.9, stars: 0, shade: 0.5 }),
  hour('#131b2e #2c2f4c #6a4150 #ff7a36 #ff6a2a #05070d', { sun: 1, haze: 0.55, stars: 0.6, shade: 0.62 }),
  hour('#0a1120 #15213a #2c3d57 #8ea9c4 #ece8d8 #02040a', { sun: 0.9, haze: 0.45, stars: 1, shade: 0.72 }),
  hour('#a9bcc8 #dbd8d1 #fadfc3 #ffc78f #ff6a2c #1b1c26', { sun: 1, haze: 1, stars: 0, shade: 0.4 }),
];

const blend = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
// the light at u, counted in stops. It holds for a while at each of them
export function hourAt(u) {
  const i = Math.max(0, Math.min(HOURS.length - 2, Math.floor(u)));
  const t = Math.max(0, Math.min(1, (u - i - 0.2) / 0.6));
  const s = t * t * (3 - 2 * t);
  return Object.fromEntries(Object.keys(HOURS[0]).map((k) => [k, blend(HOURS[i][k], HOURS[i + 1][k], s)]));
}
