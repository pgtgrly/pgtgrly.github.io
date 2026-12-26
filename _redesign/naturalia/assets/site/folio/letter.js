/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One letter as a small picture, for a seed to carry.
import { numbers } from './gl.js';
import { font, loaded } from '../faces.js';

const N = 128;
export function letter(press, text) {
  const c = Object.assign(document.createElement('canvas'), { width: N, height: N });
  const x = c.getContext('2d', { willReadFrequently: true });
  const paint = () => {
    x.clearRect(0, 0, N, N);
    x.fillStyle = x.strokeStyle = '#fff';
    x.lineWidth = 3.4;
    x.lineJoin = 'round';
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    let size = 96;
    x.font = font(size);
    const wide = x.measureText(text).width;
    if (wide > 72) x.font = font((size *= 72 / wide));
    const m = x.measureText(text);
    const y = N / 2 - 4 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    x.fillText(text, N / 2, y);
    // cut a little deeper than print, because it is small
    x.strokeText(text, N / 2, y);
    const px = x.getImageData(0, 0, N, N).data;
    // from the bottom up, as the card wants it
    return Uint8Array.from(
      { length: N * N },
      (_, i) => px[((N - 1 - Math.floor(i / N)) * N + (i % N)) * 4 + 3],
    );
  };
  const made = numbers(press.gl, 4, { data: paint(), wide: N, tall: N, round: false });
  loaded.then(() => {
    made.fill(paint());
    press.gl.generateMipmap(press.gl.TEXTURE_2D);
  });
  return made.t;
}
