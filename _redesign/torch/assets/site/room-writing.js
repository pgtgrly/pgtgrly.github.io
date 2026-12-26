/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth room: a wall painted in bands, the way this place writes. One row in it was never finished, and somebody is seeing to that.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { Wall } from './wall.js';
import { strip } from './bodies.js';
import { compass } from './compass.js';
import { opening, panel, solid } from './panel.js';
import { blocks, dado, reeds, squares } from './pattern.js';
import { frame } from './room-name.js';
import { ROW, bearers, fields, ground, river, sketches } from './rows.js';
import { floorAndSky } from './stock.js';

const LONG = 7;
const WIDE = 3.6;
const PLAN = {
  wide: {
    high: 3.1,
    door: [0.98, 1.6, 1.7],
    row: [2.02, 1.09, 0.62, 0.47],
    field: [1.9, 0.53, 0.46],
    river: [1.86, 1.93, 0.62],
  },
  tall: {
    high: 4.6,
    door: [1.02, 1.62, 1.72],
    row: [1.72, 2.02, 0.6, 0.37],
    field: [1.72, 1.24, 0.56],
    river: [0.1, 2.88, 0.66],
  },
};

/* the same five in full colour, on a strip of their own that is laid over the sketches one by one */
function painted(scale, h, gap) {
  const w = new Wall(gap * ROW.length, h * 1.25, scale);
  ROW.forEach(([, parts], i) => w.figure(parts, (i + 0.5) * gap, 0, h));
  const t = new T.CanvasTexture(w.dye.canvas);
  t.anisotropy = 4;
  t.premultiplyAlpha = false;
  return { t, w: w.w, h: w.h };
}

export function room(look, stock, { small, tall }) {
  const p = tall ? PLAN.tall : PLAN.wide;
  const [x0, y0, h, gap] = p.row;
  const group = new T.Group();
  const draw = (scale) => {
    const w = new Wall(LONG, p.high, scale);
    dado(w, 0.32);
    blocks(w, 0, LONG, p.high - 0.42, 0.085);
    reeds(w, 0, LONG, p.high - 0.32, 0.32);
    fields(w, p.field[0], LONG, p.field[1], p.field[2]);
    if (tall) bearers(w, p.field[0], LONG, 0.52, 0.6, 2);
    ground(w, x0 - 0.12, LONG, y0);
    squares(w, x0 - 0.06, y0, x0 + gap * 5 + 0.03, y0 + h * 1.12, h / 9, 0.32);
    sketches(w, x0, y0, h, gap);
    bearers(w, x0 + gap * 5 + 0.1, LONG, y0, h, 1);
    river(w, p.river[0], LONG, p.river[1], p.river[2]);
    if (tall) bearers(w, 0.1, LONG, 3.62, 0.5, 4);
    frame(w, ...p.door);
    return w;
  };
  const wall = sheet(
    look,
    draw,
    { seed: 37, kept: 0.9, soot: 0.6, care: [x0 - 0.1, y0 - 0.1, gap * 5 + 0.2, h + 0.2] },
    { first: 110, full: small ? 300 : 400, room: 3 },
  );
  const done = painted(small ? 420 : 560, h, gap);
  const wetness = { value: new Float32Array(ROW.length) }; // 0 only the sketch, 1 painted and still shining
  const dry = { value: new Float32Array(ROW.length) };
  group.add(
    panel(wall, {
      origin: [0, 0, 0],
      across: [1, 0, 0],
      up: [0, 1, 0],
      small,
      holes: [[p.door[0], -1, p.door[1], p.door[2]]],
      extra: {
        uniforms: {
          tDone: { value: done.t },
          uRow: { value: new T.Vector4(x0, y0, done.w, done.h) },
          uDone: wetness,
          uDry: dry,
        },
        head: `uniform sampler2D tDone;uniform vec4 uRow;uniform float uDone[${ROW.length}],uDry[${ROW.length}];`,
        paint: `vec2 rq=(p-uRow.xy)/uRow.zw;if(min(rq.x,rq.y)>0.&&max(rq.x,rq.y)<1.){int who=int(rq.x*${ROW.length}.);vec4 d=texture2D(tDone,rq);float on=0.,dr=0.;for(int i=0;i<${ROW.length};i++)if(i==who){on=uDone[i];dr=uDry[i];}on*=d.a;c=mix(c,d.rgb*d.rgb,on*.96);wet=on*(1.-dr*.85);}`,
      },
    }),
    opening(stock.edge, {
      at: [p.door[0], 0, 0],
      across: [1, 0, 0],
      w: p.door[1] - p.door[0],
      h: p.door[2],
      small,
    }),
    floorAndSky(stock, { x1: LONG, wide: WIDE, high: p.high, small }),
  );
  // linen, caught on the edge of the doorway. The rest of it went on
  const [, edge, top] = p.door;
  const hang = Array.from({ length: 46 }, (_, i) => {
    const t = i / 45;
    // on a phone the doorway is behind the words: there it hangs from the lamp beside it
    if (tall)
      return [
        1.955 + 0.03 * Math.sin(t * 7),
        2.09 - t * 0.95,
        0.66 + 0.04 * Math.sin(t * 9),
        1.35 - t * 1.6 + 0.3 * Math.sin(t * 11),
      ];
    if (t < 0.45)
      return [
        edge + 0.02 + 0.03 * Math.sin(t * 14),
        (top - 0.62) * (1 - t / 0.45) ** 0.9 + 0.012,
        0.03 + 0.05 * t + 0.05 * Math.sin(t * 9) ** 2,
        1.35 - t * 2.6 + 0.3 * Math.sin(t * 20),
      ];
    const s = (t - 0.45) / 0.55;
    return [
      edge + 0.06 + s * 1.15 - 0.14 * Math.sin(s * 7),
      0.012 + 0.014 * Math.abs(Math.sin(s * 17)),
      0.1 + s * 0.55 + 0.12 * Math.sin(s * 5 + 1),
      0.16 * Math.sin(s * 11),
    ];
  });
  const linen = solid(strip(hang, 0.085), { side: T.DoubleSide, shine: 0.02, grain: 5 });
  const whole = linen.geometry.index.count;
  linen.name = 'linen';
  group.add(linen);
  const hound = compass({ origin: tall ? [2.8, 1.52, 0.006] : [2.9, 0.03, 0.006], bare: tall });
  hound.face(false);
  group.add(hound.mesh);

  const eye = tall
    ? { p: [2.2, 1.72, 3.2], yaw: 0, tilt: 0, fov: 82 }
    : { p: [3.62, 1.42, 3.4], yaw: -0.04, tilt: 0.015, fov: 50 };
  const go = (dx, dy, dz, dyaw = 0) => ({
    ...eye,
    p: [eye.p[0] + dx, eye.p[1] + dy, eye.p[2] + dz],
    yaw: eye.yaw + dyaw,
  });
  const middle = (p.door[0] + p.door[1]) / 2;
  return {
    group,
    who: ['hat'],
    drift: [1, 0],
    lantern: { at: [tall ? 2.2 : 3.2, 0.45, 40], power: tall ? 150 : 190 },
    path: [
      [-0.5, go(0.9, 0, 1.0, 0.3)],
      [-0.22, go(0.1, 0, 0)],
      [0.22, go(-0.1, 0, -0.05)],
      [0.37, { ...eye, p: [middle + 0.5, 1.4, 1.7], yaw: -0.3 }],
      [0.5, { ...eye, p: [middle, 1.2, -0.3], yaw: 0 }],
    ],
    reach: { at: [0, 0, 0.55], min: [0.9, 0.4, 0.55], max: [tall ? 3.5 : 6.2, tall ? 3.9 : 2.5, 0.55] },
    rest: tall ? [2.62, 2.36, 0.55] : [3.32, 1.2, 0.55],
    party: tall ? [[1.3, 1.5, 1.24]] : [[1.28, 1.5, 1.16]],
    lamps: [[tall ? 1.86 : 3.95, tall ? 2.1 : 0.74, 0.62]],
    step({ story, calm }) {
      ROW.forEach(([name], i) => {
        const on = name === 'torch' ? story.deepest > 5 && !story.caught : story.painted(name);
        wetness.value[i] = on ? 1 : 0;
        dry.value[i] = Math.min(1, Math.max(0, (story.deepest - i - 2) / 3));
      });
      // every time the flame goes down there is less of it
      const left = calm ? 0.8 : Math.max(0.3, 1 - 0.17 * story.pulls);
      linen.geometry.setDrawRange(0, Math.floor((whole * left) / 6) * 6);
      hound.face(false);
    },
  };
}
