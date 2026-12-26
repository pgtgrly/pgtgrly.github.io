/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch on the night shift: he has a steward's cap, a tie and a trolley to push, and Fetch has the ticket. A china penguin travels with them while his game does.
import * as T from './kit/three.min.js';
import { at, ball, blob, box, can, join, mesh, painted } from './kit/geo.js';
import { egg, smin } from './kit/shape.js';
import { FETCH_POSES, ROBOT_POSES, fetch, robot, towards } from './kit/mascot.js';
import { dye } from './stock.js';

const GREEN = [0.02, 0.075, 0.06];
const GOLD = [0.8, 0.52, 0.2];

/* enamel that has been on a few journeys: a clear coat, a little dust in it, and edges rubbed bare */
const enamel = () =>
  painted({
    coat: 0.7,
    key: 'crew',
    head: 'float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define CQ(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)\nreturn mix(mix(mix(CQ(vec3(0)),CQ(vec3(1,0,0)),f.x),mix(CQ(vec3(0,1,0)),CQ(vec3(1,1,0)),f.x),f.y),mix(mix(CQ(vec3(0,0,1)),CQ(vec3(1,0,1)),f.x),mix(CQ(vec3(0,1,1)),CQ(vec3(1)),f.x),f.y),f.z);}',
    frag: 'float cw=cn(vO*7.)*.6+cn(vO*23.)*.4;diffuseColor.rgb*=.84+.28*cw;pr=clamp(pr*(.75+.6*cw),.05,1.);float ch=smoothstep(.84,.88,cn(vO*24.+4.))*step(vM.z,.01)*(1.-pm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.10,.085),ch*.55);',
  });

export function steward() {
  const p = robot({ mat: enamel(), mug: false, seed: 3 });
  const m = enamel();
  // a round cap with a gold band, a little to one side
  const cap = mesh(
    join([
      dye(at(can(0.36, 0.33, 0.2, 40), 0, 0.1, 0), GREEN, 0.75),
      dye(at(ball(1, 32, 12), 0, 0.2, 0, 0, 0, 0, [0.36, 0.035, 0.36]), GREEN, 0.75),
      dye(at(can(0.342, 0.337, 0.055, 40, true), 0, 0.045, 0), GOLD, 0.3, 1),
      dye(at(ball(0.035, 14, 10), 0, 0.235, 0), GOLD, 0.25, 1),
    ]),
    m,
  );
  cap.position.set(0.13, 0.872, -0.02);
  cap.rotation.set(0.05, 0, -0.1);
  p.joints.head.add(cap);
  // a white shirt front with a bow tie, over the belly
  const tie = mesh(
    join([
      ...[-1, 1].map((s) =>
        dye(
          at(new T.ConeGeometry(0.075, 0.15, 4), s * 0.075, 0, 0, 0, Math.PI / 4, (s * Math.PI) / 2),
          GREEN,
          0.7,
        ),
      ),
      dye(at(ball(0.035, 14, 10), 0, 0, 0.02), GREEN, 0.7),
      ...[-0.17, -0.29].map((y) => dye(at(ball(0.024, 12, 8), 0, y, 0.035), GOLD, 0.25, 1)),
    ]),
    m,
  );
  tie.position.set(0, 0.555, 0.285);
  p.joints.body.add(tie);
  // hands on the bar of the trolley, leaning into it. The bar is to his left and in front of him
  p.poses = {
    ...ROBOT_POSES,
    push: (t) => ({
      ...ROBOT_POSES.stand(t),
      body: [0.1, 0, 0],
      armL: [-1.3, 0, 0.12],
      armR: [-1.3, 0, -0.12],
      foreL: [-0.4],
      foreR: [-0.4],
      head: [-0.06, 0, Math.sin(t * 0.8) * 0.03],
    }),
    roll: (t) => ({
      ...ROBOT_POSES.walk(t * 0.8),
      body: [0.16, 0, Math.sin(t * 5.6) * 0.04],
      armL: [-1.34, 0, 0.12],
      armR: [-1.34, 0, -0.12],
      foreL: [-0.38],
      foreR: [-0.38],
    }),
    lift: (t) => ({
      ...ROBOT_POSES.stand(t),
      armL: [-1.3, 0, 0.1],
      foreL: [-0.4],
      armR: [-2.05, 0, -0.35],
      foreR: [-0.25],
      head: [-0.1, 0, 0.05],
    }),
    duck: (t) => ({
      ...ROBOT_POSES.stand(t),
      body: [0.3, 0, 0],
      armL: [-2.5, 0, 0.5],
      armR: [-2.5, 0, -0.5],
      foreL: [-1.0],
      foreR: [-1.0],
      lift: -0.12,
      eyes: 'shut',
    }),
  };
  return p.pose('push', { snap: true });
}

export function porter() {
  const p = fetch({ mat: enamel(), seed: 2 });
  // the ticket: stiff card with one hole punched in it already, held by a corner
  const card = new T.Shape();
  card.moveTo(-0.24, -0.13);
  for (const q of [
    [0.24, -0.13],
    [0.24, 0.13],
    [-0.24, 0.13],
  ])
    card.lineTo(...q);
  card.holes.push(new T.Path().absarc(0.17, 0.065, 0.028, 0, Math.PI * 2));
  ticket(p, card);
  p.poses = {
    ...FETCH_POSES,
    proud: (t) => ({
      ...FETCH_POSES.sit(t),
      head: [0.34, 0, Math.sin(t * 1.2) * 0.06],
      tail: [0, 0, Math.sin(t * 9) * 0.6],
      eyes: 'happy',
    }),
  };
  return p.pose('sit', { snap: true });
}
function ticket(p, card) {
  const g = new T.ExtrudeGeometry(card, { depth: 0.012, bevelEnabled: false, curveSegments: 18 });
  const lines = [0.05, 0.0, -0.05].map((y, i) =>
    dye(at(box(0.24 - i * 0.05, 0.016, 0.002), -0.08 - i * 0.02, y, 0.0135), [0.16, 0.05, 0.03], 0.9),
  );
  const band = dye(at(box(0.05, 0.26, 0.002), 0.09, 0, 0.0133), [0.62, 0.09, 0.05], 0.9);
  const t = mesh(join([dye(g, [0.78, 0.68, 0.46], 0.85), band, ...lines]), painted({ key: 'ticket' }));
  t.position.set(0.2, -0.055, 0.5);
  t.rotation.set(-0.12, 0.06, -0.12);
  p.joints.head.add(t);
  p.ticket = t;
}

/* a salt cellar in the shape of a penguin, glazed */
export function penguin() {
  const body = (x, y, z) =>
    smin(egg(x, y, z, 0, 0.42, 0, 0.3, 0.42, 0.28), egg(x, y, z, 0, 0.86, 0.02, 0.21, 0.21, 0.21), 0.12);
  const m = painted({ coat: 1, key: 'china' });
  const black = [0.016, 0.018, 0.022];
  const g = blob(body, [-0.36, -0.04, -0.34], [0.36, 1.12, 0.34], 0.035);
  dye(g, black, 0.16);
  const [p, c] = [g.attributes.position, g.attributes.color];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const belly = z > 0.06 && Math.hypot(x / 0.21, (y - 0.38) / 0.34) < 1;
    const face = z > 0.08 && y > 0.74 && Math.hypot(Math.abs(x) - 0.075, (y - 0.88) * 0.9) < 0.095;
    if (belly || face) c.setXYZ(i, 0.82, 0.8, 0.74);
  }
  const orange = [0.85, 0.28, 0.03];
  return mesh(
    join([
      g,
      dye(at(new T.ConeGeometry(0.055, 0.15, 14), 0, 0.84, 0.25, Math.PI / 2), orange, 0.2),
      ...[-1, 1].flatMap((s) => [
        dye(at(ball(1, 14, 10), s * 0.13, 0.02, 0.1, 0, 0, 0, [0.12, 0.045, 0.17]), orange, 0.2),
        dye(at(ball(0.026, 12, 8), s * 0.075, 0.9, 0.195), black, 0.05),
        dye(at(ball(1, 16, 10), s * 0.29, 0.46, 0, 0, 0, s * 0.35, [0.055, 0.26, 0.13]), black, 0.16),
      ]),
      ...[-1, 0, 1].map((k) =>
        dye(at(can(0.012, 0.012, 0.01, 8), k * 0.05, 1.07 - Math.abs(k) * 0.008, 0.02), [0.2, 0.2, 0.2], 0.4),
      ),
    ]),
    m,
  );
}
export { towards };
