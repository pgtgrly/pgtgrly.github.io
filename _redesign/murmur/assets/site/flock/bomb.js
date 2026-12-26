/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark for the birds to make: the bomb with its cracked face, the fuse, and the star of the spark. The sun is the disc behind it.
import { inside } from './places.js';

// drawn on the mark's own square of 64, where the disc has its middle at 32, 32 and reaches out 26
const BODY = new Path2D('M46.1 36A17.6 17.6 0 1 1 10.9 36A17.6 17.6 0 1 1 46.1 36Z');
const CAP = new Path2D(
  'M36.9 14.6L44.2 19.2C44.8 19.8 45 21.1 44.4 22L42 25.8C41.4 26.8 40 27 39 26.4L32 22C31.2 21.4 31 20.2 31.6 19.2L33.9 15.4C34.6 14.2 36 14 36.9 14.6Z',
);
const FUSE = new Path2D('M37.9 20.4Q38.6 14.6 42.4 14.4T46.4 15.6');
const CRACK = new Path2D('M45.6 24.6L42.6 28.4L39.2 31.2L35 30.6L32.2 34.2L28.4 34.6L25.6 38.4');
const SHINE = new Path2D('M17.6 32.4Q19 28 23 26');
const STAR = new Path2D('M46.8 9.8V21.4M41.8 12.7L51.8 18.5M51.8 12.7L41.8 18.5');
const SPARK = [46.8, 15.6];
const SMALLER = [29, 38, 0.86]; // the bomb a little smaller about this point, so that the fuse and the spark have room
const UNIT = 26;

const round = (x, path, width) => {
  x.lineCap = x.lineJoin = 'round';
  x.lineWidth = width;
  x.stroke(path);
};
// burnt: how much of the fuse is gone, 0 to 1. at: where the spark is by then, on the same square
export function bombPlaces([cx, cy, r], each) {
  const k = r / UNIT;
  const size = 64 * k;
  const put = (list) => list.map(([a, b]) => [a + cx - 32 * k, b + cy - 32 * k]);
  const dark = inside(size, size, each, (x) => {
    x.scale(k, k);
    round(x, FUSE, 2.2);
    const [mx, my, small] = SMALLER;
    x.translate(mx * (1 - small), my * (1 - small));
    x.scale(small, small);
    x.fill(BODY);
    x.fill(CAP);
    x.globalCompositeOperation = 'destination-out';
    round(x, CRACK, 1.7);
    round(x, SHINE, 1.7);
  });
  const star = inside(size, size, each, (x) => {
    x.scale(k, k);
    round(x, STAR, 2.5);
  });
  return {
    dark: put(dark),
    star: put(star),
    spark: [cx + (SPARK[0] - 32) * k, cy + (SPARK[1] - 32) * k],
    heart: [cx - 3.4 * k, cy + 4.3 * k],
  };
}
