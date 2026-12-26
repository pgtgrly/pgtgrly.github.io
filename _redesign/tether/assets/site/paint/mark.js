/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's own mark, a cracked bomb whose spark is an asterisk: as a sign, and as the thing itself. The outlines come from the file every design shares.
import { disc, thin } from './guide.js';

const SIZE = 64; // the mark is drawn on a square this big
export const FUSE = [48.8, 13.5]; // where the asterisk sits on it
const SPARK = 3; // the asterisk is the last three outlines
const DISC = 2; // the round sign is the first two

/** Its outlines, in order: [{ colour, path }]. */
export const readMark = async () => {
  const said = await fetch('/assets/site/studio-mark.svg').then((r) => r.text());
  const svg = new DOMParser().parseFromString(said, 'image/svg+xml');
  return [...svg.querySelectorAll('path')].map((p) => ({
    colour: p.getAttribute('fill'),
    path: new Path2D(p.getAttribute('d')),
  }));
};

const over = (g, x, y, size, draw) => {
  g.save();
  g.translate(x - size / 2, y + size / 2);
  g.scale(size / SIZE, -size / SIZE);
  draw();
  g.restore();
};

/** The round sign, `size` across, its middle at x, y. */
export const paintSign = (g, mark, x, y, size) => {
  disc(g, x + size * 0.05, y - size * 0.06, size * 0.51, size * 0.51, '#241f2e');
  over(g, x, y, size, () => {
    for (const { colour, path } of mark) {
      g.fillStyle = colour;
      g.fill(path);
    }
  });
};

/** The bomb by itself, on the same square; without its spark. */
export const paintBomb = (g, mark, x, y, size) => {
  const own = mark.slice(DISC, -SPARK);
  over(g, x, y, size, () => {
    g.lineJoin = 'round';
    g.lineWidth = 1.7;
    g.strokeStyle = '#c9743f'; // the light of the workshop, all round its edge
    for (const { path } of own.slice(0, 3)) g.stroke(path);
    for (const { colour, path } of own) {
      g.fillStyle = colour;
      g.fill(path);
    }
    const shine = g.createRadialGradient(20, 27, 1, 24, 32, 20);
    shine.addColorStop(0, thin('#8fa0b4', 0.6));
    shine.addColorStop(1, thin('#8fa0b4', 0));
    g.fillStyle = shine;
    g.fill(own[3].path);
    const crack = own.at(-1);
    g.fillStyle = crack.colour;
    g.fill(crack.path);
  });
};

/** Its spark, the asterisk, round 0, 0. */
export const paintAsterisk = (g, mark, size) => {
  disc(g, 0, 0, size * 0.16, size * 0.16, thin('#ff9a3c', 0.55));
  g.save();
  g.translate((-FUSE[0] * size) / SIZE, (FUSE[1] * size) / SIZE);
  g.scale(size / SIZE, -size / SIZE);
  const own = mark.slice(-SPARK);
  own.forEach(({ colour, path }, i) => {
    g.fillStyle = i ? colour : '#ff5a1f';
    g.fill(path);
  });
  g.restore();
};
