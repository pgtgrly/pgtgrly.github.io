/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second room: a wall of signs, close on two thousand of them. Hold the torch by one and every other one like it answers in gold. That is what a search does.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { PAINT, Wall } from './wall.js';
import { fingers } from './bodies.js';
import { compass } from './compass.js';
import { opening, panel, solid } from './panel.js';
import { blocks, columns, dado, dice, reeds } from './pattern.js';
import { frame } from './room-name.js';
import { barefoot, floorAndSky, mark } from './stock.js';

const LONG = 6.2;
const HIGH = 3.1;
const WIDE = 3.4;
const DOOR = [0.3, 0.96, 1.72];
const NEAR = 0.4; // seconds the torch must stay by a sign
const FAST = 3.4; // how fast the answer runs along the wall, metres a second

const ground = [0, 0.5, LONG, 2.62];
let spots; // where every sign stands: [word, x, y, wide, high]
function signs(scale) {
  const w = new Wall(LONG, HIGH, scale);
  dado(w);
  blocks(w, 0, LONG, 2.68, 0.085);
  reeds(w, 0, LONG, 2.79, 0.31);
  w.spots = spots = [];
  columns(w, 0.1, LONG - 0.05, ground[1], ground[3], 0.118);
  return w;
}
function doorWall(scale) {
  const w = new Wall(WIDE, HIGH, scale);
  dado(w);
  blocks(w, 0, WIDE, 2.68, 0.085);
  reeds(w, 0, WIDE, 2.79, 0.31);
  // the wall runs the other way: its left end is the far one
  frame(w, WIDE - DOOR[1], WIDE - DOOR[0], DOOR[2]);
  return w;
}
/* a small map of which word is where */
function atlas() {
  const k = 150;
  const c = document.createElement('canvas');
  c.width = Math.round(LONG * k);
  c.height = Math.round(HIGH * k);
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  for (const [word, a, b, w, h] of spots) {
    x.fillStyle = `rgb(${word * 12},0,0)`;
    x.fillRect(
      Math.round(a * k) - 1,
      Math.round((HIGH - b - h) * k) - 1,
      Math.round(w * k) + 2,
      Math.round(h * k) + 2,
    );
  }
  const t = new T.CanvasTexture(c);
  t.generateMipmaps = false;
  t.minFilter = t.magFilter = T.NearestFilter;
  return t;
}

export function room(look, stock, { small, tall, page }) {
  const group = new T.Group();
  const wall = sheet(
    look,
    signs,
    { seed: 8, kept: 0.7, soot: 0.5 },
    { first: 130, full: small ? 300 : 420, room: 1 },
  );
  const door = sheet(look, doorWall, { seed: 17, kept: 0.6 }, { first: 70, full: 160, room: 1 });
  // two answers at once: the one that fades and the one that comes
  const pick = { value: [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)] }; // word, how bright, how far it has come
  const from = { value: [new T.Vector2(), new T.Vector2()] };
  group.add(
    panel(wall, {
      origin: [0, 0, 0],
      across: [1, 0, 0],
      up: [0, 1, 0],
      small,
      extra: {
        uniforms: { tId: { value: atlas() }, uPick: pick, uFrom: from },
        head: 'uniform sampler2D tId;uniform vec4 uPick[2];uniform vec2 uFrom[2];',
        end: `float id=floor(texture2D(tId,p/uM).r*255./12.+.5),body=smoothstep(-.0012,-.0042,s.x);for(int i=0;i<2;i++){float d=length(p-uFrom[i]),on=step(abs(id-uPick[i].x),.4)*step(.5,uPick[i].x)*uPick[i].y*smoothstep(0.,-.35,d-uPick[i].z);if(on>0.){float f=1.-pow(max(E.z,0.),3.);o+=on*body*vec3(1.,.55,.13)*(.16+1.25*gn.y*gn.y+.35*f)*(.5+.5/(1.+d*d*.5))*(.86+.14*sin(uTime*2.3+dot(floor(p/.12),vec2(2.1,3.7))));o+=on*vec3(1.,.42,.1)*(1.-body)*.03;}}`,
      },
    }),
    panel(door, {
      origin: [0, 0, WIDE],
      across: [0, 0, -1],
      up: [0, 1, 0],
      small,
      holes: [[WIDE - DOOR[1], -1, WIDE - DOOR[0], DOOR[2]]],
    }),
    opening(stock.edge, { at: [0, 0, DOOR[1]], across: [0, 0, -1], w: DOOR[1] - DOOR[0], h: DOOR[2], small }),
    floorAndSky(stock, { x1: LONG, wide: WIDE, high: HIGH, small }),
  );
  // round the far edge of the doorway you came through: four fingers, for as long as the flame is down
  const hand = solid(fingers(), { shine: 0.02, grain: 6 });
  hand.rotation.set(0, Math.PI / 2, 0);
  hand.scale.setScalar(1.18);
  group.add(hand);
  const black = mark(
    (c) => {
      const r = dice(5);
      c.fillStyle = PAINT.black;
      for (let i = 0; i < 4; i++) {
        const y = 0.2 - i * 0.043;
        const long = [0.085, 0.1, 0.096, 0.072][i];
        for (let s = 0; s < 26; s++) {
          c.globalAlpha = 0.16 + 0.3 * r();
          c.beginPath();
          c.ellipse(
            0.02 + r() * long,
            y - r() * 0.012 - (s / 26) * 0.05 * r(),
            0.012 + r() * 0.012,
            0.006 + r() * 0.004,
            r() * 0.4,
            0,
            7,
          );
          c.fill();
        }
      }
    },
    {
      origin: [0.006, 1.06, DOOR[0]],
      across: [0, 0, -1],
      up: [0, 1, 0],
      w: 0.16,
      h: 0.26,
      scale: 700,
      wet: 0.5,
    },
  );
  black.seen = 0;
  const hound = compass({ origin: tall ? [0.4, 0.46, 0.006] : [0.95, 0.06, 0.006], bare: tall });
  hound.face(false); // the doorway is to his left
  const steps = barefoot(
    [
      [-0.4, 0.6],
      [0.5, 0.75],
      [0.9, 1.5],
      [1.7, 2.3],
    ],
    {},
  );
  hand.name = 'fingers';
  black.name = 'marks';
  steps.name = 'prints';
  group.add(black, hound.mesh, steps);

  const eye = (yaw, dx = 0) =>
    tall
      ? { p: [2.35 + dx, 1.5, 2.45], yaw, tilt: -0.02, fov: 74 }
      : { p: [3.5 + dx, 1.55, 2.9], yaw, tilt: -0.01, fov: 52 };
  const y0 = tall ? -0.78 : -0.655;
  const out = {
    group,
    who: ['staff', 'scarf', 'hat'],
    lantern: { at: [44, 0.5, 1.5], power: 300 },
    path: [
      [-0.5, eye(y0 + 0.5, -0.9)],
      [-0.22, eye(y0 + 0.05)],
      [0.22, eye(y0 - 0.05)],
      [0.36, eye(y0 + 0.5, 0.5)],
      [0.5, eye(y0 + 1.9, 1.6)],
    ],
    reach: { at: [0, 0, 0.5], min: [0.3, 0.45, 0.5], max: [tall ? 2.3 : 4.2, 2.4, 0.5] },
    rest: tall ? [1.12, 1.42, 0.5] : [1.72, 1.32, 0.5],
    party: tall
      ? [
          [1.1, 1.72, 0.76],
          [1.1, 1.36, 0.74],
          [1.1, 1.05, 0.76],
        ]
      : [
          [1.1, 2.2, 0.92],
          [1.1, 1.66, 0.88],
          [1.1, 1.2, 0.86],
        ],
    lamps: [tall ? [0.72, 1.0, 0.7] : [2.5, 0.82, 0.6]],
  };
  /* which word is the torch at? */
  const middle = [];
  for (const [word, x, y, w, h] of spots) middle.push([word, x + w / 2, y + h / 2]);
  const nearest = (x, y) => {
    let best = 0;
    let d = 0.03;
    for (const [word, a, b] of middle) {
      const e = (a - x) ** 2 + (b - y) ** 2;
      if (e < d) [best, d] = [word, e];
    }
    return best;
  };
  let lit = null;
  let word = 0;
  let held = 0;
  let at = 0;
  const show = (n, x, y) => {
    at = 1 - at;
    pick.value[at].set(n, 0, 0, 0);
    from.value[at].set(x, y);
    page.sound('answer', { i: n });
  };
  out.type = (letter) => {
    word = 1 + (letter.toLowerCase().charCodeAt(0) % 14);
    held = -4; // give it time before the torch has its say again
    show(word, lit?.x ?? 1.5, lit?.y ?? 1.5);
  };
  out.step = ({ dt, torch, story, calm, v }) => {
    lit = torch.at;
    held += dt;
    if (held > NEAR) {
      const n = nearest(torch.at.x, torch.at.y + 0.12);
      if (n && n !== word) {
        word = n;
        show(n, torch.at.x, torch.at.y + 0.12);
      }
      held = 0;
    }
    pick.value.forEach((p, k) => {
      p.y += ((k === at ? 1 : 0) - p.y) * (1 - Math.exp(-dt * (k === at ? 4 : 2.2)));
      p.z = calm ? 99 : p.z + dt * FAST;
    });
    // the hand
    const there = calm
      ? story.deepest === 1
        ? 1
        : 0
      : story.deepest === 1 && story.turn > 0 && Math.abs(v) < 0.4
        ? Math.min(1, story.draught * 1.6)
        : 0;
    hand.visible = there > 0.02;
    hand.position.set(-0.012 - 0.05 * (1 - there), 1.2, DOOR[0] + 0.1 * (1 - there) + 0.004);
    black.seen = story.deepest > 1 ? 1 : 0;
    steps.visible = story.deepest > 1;
  };
  return out;
}
