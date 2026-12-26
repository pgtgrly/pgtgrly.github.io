/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drops in the air: thrown out where something is cut or bursts, and falling back.
import { clamp } from '../../kit/shape.js';
import { plate } from './plate.js';

const WEIGHT = 160,
  AIR = 1.6;

export const fall = (dt) => {
  const slower = Math.exp(-dt * AIR);
  plate.dust = plate.dust.filter((d) => {
    d.life -= dt;
    if (d.life < 0 || d.z < 0) return false;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.z += d.vz * dt;
    d.vx *= slower;
    d.vy *= slower;
    d.vz = d.vz * slower - WEIGHT * dt;
    d.a = Math.min(d.a + dt * 3, clamp(d.life * 0.8) * 0.85);
    return true;
  });
};
export const drops = () => plate.dust.flatMap((d) => [d.x, d.y, d.z, d.s, ...d.c, d.a]);
