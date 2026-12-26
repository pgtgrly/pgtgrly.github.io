/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How to get from one letter to the next: up, along and down again in one smooth curve (van Wijk and Nuij, 2003).
// A place is [x, y, w]: where the middle of the window is on the card, and how many millimetres fit across it.
export function flight([ax, ay, aw], [bx, by, bw], rho = 1.25) {
  const dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy),
    r2 = rho * rho;
  if (d < 1e-3) {
    const s = Math.log(bw / aw);
    return (t) => [ax + dx * t, ay + dy * t, aw * Math.exp(s * t)];
  }
  const b = (w, o) => (bw * bw - aw * aw + o * r2 * r2 * d * d) / (2 * w * r2 * d),
    r = (k) => Math.log(-k + Math.sqrt(k * k + 1)),
    r0 = r(b(aw, 1)),
    r1 = r(b(bw, -1)),
    S = (r1 - r0) / rho;
  return (t) => {
    const s = t * S * rho + r0,
      k = (aw / (r2 * d)) * (Math.cosh(r0) * Math.tanh(s) - Math.sinh(r0));
    return [ax + k * dx, ay + k * dy, (aw * Math.cosh(r0)) / Math.cosh(s)];
  };
}
