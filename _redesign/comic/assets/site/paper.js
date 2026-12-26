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
  const at = (i, j) => grid[(i % CELLS) + (j % CELLS) * CELLS];
  const cloud = (u, v) => {
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const top = at(i, j) * (1 - a) + at(i + 1, j) * a;
    const foot = at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a;
    return top * (1 - b) + foot * b;
  };
  for (let k = 0; k < SIZE * SIZE; k++) {
    const [u, v] = [k % SIZE, Math.floor(k / SIZE)];
    const grain = (cloud(u / 10, v / 10) - 0.5) * 9 + (dice() - 0.5) * 9;
    const speck = dice() > SPECK ? -44 : 0;
    COLOUR.forEach((c, n) => (picture.data[k * 4 + n] = c + grain + speck));
    picture.data[k * 4 + 3] = 255;
  }
  x.putImageData(picture, 0, 0);
  document.documentElement.style.setProperty('--paper', `url(${canvas.toDataURL()})`);
}
