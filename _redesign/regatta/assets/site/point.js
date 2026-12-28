/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The opposite shore, with its railway, viaduct and working light.
import { random, cos, sin, place, oval, brush, line } from './paintbox.js';
import { print, dash, patch, gleam, sail, ink, sun, lemon, gold, wake, vermillion, plum } from './ink.js';

// Above the eastern groyne a narrow steam line climbs past stone arches.
// The breakwater sits in the same coordinates by day and by night.
export function point(day) {
  const face = day ? '#ffde99' : '#a64646';
  const stroke = day ? '#0e5c87' : '#211c45';
  const wall = day ? '#ffefe1' : '#54314a';
  const glass = day ? '#1c8ca4' : '#ffc655';
  return print(588, 290, (c) => {
    const r = random(278);
    c.translate(-291, 121);
    brush(c, 'M0-205Q68-253 115-209L215-134Q248-124 298-87Q359-49 420 0H0Z', day ? '#8bced5' : '#cf6a5c');
    brush(c, 'M0-115L52-152L130-101L160-108L251-45L330 0H0Z', day ? '#158fa5' : '#773955');
    // Headland cuttings and arched stonework.
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 32,
        y = -73 + i * 4.43;
      place(c, x, y, 0.133, 0.99, () => {
        patch(c, -1, 0, 35, 49, 0, face);
        brush(c, 'M4 49V22C4 4 29 4 29 22V50Z', stroke);
        dash(c, 0, 3, 32, 3, stroke, 3);
      });
    }
    for (let i = 0; i < 8; i++) {
      const x = 13 + i * 16;
      const y = -78 + 0.13 * x;
      patch(c, x, y - 13, 17, 15, 2, i % 2 ? glass : vermillion, stroke, 1.2);
      dash(c, x + 3, y - 8, x + 14, y - 8, sail, 4);
    }
    for (let j = 0; j < 8; j++) {
      const x = 112 + j * 14;
      const y = -102 - 0.22 * x + 4 * j;
      oval(c, x, y, 15 - j, 7 - j * 0.62, day ? '#fff1d8b5' : '#ffd69ca6');
    }
    brush(c, 'M0-61L80-40L142-27L265-44L341-17L417-6L465 1H0Z', stroke);
    for (let j = 0; j < 28; j++) {
      const x = 16 + r() * 305;
      const h = 18 + r() * 68;
      const y = -15 - 22 * cos(0.011 * x) ** 2;
      oval(c, x, y, 6 + 5 * r(), h, stroke, -0.051 + 0.1 * r());
    }
    for (let i = 0; i < 6; i++) {
      const x = 27 + i * 37,
        h = 45 + r() * 44,
        y = -h;
      patch(c, x, y, 45, h, 1, wall, stroke, 2.2);
      brush(c, 'M' + (x - 4) + ' ' + y + 'l25-19 27 19Z', vermillion, stroke, 2);
      patch(c, x + 5, y + 6, 13, 12, 2, glass);
      patch(c, x + 26, y + 6, 11, 12, 2, glass);
      for (let t = 0; t < 3; t++) dash(c, x + 8 + t * 14, y + 24, x + 8 + t * 14, y + 41, glass, 4);
    }
    // A tapering lantern tower with a covered gallery.
    place(c, 358, -16, 0, 1, () => {
      brush(c, 'M-18-109H17L28 4H-29Z', day ? sail : '#e67549', stroke, 3.7);
      brush(c, 'M-17-108H-8L-10 4H-28Z', day ? face : plum);
      brush(c, 'M-21-85L19-76L21-51L-23-59ZM-25-36L23-25L25-7L-26-17Z', day ? vermillion : stroke);
      for (let i = 0; i < 3; i++) patch(c, -3, -95 + i * 31, 8, 13, 2, glass, stroke, 1.9);
      patch(c, -21, -153, 40, 39, 4, glass, stroke, 4.1);
      patch(c, -37, -118, 74, 9, 3, vermillion, stroke, 3.3);
      brush(c, 'M-27-153L0-180L27-153Z', vermillion, stroke, 3);
      line(c, 'M0-201V-178M-35-119V-136H35V-119M-20-136V-118M20-136V-118', stroke, 3.2);
      dash(c, -30, -114, 31, -114, sun, 2.4);
      dash(c, -8, -153, -8, -121, stroke, 3);
      dash(c, 8, -153, 8, -121, stroke, 3);
      brush(c, 'M0-202L46-195L38-190L44-185H0Z', day ? vermillion : lemon, stroke, 2);
      oval(c, 0, -136, 7, 12, lemon);
    });
    patch(c, 0, -16, 538, 18, 3, stroke);
    patch(c, 286, -24, 114, 9, 4, face, stroke, 3);
    for (let i = 0; i < 97; i++) {
      const x = r() * 569;
      oval(c, x, -5 - r() * 7, 5 + 10 * r(), 3 + 10 * r(), stroke);
    }
    for (let i = 0; i < 7; i++) {
      const x = 14 + 82 * i;
      const bulb = day ? gold : lemon;
      dash(c, x, -4, x, -33, stroke, 4);
      oval(c, x, -34, 4.4, 4.4, bulb, 0, stroke, 2);
      dash(c, x, -28, x + 76, -28, stroke, 2);
    }
    dash(c, 0, 1, 562, 1, day ? wake : sun, 4);
  });
}
export function sweep(c, t, day) {
  if (!day) {
    place(c, 358, -152, 0, 1, () => {
      c.scale(1, 0.31);
      c.rotate(1.11 * sin(0.91 * t));
      brush(c, 'M0 0L521-82L521 82Z', '#ffce5751');
    });
  }
  gleam(c, 358, -152, (day ? 10 : 22) + 7 * sin(t * 2.7), day ? sail : lemon);
  for (let j = 0; j < 5; j++) {
    const x = 52 + 82 * j;
    dash(c, x, 10 + j * 3, x + 32 * cos(t * 1.2 + j), 10 + j * 3, day ? wake : ink, 3.5);
  }
}
