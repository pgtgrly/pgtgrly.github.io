/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What makes it paper: clouds and hairs.
/* the fibre: a small picture that repeats without a seam. r: cloud, g: hairs */
export function fibre(N = 512) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true });
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#808080';
  c.fillRect(0, 0, N, N);
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * N,
      y = rnd() * N,
      r = 6 + rnd() ** 3 * 60,
      v = rnd() < 0.5 ? 0 : 255;
    for (const ox of [-N, 0, N])
      for (const oy of [-N, 0, N]) {
        if (x + ox + r < 0 || x + ox - r > N || y + oy + r < 0 || y + oy - r > N) continue;
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, `rgba(${v},0,0,.07)`);
        g.addColorStop(1, `rgba(${v},0,0,0)`);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = g;
        c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
  }
  const h = document.createElement('canvas');
  h.width = h.height = N;
  const d = h.getContext('2d', { willReadFrequently: true });
  d.fillStyle = '#808080';
  d.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * N,
      y = rnd() * N,
      a = rnd() * 6.3,
      l = 6 + rnd() * 34,
      b = a + (rnd() - 0.5) * 1.6;
    d.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)';
    d.lineWidth = 0.6 + rnd() * 1.1;
    for (const ox of [-N, 0, N])
      for (const oy of [-N, 0, N]) {
        if (x + ox < -45 || x + ox > N + 45 || y + oy < -45 || y + oy > N + 45) continue;
        d.beginPath();
        d.moveTo(x + ox, y + oy);
        d.quadraticCurveTo(
          x + ox + Math.cos(a) * l * 0.5,
          y + oy + Math.sin(a) * l * 0.5,
          x + ox + Math.cos(b) * l,
          y + oy + Math.sin(b) * l,
        );
        d.stroke();
      }
  }
  const A = c.getImageData(0, 0, N, N),
    B = d.getImageData(0, 0, N, N).data;
  for (let i = 0; i < A.data.length; i += 4) A.data[i + 1] = B[i];
  c.putImageData(A, 0, 0);
  return cv;
}
