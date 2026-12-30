/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Makes the first picture of the page out of two pictures of the living gate: one without the star's fire behind the name, one with it.
//
//     ?quality=full&u=0&fire=0      take the canvas, 936 x 1560 upright, 1323 x 1477 for a tablet or 2300 x 1000 wide
//     ?quality=full&u=0&fire=1      the same again
//     node _redesign/ruins/_src/dusk.mjs dark.png lit.png dusk fire          (dusk-wide fire-wide for the wide ones,
//                                                                              dusk-mid fire-mid for a tablet held upright)
//
// The second file holds only the light, black where there is none. `mix-blend-mode: screen` puts it back exactly.
// Take them again when the gate, the hour of the first stop or the name has changed.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { createCanvas, loadImage } = await import(process.env.CANVAS ?? '@napi-rs/canvas');
const [dark, lit, dusk, fire, good = '66', fair = '60'] = process.argv.slice(2);
const paint = async (file) => {
  const image = await loadImage(readFileSync(file)),
    c = createCanvas(image.width, image.height),
    x = c.getContext('2d');
  x.drawImage(image, 0, 0);
  return { c, x, all: x.getImageData(0, 0, c.width, c.height) };
};
const save = (c, name, quality) => {
  const file = c.toBuffer('image/webp', +quality);
  writeFileSync(fileURLToPath(new URL(`../assets/site/${name}.webp`, import.meta.url)), file);
  console.log(name, c.width, c.height, `${(file.length / 1024).toFixed(0)} kB`);
};
const [a, b] = [await paint(dark), await paint(lit)];
for (let i = 0; i < a.all.data.length; i += 4)
  for (let k = 0; k < 3; k++) {
    const was = a.all.data[i + k],
      now = b.all.data[i + k];
    // the grain of the two pictures differs a little: leave out what is too weak to be light
    b.all.data[i + k] = now - was < 7 ? 0 : Math.round(255 * (1 - (255 - now) / Math.max(1, 255 - was)));
  }
b.x.putImageData(b.all, 0, 0);
save(a.c, dusk, good);
// the light is soft: half as many dots will do, except for the edges of the letters
const small = createCanvas(Math.round(b.c.width * 0.72), Math.round(b.c.height * 0.72));
small.getContext('2d').drawImage(b.c, 0, 0, small.width, small.height);
save(small, fire, fair);
