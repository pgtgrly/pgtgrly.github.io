/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lower ski carries the weight. The pelvis travels across the
// bindings first, then the shoulders and the outside hand follow.
import { place, brush, line, oval, wash, sin, atan2, hypot, PI } from './paintbox.js';

export const ink = '#082e55',
  blue = '#145988',
  indigo = '#123f73',
  aqua = '#07abd0',
  ice = '#b9e9f5',
  snow = '#fffdf0',
  lemon = '#ffdc6a',
  sun = '#ffac22',
  fire = '#f53e23',
  wine = '#a11831';

function rail(c, x, y, heading, edge, i) {
  // Tails, bindings and turned-up tips are foreshortened in the fall line.
  place(c, x, y, 0, 1, () => {
    c.transform(1, 0, heading * 1.19, 1, 0, 0);
    brush(c, 'M-5-65L6-65L11 54Q12 83 5 88L-8 87Q-14 79-12 56Z', ink, ink, 1.3);
    brush(c, 'M-5-65L6-65L9 52Q14 81 0 81Q-10 82-10 64Z', i > 0 ? sun : fire);
    line(c, 'M0-55V59', ink, 5.6);
    brush(c, 'M-11 42L9 30L10 46L-10 58Z', snow);
    brush(c, 'M-11 58L10 48L10 54L-11 63Z', ink);
    line(c, 'M-8 71Q0 61 9 67', snow, 2);
  });
  place(c, x, y, edge, 1, () => {
    brush(c, 'M-18-14H12L21 6L17 16H-18L-22 8Z', ink);
    brush(c, 'M-23-12H24L26-6H-25Z', wine);
    brush(
      c,
      'M-17-39H16L15-16Q22-9 21 3Q0 14-19 6Z',
      wash(c, -18, -9, 17, 0, ice, snow, snow, blue),
      ink,
      3.2,
    );
    brush(c, 'M-17-39L8-38L15-14L-12-11L-16-2Z', fire);
    line(c, 'M-14-31H12M-14-21H12', ink, 4);
    line(c, 'M-12-32H-4M-10-22H-2', lemon, 2);
    line(c, 'M-13 3L-5-3H10', blue, 3);
  });
}
function section(c, a, b, w, W, fill, edge, band) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const d = hypot(dx, dy);
  place(c, a[0], a[1], atan2(dy, dx) - PI * 0.5, 1, () => {
    c.beginPath();
    c.moveTo(-w, 0);
    c.quadraticCurveTo(-w * 0.9, -w * 1.1, 0, -w * 0.8);
    c.quadraticCurveTo(w, -w * 0.71, w, 0);
    c.lineTo(W, d);
    c.quadraticCurveTo(0, d + W, -W, d);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2.8;
    c.stroke();
    c.beginPath();
    c.moveTo(w - 3, -3);
    c.lineTo(W - 2, d);
    c.lineTo(0.42 * W, d + 1);
    c.lineTo(0.09 * w, 0.43 * d);
    c.lineTo(0.6 * w, 0.33 * d);
    c.closePath();
    c.fillStyle = edge;
    c.fill();
    if (band) {
      c.save();
      c.scale((w + W) / 44, d / 96);
      brush(c, 'M-20 36L21 14V25L-20 49Z', snow);
      brush(c, 'M-19 51L21 30V40L-19 60Z', aqua);
      c.restore();
    }
  });
}
function trousers(c, s, hip, knee, ankle, lift) {
  section(c, hip, knee, 30, 24, s > 0 ? fire : '#d2282a', wine, true);
  section(c, knee, ankle, 24, 15, ink, blue, false);
  place(c, knee[0], knee[1], lift * 0.27, 1, () => {
    brush(c, 'M-23-3Q-8-25 16-17L23-1L10 20L-16 17Z', blue, ink, 3.2);
    brush(c, 'M-19-7L-7-14L15-10L-20 5Z', aqua);
    line(c, 'M-16 11L16-1', snow, 5.4);
  });
}
function sleeve(c, s, shoulder, elbow, hand, lean) {
  // The pole passes behind the boot before it is planted.
  const pole = lean * 0.43 - s * 0.56;
  const len = 107 + 35 * s * lean;
  place(c, hand[0], hand[1], pole, 1, () => {
    c.scale(1, len / 144);
    line(c, 'M0-23L-2 163', ink, 5.6);
    line(c, 'M-1-12L-3 143', lemon, 2.7);
    line(c, 'M0 22L-1 74', fire, 5.7);
    oval(c, -2, 141, 10, 3.1, ink);
    line(c, 'M-2 144L-2 164', blue, 2.4);
  });
  section(c, shoulder, elbow, 24, 18, fire, wine, true);
  section(c, elbow, hand, 18, 14, blue, ink, false);
  place(c, hand[0], hand[1], pole, 1, () => {
    line(c, 'M0-20L0 18', ink, 13);
    brush(c, 'M-13-10Q-7-23 15-15L17 6L7 15L-12 11Z', sun, ink, 3.2);
    line(c, 'M-9-9L14-5M-6 0L13 3', wine, 3.6);
    brush(c, 'M-15-15L-13 14L3 20L1-19Z', fire, ink, 2.5);
    line(c, 'M-13 3L-3 6', snow, 5.1);
  });
}
export function helmet(c, t, look) {
  // A single mirrored lens. Two peaks slide past in the glass.
  place(c, 0, 0, -look * 0.11, 1, () => {
    oval(c, 0, -9, 48, 46, wash(c, -40, -32, 43, 19, snow, '#f7f7ee', ice, blue), 0, ink, 4);
    brush(c, 'M-46-18Q-49-43-14-54Q-19-47-23-24Z', fire);
    brush(c, 'M6-53Q39-48 47-18L22-20Z', fire);
    line(c, 'M-2-49L4-28', aqua, 7);
    brush(c, 'M-42-6L-32 30L-13 48L17 43L37 25L46-8Z', ink, ink, 2.8);
    brush(c, 'M-24 8L-15 39L2 46L17 39L25 6Z', blue);
    for (const s of [-1, 1]) {
      oval(c, 46 * s, 1, 7, 15, fire, s * 0.05, ink, 3);
      oval(c, s * 43, 5, 3, 6, snow);
      for (let i = 0; i < 3; i++) oval(c, s * (4 + i * 4.5), 28 - i * 2, 1.3, 3, ink, -s * 0.16);
    }
    place(c, look * 6, -3, 0.039 * sin(t * 3), 1, () => {
      const rim =
        'M-46-11Q-43-22-2-22Q36-22 45-15Q49-7 39 12Q35 23 15 20L5 15Q0 11-5 15L-13 20Q-37 24-40 15Z';
      brush(c, rim, wash(c, 0, -21, 0, 19, '#fe4425', sun, lemon, '#ff6927', wine), ink, 5);
      brush(c, 'M-40 6L-25-2L-17 3L-6-7L4 1L13-4L24 5L39-2L34 10L25 14L5 8L-4 8L-22 16L-35 12Z', wine);
      line(c, 'M-38-11Q-22-18 27-15', snow, 3);
      brush(c, 'M-14-14L-8-15L-26 12L-32 13ZM-3-15H2L-9 2H-15Z', '#fff9e4af');
    });
  });
}

function bib(c, t, lean, logo) {
  brush(c, 'M-32 10Q-49-42-48-76Q-37-105 1-100Q35-103 46-80Q54-63 33 12Z', fire, ink, 4);
  brush(c, 'M25-92L47-80L39-34L23-57L10-53L18-72ZM-35-9L25-16L31 10L-33 13Z', wine);
  brush(c, 'M-39-92Q3-69 41-91L35-27L-39-21Z', snow, ink, 2.5);
  brush(c, 'M-39-37L35-48L36-27L-34-20Z', ice);
  brush(c, 'M-40-28L35-38L34-29L-38-20Z', aqua);
  if (logo) logo(c);
  else {
    brush(c, 'M-22-39L-4-62L5-51L11-58L24-43Z', ink);
    brush(c, 'M-4-62L6-50L0-49L2-44L-7-53Z', aqua);
    oval(c, 15, -65, 7, 7, fire);
  }
  line(c, 'M-29 3L-6-2L16 0L31-4', ink, 6);
  place(c, -5 * lean, -102 + 1.3 * sin(2 * t), -0.16 * lean, 0.94, () => helmet(c, t, -lean));
}
export function racer(c, t, lean, kick = 0) {
  const edge = 0.14 * lean;
  const length = 118 * lean;
  const base = -117 + 31 * lean * lean - 17 * kick + sin(3 * t) * 1.9;
  const waist = [length, base];
  const chest = [waist[0] + 40 * lean - 8, base - 70];
  const bend = 39 * lean;
  const side = lean > 0 ? -1 : 1;
  const leg = (s) => {
    const inner = s * lean;
    const ankle = [s * (37 + 14 * kick + 19 * Math.max(0, inner)), -19 - inner * 21];
    const knee = [0.55 * length + bend + s * 36, base * 0.39 - 16 - inner * 27];
    const hip = [waist[0] + s * 18, waist[1] + inner * 11];
    trousers(c, s, hip, knee, ankle, lean);
    rail(c, ankle[0], ankle[1] + 12, 0.57 * lean, edge, s);
  };
  const arm = (s) => {
    const inside = s * lean;
    const shoulder = [chest[0] + s * 39, chest[1] + inside * 4];
    const elbow = [shoulder[0] + s * (46 + inside * 7), shoulder[1] + 37 - 26 * kick];
    const hand = [elbow[0] + s * (18 + inside * 21), elbow[1] + 25 + inside * 31 - 28 * kick];
    sleeve(c, s, shoulder, elbow, hand, lean);
  };
  arm(-side);
  leg(-side);
  place(c, waist[0], waist[1], lean * 0.41, 1, () => {
    brush(c, 'M-38 12L-39-23H42L41 19Q0 32-38 12Z', ink, ink, 4);
  });
  leg(side);
  arm(side);
  place(c, waist[0], waist[1], lean * 0.41, 1, () => bib(c, t, lean));
}
