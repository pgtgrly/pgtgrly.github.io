/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light gathers beneath each new subject. A lifted rim casts a dark
// contact shadow while the sunburst in the pool turns more slowly.
import { TAU, sin, cos, oval, bloom, paper } from './paintbox.js';
import { plate, lay, gemstone } from './artisan.js';
import { gold, sand, pale, shell, madder, night, grout } from './stones.js';

function rays(c) {
  c.translate(202, 202);
  for (let i = 0; i < 48; i++) {
    c.rotate(TAU / 48);
    c.fillStyle = i % 2 ? '#fff191a8' : '#fff4d245';
    c.beginPath();
    c.moveTo(0, -28);
    c.lineTo(-9, -167);
    c.lineTo(-1, -(i % 2 ? 186 : 201));
    c.lineTo(7, -169);
    c.closePath();
    c.fill();
  }
}
function wreath(p, c) {
  oval(c, 0, 0, 348, 348, grout);
  p.arc(324, 344, (i) => (i % 6 === 3 ? madder : gold), 102);
  p.arc(308, 324, sand, 140);
  oval(c, 0, 0, 311, 311, bloom(c, -12, -88, 397, shell, pale, sand), 0, night, 7);
  for (let i = 0; i < 34; i++) {
    const a = (TAU * (i + 0.5)) / 34;
    gemstone(c, 333 * cos(a), 333 * sin(a), 8, pale, madder);
  }
}

export function mount(rate) {
  const shade = paper(180, 180, (c) =>
    oval(c, 90, 90, 90, 90, bloom(c, 90, 90, 90, '#001727ee', '#001727d8', '#0017279b', '#00172700')),
  );
  return {
    shade,
    rays: paper(404, 404, rays),
    rim: plate(-358, -358, 716, 716, rate, wreath),
  };
}
export function under(c, m, i, t) {
  c.drawImage(m.shade, -684, -505, 1368, 1117);
  if (i === 0) return;
  if (i !== 4) {
    c.save();
    c.rotate(0.081 * t);
    c.drawImage(m.rays, -481, -481, 962, 962);
    c.restore();
    if (i === 2) return;
    lay(c, m.rim, 0, 0, 0.036 * sin(t * 0.64), i === 1 ? 1.02 : 1.07);
  }
  if (i === 4) c.drawImage(m.shade, -541, 208, 1082, 269);
}
