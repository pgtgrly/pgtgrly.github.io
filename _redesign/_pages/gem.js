/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One of AFTERARC's crystals, with its middle on 0, 0.
export function crystal(c, r, cracked) {
  const [t, b, l, q, m] = [
    [0, -r],
    [0, r * 1.15],
    [-r * 0.8, -r * 0.06],
    [r * 0.8, -r * 0.06],
    [0, r * 0.12],
  ];
  for (const [ink, ...points] of [
    ['#f0fff5', t, m, l],
    ['#bff9df', t, q, m],
    ['#52b5ac', m, q, b],
    ['#79ddc1', l, m, b],
  ]) {
    c.beginPath();
    for (const at of points) c.lineTo(...at);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
  }
  if (!cracked) return;
  c.beginPath();
  for (const at of [
    [-0.5, -0.4],
    [-0.1, -0.05],
    [-0.2, 0.3],
    [0.35, 0.55],
  ])
    c.lineTo(at[0] * r, at[1] * r);
  c.lineWidth = Math.max(1.2, r * 0.12);
  c.strokeStyle = '#06211f';
  c.stroke();
}
