/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shoulder is the pivot. The head turns on a separate joint to
// keep the muzzle just on the waterline while the forelegs are braced.
import { oval, brush, line, place, cos, sin, ease, wash } from './paintbox.js';
import { moon, night, peat, sienna, flocks } from './reserve.js';
import { pool } from './disk.js';

const auburn = '#7b2831',
  cream = '#ffe890',
  umber = '#451f2c',
  gold = '#ffb644';
function hoof(c, x, y, a, k, far, rear) {
  place(c, x, y, a, k, () => {
    // The hock turns back below the stifle of the hind leg.
    brush(
      c,
      rear
        ? 'M-18-14Q-26 12-6 34L-12 62L-9 71L-8 131L-12 144L-5 147L4 142L-1 131L2 62L12 31L15-11Z'
        : 'M-13-12L-9 48L-11 60L-7 70L-6 130L-11 143L-3 147L5 143L1 132L5 69L9 56L12-12Z',
      far ? '#ab3933' : wash(c, 0, 4, 0, 146, gold, '#ffca61', cream),
      umber,
      2.2,
    );
    brush(c, 'M-12 141L2 140L12 148L12 152L-12 152Z', umber);
    brush(
      c,
      'M-9 19L0 14L9 19L7 31L-6 31ZM-6 36L5 37L6 48L-1 52L-7 47ZM-6 59L0 55L4 60L0 67L-5 66Z',
      far ? '#732839' : sienna,
    );
  });
}
function face(c, t, f) {
  for (let i = 0; i < 2; i++)
    place(c, -6 + 16 * i, -14, 0.33 * i - 0.24, 1, () => {
      brush(c, 'M-5 1L-2-18L2-18L5 2Z', cream, umber, 1.8);
      oval(c, 0, -17, 5.5, 5.4, umber);
    });
  place(c, -14, -9, -0.07 - 0.18 * sin(t * 3), 1, () => {
    brush(c, 'M7-2Q-2-21-31-19Q-25 7-3 7Z', gold, umber, 2);
    brush(c, 'M1 1L-22-13Q-19-1 1 1Z', sienna);
  });
  brush(c, 'M-17-9Q-3-25 21-13L42 2Q52 4 55 13Q60 24 48 30L28 28Q18 20 3 21Q-16 20-17-9Z', gold, umber, 2.5);
  brush(c, 'M28-8Q33-1 28 7L14 16Q19 23 29 27L46 31Q55 30 57 19Q57 8 44 4Z', cream);
  brush(c, 'M35 10Q48-4 57 12Q64 24 50 30L36 29L28 25Z', peat);
  oval(c, 50, 13, 5, 3, night, 0.47);
  line(c, 'M37 21Q46 25 55 23', night, 2.1);
  brush(c, 'M-11-7L-5-14L4-12L-2-2ZM-12 4L-6 0L1 9L-2 16L-12 12Z', sienna);
  oval(c, 11, 1, 8, 7, moon, 0.07);
  const open = f > 0.8 ? 0.13 : Math.abs(sin(0.82 * t + 0.38)) < 0.07 ? 0.13 : 1;
  oval(c, 12, 0, 6, 6 * open, night);
  if (open > 0.3) oval(c, 14, -2, 1.8, 1.8, moon);
  line(c, 'M-1-6Q6-2 17-6', umber, 2.6);
}
function neck(c) {
  brush(c, 'M-23 4Q-27-27-18-92L-13-193L11-193Q8-52 27 5C25 29-24 28-23 4Z', gold, umber, 2.1);
  brush(c, 'M8-184Q4-98 20 7L29 13Q12-47 12-184Z', cream);
  brush(
    c,
    'M-41 0L-37-31L-40-26L-32-65L-36-60L-27-99L-30-97L-24-132L-27-130L-18-177L-14-187L-11-165L-16-88L-22-28L-22 5Z',
    umber,
  );
  for (let j = 0; j < 7; j++) {
    place(c, -3, j * 24 - 164, cos(j * 2) * 0.19, 0.7 + j * 0.071, () => {
      brush(
        c,
        j % 2 ? 'M-14-12L1-12L10-1L4 10L-13 10L-19-1Z' : 'M-15-8L-1-15L11-10L13 1L-3 13L-15 6Z',
        j % 3 ? sienna : auburn,
      );
    });
  }
}
export function water(c, t, age) {
  const drink = ease(age * 0.92) * (1 - ease((age - 2.45) * 0.81));
  const a = 0.278 + 0.038 * sin(0.98 * t) * (1 - drink) + drink * 1.996;
  flocks(c, t, 106, -157, 1.12, 1, peat, 6);
  oval(c, -83, 147, 135, 10, umber);
  // A broken reflection, scattered by small waves.
  for (let n = 0; n < 17; n++) {
    const width = 3 + (n % 4) * 2.7,
      y = 167 + n * 5;
    c.fillStyle = n % 3 ? '#7f263c58' : '#ffdd728e';
    for (let j = 0; j < 4; j++) {
      const x = [-138, -111, -49, -34][j] + 7 * sin(2 * t + n * 0.92 - j);
      c.fillRect(x - width, y, width * 2.4, 2);
    }
  }
  // Four legs at distinct depths.
  hoof(c, -139, -15, -0.14, 0.989, true, true);
  hoof(c, -40, -21, 0.29, 1.04, true, false);
  place(c, -169, -27, 0.21 * sin(2 * t) - 0.12, 1, () => {
    line(c, 'M6-4Q-13-12-20 24Q-23 53-31 62', umber, 4);
    brush(c, 'M-29 54Q-52 58-48 90Q-23 75-29 54Z', night);
  });
  brush(
    c,
    'M-175-30Q-161-52-136-49Q-76-50-48-76Q-7-73-6-31Q0 19-49 20Q-90 23-131 10Q-154 18-175 1Z',
    wash(c, -75, -59, -65, 23, gold, '#ffcb59', cream),
    umber,
    2.7,
  );
  hoof(c, -153, -5, -0.104, 1.024, false, true);
  hoof(c, -22, -9, 0.1, 1.022, false, false);
  brush(
    c,
    'M-173-28Q-161-48-139-46L-138-17L-159-3L-173-11ZM-130-43L-107-48L-97-30L-113-15L-133-23ZM-98-50L-73-58L-65-38L-76-26L-91-29ZM-104-9L-91-22L-71-16L-78 6L-97 4ZM-69-25L-56-40L-43-22L-54 2L-67-2Z',
    sienna,
  );
  brush(
    c,
    'M-165 7L-159-4L-143-9L-139 6L-146 12L-160 11ZM-135-12L-122-16L-109-7L-111 5L-129 2ZM-37-1L-27-18L-10-13L-11 6L-22 12Z',
    auburn,
  );
  place(c, -40, -46, a, 1, () => {
    neck(c);
    place(c, 1, -190, 0.17 + drink * 1.09 - a, 1, () => face(c, t, drink));
  });
  const w = age - 1;
  if (w > 0 && w < 3.1) {
    for (let j = 0; j < 4; j++) {
      const p = (w - j * 0.29) * 0.52;
      if (p > 0 && p < 1) {
        c.save();
        c.globalAlpha *= 1 - p;
        pool(c, 104, 139, 14 + p * 106, moon, 3);
        c.restore();
      }
    }
  }
  if (w > 1.48 && w < 2.3) {
    const p = (w - 1.48) * 1.22;
    for (let j = 0; j < 4; j++)
      oval(c, 103 + 53 * p - j * 7, 138 - 239 * p + 236 * p * p + j * 5, 2, 3.8, moon, -0.33);
  }
}
