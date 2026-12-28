/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pollinators and rain bells beneath the nursery shelf follow the selected plant.
import { sin, cos, PI, TAU, min, max, place, wash, bloom, oval, line, brush } from './paintbox.js';
import { cream, pine, ink, bark, paperWhite, print, dash, spot, drop } from './palette.js';

// A single clipped branch tied beneath the front of the bench.
function stem(c, plant, x, length, swing, draw) {
  place(c, x, 195, swing, 1, () => {
    dash(c, 0, 0, 0, length, pine, 7);
    dash(c, -1.6, 0, -1.6, length, '#95a34b', 3.5);
    plant.leaf(c, 0, 25, 2.81, 61, 3);
    plant.leaf(c, 0, 32, -0.15, 50, 2);
    c.translate(0, length);
    draw(c);
  });
}

function beetle(c, side) {
  const coat = side
    ? ['#ffed8a', '#ff5826', '#ae1025', '#3a1c16']
    : ['#fffaae', '#ffbd26', '#ec6511', '#832613'];
  for (let d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 18 * (i - 1);
      dash(c, 18 * d, z, 37 * d, z + z * 0.49, ink, 4.4);
      dash(c, 37 * d, z + z * 0.49, 43 * d, z + z * 0.86, bark, 2.6);
    }
    dash(c, 7 * d, -34, 16 * d, -51, ink, 2.5);
    spot(c, 16 * d, -51, 4.1, ink);
  }
  oval(c, 0, -26, 23, 22, ink);
  oval(c, 0, 6, 33, 37, bloom(c, -9, -22, 68, ...coat), 0, ink, 4.6);
  line(c, 'M0 -31Q-2 2 0 42', bark, 3.7);
  for (const d of [-1, 1]) {
    spot(c, 11 * d, -34, 5.4, cream);
    spot(c, 14 * d, -12, 7.1, ink);
    spot(c, 21 * d, 8, 6.8, ink);
    spot(c, 11 * d, 24, 5.9, ink);
  }
  oval(c, -16, -13, 12, 5.2, '#fffefcb5', -0.77);
}

function beetles(plant) {
  const bug = print(96, 122, beetle, 1.22, 2);
  return (c, t, open, rise) => {
    for (let j = 0; j < 3; j++) {
      const x = 268 * (j - 1),
        phase = 1.37 * t + 1.35 * j;
      const angle = 0.061 * sin(phase);
      const height = 102 + 17 * cos(phase * 0.78);
      stem(c, plant, x, height, angle, () => {
        plant.flower(c, 0, 0, 51, 0.076 * t + j, 2);
        const attract = 0.5 - 0.5 * cos(phase + open * PI);
        for (let n = 0; n < 2; n++) {
          const d = n ? 1 : -1;
          const dx = (114 - 66 * attract - 5 * rise) * d;
          const dy = sin(attract * PI) * (n ? 21 : -30) - 19 * rise;
          plant.leaf(c, 0, 4, d > 0 ? -0.056 : 3.19, 117 + 8 * cos(phase), n + 1, 0.84);
          place(c, dx, dy, -d * (PI * 0.43 + sin(phase) * 0.27), 0.77 + 0.17 * rise, () => bug(c, 0, 0, n));
        }
      });
    }
  };
}

function iris(c) {
  const shape = 'M0 0C-17 -8 -33 -46 -4 -62Q17 -54 14 -27Q11 -7 0 0Z';
  for (let j = 0; j < 8; j++) {
    place(c, 0, 0, (j * PI) / 4, j % 2 ? 0.88 : 1, () => {
      brush(c, shape, wash(c, -4, -53, 5, 1, '#d9abf7', '#9060bb', '#613285', '#552d67'), '#4f315b', 2.4);
      line(c, 'M1 -8Q-6 -30 -4 -48', '#ffe8ea', 1.59);
    });
  }
  spot(c, 0, 0, 21, bloom(c, -4, -12, 31, '#fff5bf', '#ffba30', '#a3460c'), bark, 2);
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12;
    spot(c, 14 * cos(a), 14 * sin(a), 3.94, '#fff7aa', bark, 1.7);
  }
}

function wing(c) {
  const upper = 'M1 1Q-21 -7 -53 -44C-79 -82 -36 -84 -11 -50Q4 -23 1 1Z';
  const lower = 'M0 -2C-32 -29 -65 7 -40 35Q-17 48 0 -2Z';
  brush(c, lower, wash(c, -36, 7, 0, 7, '#8030a1', '#eca2fc', '#7830bd'), ink, 4);
  brush(c, upper, wash(c, -6, -66, -18, -2, '#271050', '#8342cb', '#b96ee6'), ink, 4);
  line(c, 'M-1 -3L-50 -53M-3 -6L-25 -52M-4 2L-41 8M-4 2L-29 20', '#30194a', 3.3);
  for (let j = 0; j < 4; j++) spot(c, -51 + j * 9, -55 - 7 * sin(j), 4.8, cream);
  spot(c, -34, 18, 9, '#ffc669', ink, 3);
  spot(c, -34, 18, 3, cream);
}

function butterflies(plant) {
  const flower = print(149, 149, iris, 1.15);
  const fan = print(146, 161, wing, 1.16);
  return (c, t, open, rise) => {
    for (let j = 0; j < 4; j++) {
      const spin = t * 0.89 + j * 1.31 + open * PI * 0.74;
      const a = spin + 0.44 * rise;
      const x = (j - 1.5) * 212;
      const px = 86 * cos(a),
        py = 48 * sin(a);
      stem(c, plant, x, 91 + 6 * cos(j * 3), 0.04 * sin(spin), () => {
        function visitor() {
          place(c, px, py, -0.55 * cos(a) + 0.41 * sin(spin), 0.53 + 0.13 * rise, () => {
            const stroke = 0.15 + 0.85 * Math.abs(sin(t * 9.7 + 1.9 * j + 0.69 + rise));
            for (const d of [-1, 1]) {
              c.save();
              c.scale(d * stroke, 1);
              fan(c);
              c.restore();
            }
            oval(c, 0, -4, 6.8, 34, ink);
            line(c, 'M-9 -55L0 -31L11 -53', ink, 3);
          });
        }
        if (py < 0) visitor();
        place(c, 0, 0, -spin * 0.18, 0.88 + 0.16 * rise, () => flower(c));
        if (py >= 0) visitor();
      });
    }
  };
}

function bell(c) {
  for (let i = -2; i <= 2; i++) {
    place(c, 0, -35, -i * 0.48, 1, () => {
      const petal = 'M0 0C-33 19 -22 66 5 86Q33 36 0 0Z';
      brush(c, petal, wash(c, 5, 7, -6, 85, '#153d30', '#025450', '#178687', '#72d0cb', '#d1ffea'), pine, 3);
      line(c, 'M0 14Q-7 47 4 76', '#cfffe0', 2);
    });
  }
  spot(c, 0, -31, 15, '#3a812c', ink, 2);
}
function showers(plant) {
  const cup = print(151, 127, bell, 1.16);
  const dew = print(50, 64, (c) => drop(c, 0, 0, 19), 1.1);
  return (c, t, open, rise) => {
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 175,
        phase = j * 1.68 + t * 1.63;
      const residue = (j * 0.213 + 0.53 * t + open * 0.33) % 1;
      const length = 58 + 11 * sin(phase) + 13 * rise;
      stem(c, plant, x, length, 0.047 * sin(phase + 0.75), () => {
        const loss = max(0, min(1, (residue - 0.61) * 2.56));
        const abs = loss * loss;
        const y = 54 + 118 * abs;
        const r = 0.42 + 0.73 * min(1, residue / 0.49);
        c.save();
        c.globalAlpha *= 1 - abs * abs;
        place(c, 0, y, 0, r, () => dew(c));
        c.restore();
        place(c, 0, 0, 0.046 * sin(phase), 0.84 + 0.16 * rise, () => cup(c));
        const glint = 11 + 3 * cos(phase);
        oval(c, -17, 11, glint, 3.4, paperWhite, -0.91);
      });
    }
  };
}

export function garland(plant) {
  const shapes = { attract: beetles, orbit: butterflies, pour: showers };
  const cut = {};
  return (c, kind, t, open, rise) => {
    if (!Object.hasOwn(shapes, kind)) return false;
    const draw = (cut[kind] ??= shapes[kind](plant));
    draw(c, t, open, rise);
    return true;
  };
}
