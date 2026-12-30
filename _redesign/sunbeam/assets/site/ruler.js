// © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
// How wide the window is, on the way from one place to the next: the line at the bottom, and the number in it.
const LIGHT_YEAR = 9.46e15; // metres
const UNITS = [
  [LIGHT_YEAR * 1e9, 'billion light years'],
  [LIGHT_YEAR * 1e6, 'million light years'],
  [LIGHT_YEAR, 'light years'],
  [1e12, 'billion km'],
  [1e9, 'million km'],
  [1e3, 'km'],
  [1, 'm'],
  [1e-2, 'cm'],
  [0, 'mm'],
];

// two figures are enough: nobody can read more of them at this speed. Not toLocaleString: the first call loads the browser's
// whole formatter, 40 ms on a weak phone in the middle of the first scroll
const thousands = (n) => String(n).replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');
export function say(metres) {
  const [unit, name] = UNITS.find(([from]) => metres >= from);
  return `${thousands(+(metres / (unit || 1e-3)).toPrecision(2))} ${name}`;
}
// what lies between two known widths. `known` is [[how far along the way, metres], …]
export function width(known, k) {
  const i = Math.max(
      1,
      known.findIndex(([at]) => at >= k),
    ),
    [[a, m], [b, n]] = [known[i - 1], known[i]];
  return m * (n / m) ** Math.min(1, Math.max(0, (k - a) / (b - a)));
}
export function ruler(line) {
  let shown = '',
    seen = -1;
  return (metres, alpha) => {
    if (Math.abs(alpha - seen) > 0.01 || !alpha !== !seen) line.style.opacity = seen = alpha;
    const text = alpha ? say(metres) : shown;
    if (text !== shown) line.textContent = shown = text;
  };
}
