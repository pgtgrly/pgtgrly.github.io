/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which picture lies where in the stack that tiles.js paints.
export const [
  PLAIN,
  SCROLL,
  DAMASK,
  WOOD,
  LINEN,
  IRON,
  RAYS,
  SKY,
  CITY,
  NEAR,
  MOON,
  FACES,
  CHEER,
  FRAMES,
  SIGNS,
  BOARDS,
  LETTERS,
] = Array.from({ length: 17 }, (_, i) => i);
export const LAYERS = 17,
  SIDE = 512;
// which letter lies where on the sheet of letters: six in a row, seven rows
export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-x&?!';
export const letterAt = (q) => {
  const i = Math.max(0, ABC.indexOf(q)),
    x = i % 6,
    y = Math.floor(i / 6);
  return [x / 6 + 0.004, 1 - (y + 1) / 7 + 0.004, (x + 1) / 6 - 0.004, 1 - y / 7 - 0.004];
};
