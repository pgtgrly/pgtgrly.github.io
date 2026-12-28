/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cheap paper for the whole page: a small tile of it, made once, with a few specks in the pulp.
const SIZE = 240;
const CELLS = 24;
const COLOUR = [235, 226, 204];
const SPECK = 0.9985; // one point in this many is not a speck

export function paper() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const x = canvas.getContext('2d');
  const picture = x.createImageData(SIZE, SIZE);
  let seed = 7;
  const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Array.from({ length: CELLS * CELLS }, dice);
  const data = picture.data;
  const step = SIZE / CELLS;
  const [red, green, blue] = COLOUR;
  let k = 0;
  // The same horizontal weights belong to every row in one cell.
  const phases = Array.from({ length: step }, (_, i) => i / step);
  const row = new Float64Array(CELLS);
  for (let v = 0; v < SIZE; v++) {
    const j = Math.floor(v / step),
      f = phases[v % step];
    for (let i = 0; i < CELLS; i++) {
      const a = grid[j * CELLS + i],
        b = grid[((j + 1) % CELLS) * CELLS + i];
      row[i] = a + (b - a) * f;
    }
    for (let i = 0; i < CELLS; i++) {
      const a = row[i],
        b = row[(i + 1) % CELLS];
      for (let x = 0; x < step; x++) {
        const grain = (a + (b - a) * phases[x] + dice() - 1) * 9 + (dice() > SPECK ? -44 : 0);
        data[k++] = red + grain;
        data[k++] = green + grain;
        data[k++] = blue + grain;
        data[k++] = 255;
      }
    }
  }
  x.putImageData(picture, 0, 0);
  // Encode off the input path and release the little printing surface.
  canvas.toBlob((blob) => {
    canvas.width = canvas.height = 1;
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    document.documentElement.style.setProperty('--paper', `url("${url}")`);
    addEventListener('pagehide', function leave(e) {
      if (e.persisted) return;
      URL.revokeObjectURL(url);
      removeEventListener('pagehide', leave);
    });
  });
}
