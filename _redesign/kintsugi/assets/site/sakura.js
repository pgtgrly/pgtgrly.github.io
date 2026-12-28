/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Folded petals, leaves and the tiny anthers at their centres. Each
// material on the branch only needs one draw, however full the flowers.
import { sin, cos, PI, TAU, paper, wash, line } from './paintbox.js';
import { clay } from './clay.js';
import { orb, brass } from './wheel.js';
import { pose } from './pose.js';
import { twigs } from './twigs.js';

function folded(leaf) {
  const data = clay();
  data.grid(8, 10, (u, v) => {
    const x = u * 2 - 1,
      edge = sin(v * PI) ** 0.55;
    const cut = leaf ? 0 : 0.118 * Math.exp(-x * x * 22) * v ** 4;
    const width = leaf ? 0.301 * (1.13 - v * 0.333) : 0.296 + 0.325 * v;
    const across = leaf ? edge : edge * 0.69 + 0.307 * v;
    const z = leaf
      ? 0.12 * Math.abs(x) * edge - 0.29 * v * v
      : 0.186 * x * x * edge + 0.162 * v * v + 0.056 * sin(v * 4 + x);
    return [
      [x * width * across, v * (1 - (leaf ? 0.147 : 0.09) * x * x) - cut, z],
      [-x * 0.73, leaf ? 0.57 * v : -0.56 * v + 0.21 * x * x, 1],
      [u, v],
    ];
  });
  return data;
}

// Bake the permanent branches. Rigid transforms with a uniform scale
// preserve the direction of the normals when the shader normalizes them.
function plant(into, pattern, axis) {
  const next = into.data.length / 10;
  const points = pattern.data;
  for (let i = 0; i < points.length; i += 10) {
    for (let j = i; j < i + 6; j += 3) {
      const x = points[j],
        y = points[j + 1],
        z = points[j + 2];
      for (let k = 0; k < 3; k++) {
        into.data.push(axis[k] * x + axis[k + 4] * y + axis[k + 8] * z + (i === j ? axis[k + 12] : 0));
      }
    }
    into.data.push(points[i + 6], points[i + 7], 1, 0);
  }
  for (const index of pattern.indices) into.indices.push(next + index);
}
function blush(d, light) {
  return d.texture(
    paper(96, 112, (c) => {
      c.fillStyle = wash(
        c,
        0,
        0,
        0,
        110,
        ...(light
          ? ['#aa2442', '#ff92a1', '#ffe2da', '#fff2de']
          : ['#8c183e', '#ec5566', '#ff9f98', '#ffd0bd']),
      );
      c.fillRect(0, 0, 96, 112);
      for (let j = 0; j < 15; j++) {
        const x = (j - 7) * 6;
        line(
          c,
          `M48 2 Q${44 + x * 0.68} 44 ${48 + x} ${86 - (j % 3) * 7}`,
          j % 2 ? '#cc3f602a' : '#fff6eb6b',
          1.6,
        );
      }
    }),
  );
}
export function sakura(d) {
  const { wood, flowers, leaves, buds } = twigs(d);
  const a = clay(),
    b = clay(),
    c = clay(),
    shoots = clay(),
    tips = clay();
  const petal = folded(false),
    leaf = folded(true);
  const seed = orb(7, 5),
    pollen = orb(5, 3);
  const twig = d.texture(
    paper(80, 120, (c) => {
      c.fillStyle = wash(c, 0, 0, 73, 102, '#28402f', '#40522b', '#8fa04c', '#d3bd65');
      c.fillRect(0, 0, 80, 120);
      line(c, 'M40 0V120', '#cad086', 3);
      for (let i = 0; i < 6; i++) {
        const y = 12 + i * 15;
        line(c, `M0 ${y + 24} L40 ${y} L80 ${y + 24}`, '#e5db863f', 2);
      }
    }),
  );
  const white = blush(d, true),
    pink = blush(d, false);
  for (const [i, point] of flowers.entries()) {
    const node = pose(null, ...point);
    for (let j = 0; j < 5; j++) {
      const angle = (j * TAU) / 5,
        tilt = 0.152 + 0.17 * sin(i + j);
      const limb = pose(
        node,
        -0.061 * sin(angle),
        0.061 * cos(angle),
        0.026 * cos(3 * angle),
        0.985 + 0.039 * sin(i + j * 4),
        tilt,
        0,
        angle,
      );
      plant(i % 4 === 0 ? b : a, petal, limb);
    }
    plant(c, seed, pose(node, 0, 0, 0.145, 0.108));
    for (let j = 0; j < 8; j++) {
      const angle = (j * TAU) / 8;
      const r = 0.193 + 0.073 * sin(j * 2.3);
      plant(c, pollen, pose(node, r * cos(angle), r * sin(angle), 0.213 + 0.046 * cos(i + j), 0.063));
    }
  }
  for (const point of leaves) plant(shoots, leaf, pose(null, ...point));
  for (const point of buds) plant(tips, seed, pose(pose(null, ...point), 0, 0, 0, [1, 1.4, 1]));
  const canopy = d.mesh(a),
    coral = d.mesh(b),
    dust = d.mesh(c),
    green = d.mesh(shoots),
    fruit = d.mesh(tips);
  const wing = d.mesh(petal);
  return {
    flowers,
    draw(root) {
      d.piece(wood, root, [0.301, 0.147, 0.085], -0.6);
      d.piece(green, root, undefined, -0.8, twig);
      d.piece(fruit, root, [0.931, 0.237, 0.307], -0.8);
      d.piece(canopy, root, undefined, -0.8, white);
      d.piece(coral, root, undefined, -0.8, pink);
      d.piece(dust, root, brass, 1);
    },
    flutter(root, i) {
      d.piece(wing, root, undefined, -0.8, i % 3 ? white : pink);
    },
  };
}
