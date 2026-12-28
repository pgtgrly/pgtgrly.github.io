/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talk: a speaker, a screen, and four heads who nod and clap.
import { rooms } from '../clock/rooms.js';
import { prop, pt } from './props.js';
import { printed } from '../kit/press.js';
import { join, at, box, can, ball, mesh } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import * as T from '../kit/three.min.js';
import { doll } from '../parts/dolls.js';
import { W0 } from '../clock/stuffs.js';

function speaker() {
  const R = rooms[2];
  prop(
    R,
    join([
      pt(at(box(1.9, 0.16, 0.8, 0.03), 0, 0.08, -0.95), '#6b3f1f'),
      pt(at(box(0.5, 0.62, 0.3, 0.03), 0.42, 0.47, -0.72), '#8a5427', 0.4),
      pt(at(box(0.6, 0.06, 0.4, 0.02), 0.42, 0.81, -0.7, 0.25), '#5d3617'),
      pt(at(can(0.012, 0.012, 0.3, 8), 0.3, 0.95, -0.66, 0.2, 0, 0.3), '#222', 0.3, 0.8),
      pt(at(ball(0.035, 10, 8), 0.25, 1.09, -0.63), '#222', 0.4, 0.3),
    ]),
  );
  const board = printed(256, 160, (x) => {
    x.fillStyle = '#f7f2e6';
    x.fillRect(0, 0, 256, 160);
    x.strokeStyle = '#14233a';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(104, 70, 34, 0, TAU);
    x.stroke();
    x.beginPath();
    x.moveTo(130, 94);
    x.lineTo(166, 128);
    x.lineWidth = 12;
    x.stroke();
  });
  const scr = mesh(
    new T.PlaneGeometry(0.92, 0.58),
    new T.MeshStandardMaterial({
      map: board,
      roughness: 0.7,
      emissive: '#fff',
      emissiveMap: board,
      emissiveIntensity: 0.35,
    }),
  );
  scr.position.set(-0.55, 1.42, -1.48);
  R.g.add(scr);
  const d = doll(W0, { coat: '#14233a', trim: '#d8a548', armLen: 0.44 });
  d.g.position.set(0.42, 0.2, -1.05);
  R.g.add(d.g);
  const heads = [-0.75, -0.25, 0.25, 0.75].map((x, i) => {
    const h = doll(W0, {
      bust: true,
      base: false,
      coat: ['#2d6f6a', '#c8472a', '#e0a43a', '#4c5f9a'][i],
      arms: 0,
      hair: ['#17120f', '#3a2416', '#17120f', '#6b6b6b'][i],
    });
    h.g.position.set(x, -0.62, -0.22);
    h.g.rotation.y = Math.PI;
    R.g.add(h.g);
    return h;
  });
  R.act = (t) => {
    d.R.rotation.x = -1.3 - 0.7 * Math.max(0, Math.sin(t * 1.3));
    d.R.rotation.z = 0.3 * Math.sin(t * 1.3);
    d.L.rotation.x = -0.9 - 0.5 * Math.max(0, Math.sin(t * 0.9 + 2));
    d.head.rotation.y = Math.sin(t * 0.7) * 0.5;
    d.head.rotation.x = Math.sin(t * 5.2) * 0.03;
    const clap = t % 9 > 6.8;
    heads.forEach((h, i) => {
      h.head.rotation.x = clap
        ? Math.sin(t * 14 + i) * 0.12
        : Math.max(0, Math.sin(t * 1.9 + i * 1.7)) * 0.22;
      h.g.position.y = -0.62 + (clap ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.07 : 0);
      h.head.rotation.y = Math.sin(t * 0.5 + i * 2) * 0.25;
    });
  };
}
speaker();
