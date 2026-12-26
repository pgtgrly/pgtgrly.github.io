/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One enamel board for each talk: the place in big letters, the event under it, a lamp of its own.
import * as T from './kit/three.min.js';
import { at, ball, box, can, drawn, join, pipe, V } from './kit/geo.js';
import { rng } from './kit/shape.js';
import { font } from './faces.js';
import { rounded } from './stock.js';
import { Weather } from './weather.js';

/* ---- the name boards ---- */
export function boards(halt) {
  const { brass } = halt.stuff;
  halt.signs = halt.talks.map((talk, i) => {
    const group = new T.Group();
    const hang = new T.Group();
    const face = drawn(1024, 416, (x, w, h) => letter(halt, x, w, h, talk, i));
    const enamel = new T.MeshPhysicalMaterial({
      map: face,
      roughness: 0.5,
      clearcoat: 0.22,
      clearcoatRoughness: 0.3,
    });
    const [W, H] = [2.46, 1.0];
    const plate = halt.add(box(W, H, 0.03, 0.012), enamel, 0, 0, 0, hang);
    wrap(halt, plate.geometry, W, H);
    const rim = rounded(W + 0.07, H + 0.07, 0.03);
    rim.holes.push(rounded(W - 0.02, H - 0.02, 0.015));
    halt.add(
      at(
        new T.ExtrudeGeometry(rim, {
          depth: 0.05,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
          bevelSegments: 2,
        }),
        0,
        0,
        -0.025,
      ),
      halt.iron,
      0,
      0,
      0,
      hang,
    );
    // its own lamp on a bent neck
    halt.add(
      join([
        pipe(
          [V(0, H / 2, -0.02), V(0, H / 2 + 0.3, 0.02), V(0, H / 2 + 0.36, 0.3), V(0, H / 2 + 0.24, 0.5)],
          0.014,
          8,
          20,
        ),
      ]),
      brass,
      0,
      0,
      0,
      hang,
    );
    const hood = halt.add(
      at(new T.ConeGeometry(0.15, 0.12, 24, 1, true), 0, H / 2 + 0.2, 0.53, -0.35),
      halt.iron.clone(),
      0,
      0,
      0,
      hang,
    );
    hood.material.side = T.DoubleSide;
    hood.castShadow = false;
    const bulb = halt.add(
      ball(0.045, 14, 10),
      new T.MeshBasicMaterial({ color: new T.Color(6, 4.1, 2.1) }),
      0,
      H / 2 + 0.15,
      0.54,
      hang,
    );
    bulb.castShadow = false;
    const rods = halt.add(
      join([-0.95, 0.95].map((x) => at(can(0.012, 0.012, 1, 8), x, 0.5, 0))),
      halt.iron,
      0,
      0,
      0,
      hang,
    );
    group.add(hang);
    const weather = new Weather(i, { small: halt.small, wide: [1.9, 1.0] });
    weather.group.position.z = -0.75;
    group.add(weather.group);
    const light = halt.light([1, 0.8, 0.55], 1.5, [0, 3, 0]);
    halt.scene.add(group);
    return { group, hang, rods, light, bulb, weather, bright: 1, want: 1, tilt: 0 };
  });
}

// the picture goes on the front, and the edges are plain
function wrap(halt, g, w, h) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / w + 0.5, p.getY(i) / h + 0.5], i * 2);
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

function letter(halt, x, w, h, { place, event }, i) {
  const r = rng(40 + i);
  x.fillStyle = '#0d4034';
  x.fillRect(0, 0, w, h);
  x.strokeStyle = '#efe6cd';
  x.lineWidth = 9;
  x.beginPath();
  x.roundRect(26, 26, w - 52, h - 52, 22);
  x.stroke();
  x.fillStyle = '#f3ebd6';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  const fit = (text, size, most) => {
    x.font = font(size, 400);
    const wide = x.measureText(text).width;
    if (wide > most) x.font = font((size * most) / wide, 400);
  };
  fit(place, 190, w - 150);
  x.fillText(place, w / 2, h * 0.565);
  fit(event, 74, w - 150);
  x.fillStyle = '#e8d9ae';
  x.fillText(event, w / 2, h * 0.8);
  // years of stones and ladders have chipped it at the edges
  for (let k = 0; k < 14; k++) {
    const side = r() < 0.5;
    const [cx, cy] = side ? [r() * w, r() < 0.5 ? 4 : h - 4] : [r() < 0.5 ? 4 : w - 4, r() * h];
    const s = 4 + 15 * r() * r();
    for (const [c, m] of [
      ['#c9bfa6', 1.35],
      ['#3a1c10', 1],
      ['#130b08', 0.6],
    ]) {
      x.fillStyle = c;
      x.beginPath();
      for (let a = 0; a < 9; a++)
        x.lineTo(
          cx + Math.cos(a * 0.7) * s * m * (0.8 + 0.4 * r()),
          cy + Math.sin(a * 0.7) * s * m * (0.8 + 0.4 * r()),
        );
      x.fill();
    }
  }
}
