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
] = Array.from({ length: 16 }, (_, i) => i);
export const LAYERS = 16,
  SIDE = 512;
