/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor has built.
import { rng } from '../kit/shape.js';
import { Island, heightAt, groundAt, stamp, lamp, measured, touched } from './engine.js';
import { V, C } from './colours.js';
import { house, tower, tree } from './bricks.js';

export function rebuild(life) {
  if (life.made) {
    life.scene.remove(life.made.group);
    life.made.group.children.forEach((m) => {
      m.geometry.dispose();
      m.dispose();
    });
  }
  const I = (life.made = new Island(4, 0)),
    seen = new Set();
  for (const b of life.mine) {
    I.now = b.t;
    const R = rng(Math.round(b.x * 31 + b.z * 17) || 5);
    if (b.land)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (Math.abs(i) + Math.abs(j) < 4) {
            const k = `${b.x + i},${b.z + j}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const e = Math.abs(i) + Math.abs(j) > 2;
            I.put(
              'box',
              b.x + i,
              -1.4,
              b.z + j,
              1,
              e ? 1.9 : 2.4,
              1,
              e ? '#f5dfa9' : ['#8cc957', '#9fd463'][(i + j) & 1],
              e ? 1 : 0,
              (Math.abs(i) + Math.abs(j)) * 0.07,
            );
          }
    const y = b.y,
      L = b.n;
    if (L === 0) tree(I, b.x, b.z, y, 1.3, b.land ? 'tall' : 'blossom', 0.5, R);
    else if (L < 3)
      house(I, b.x, b.z, y, {
        w: 1.9 + (L - 1) * 0.5,
        d: 2.2 + (L - 1) * 0.4,
        h: 1.2 + (L - 1) * 1.3,
        roof: ['#ff6b5e', '#3f63d8', '#ffcf56', '#8a5bc7'][(R() * 4) | 0],
        wall: '#fff3ee',
        t: 0,
        turn: R() < 0.5,
        beam: L > 1,
        r: R,
        mark: false,
      });
    else if (L === 3) {
      tower(I, b.x, b.z, y, 1.1, 4.6, { t: 0, flagged: '#ff5a5f' });
      stamp(b.x - 1.1, b.z - 1.1, b.x + 1.1, b.z + 1.1, y + 1);
    } else {
      tower(I, b.x, b.z, y, 1.5, 6.4, { t: 0, flagged: '#ffd257', roof: '#ff6b5e' });
      for (const [a, c] of [
        [-1.7, 0.6],
        [1.6, -0.8],
        [0.7, 1.7],
      ])
        tower(I, b.x + a, b.z + c, y, 0.7, 3 + a * 0.5, { t: 0.15 });
    }
  }
  life.scene.add(I.done());
  if (life.w.save) life.w.save(life.mine.map((b) => [b.x, b.z, b.n, b.land ? 1 : 0, b.y]));
}

export function build(life, p, quiet) {
  const near = life.mine.filter((b) => Math.hypot(b.x - p.x, b.z - p.z) < 1.9)[0],
    t = life.t;
  if (near) {
    near.n = near.n >= 4 ? 1 : near.n + 1;
    near.t = t;
    life.say('build', near.x, near.z, { i: near.n });
    life.dust(near.x, near.y + 0.4, near.z, 10);
    life.cheer(near.x, near.z, 9);
    rebuild(life);
    return near;
  }
  const x = Math.round(p.x) + 0.5,
    z = Math.round(p.z) + 0.5,
    g = groundAt(x, z);
  if (life.mine.length > 70) life.mine.shift();
  if (g < 0.1) {
    const b = { x: Math.round(p.x), z: Math.round(p.z), y: 1, n: 0, land: true, t };
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        if (Math.abs(i) + Math.abs(j) < 4)
          stamp(
            b.x + i - 0.5,
            b.z + j - 0.5,
            b.x + i + 0.5,
            b.z + j + 0.5,
            Math.abs(i) + Math.abs(j) > 2 ? 0.5 : 1,
            true,
          );
    life.mine.push(b);
    life.say('build', x, z, { i: 0 });
    measured();
    for (let i = 0; i < 16; i++)
      life.puff(x, 0.3, z, {
        v: V((life.r() - 0.5) * 5, 3 + life.r() * 3, (life.r() - 0.5) * 5),
        s: 0.45,
        c: C.white,
        life: 0.9,
        g: -9,
        kind: 21,
      });
    rebuild(life);
    return b;
  }
  if (heightAt(x, z) > g + 0.6) {
    life.cheer(x, z, 12);
    life.dust(p.x, p.y, p.z, 5, C.pink);
    return null;
  }
  const b = { x, z, y: g, n: 1, t };
  life.mine.push(b);
  life.say('build', x, z, { i: 1 });
  stamp(x - 1, z - 1, x + 1, z + 1, g + 1.2);
  lamp(x + 1.6, z + 1.6, 4, 0.8);
  touched();
  life.dust(x, g + 0.3, z, 9);
  life.cheer(x, z, 8);
  rebuild(life);
  return b;
}
