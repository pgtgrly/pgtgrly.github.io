// The small things that move: the letters on the shelf, the cup, the clock, the chair at the end.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { mix, smooth, TAU } from './kit/shape.js';
import { HW, ZB } from './light.js';
import { U } from './skin.js';
import { tall, B, mis, real } from './stage.js';
import { NOW } from './moods.js';
import { eye } from './gaze.js';
import { bang } from './bang.js';

const M0 = new T.Matrix4();
/* the word on the shelf: CAT and a lamp, or CATER and a penguin */

export const show = (n, on) => {
    for (const m of real[n] || []) m.visible = on;
  },
  place = (n, x, y, z, ry = 0, s = 1, rz = 0) => {
    for (const m of real[n] || []) {
      m.position.set(x, y, z);
      m.rotation.set(0, ry, rz);
      m.scale.setScalar(s);
      m.updateMatrixWorld();
    }
  };
export function setWord() {
  const P = B.plan;
  for (let i = 0; i < 5; i++) {
    const [x, y, z, r] = P.tileAt(i);
    place('tile' + i, x, y, z, r);
    show('tile' + i, i < 3 || state.wk > 0.02);
    if (i > 2) place('tile' + i, x, y - P.tile * 0.5 * (1 - state.wk), z, r, Math.max(0.01, state.wk));
  }
  show('lamp', state.wk < 0.98);
  show('fizz', state.wk > 0.02);
  place('fizz', P.lampAt[0], P.shelf, P.lampAt[2] + 0.02, -0.12, Math.max(0.01, state.wk));
  mis.lamp
    .copy(M0.makeTranslation(P.lampAt[0], P.shelf, P.lampAt[2]))
    .multiply(M0.makeScale(1 - state.wk * 0.99, 1 - state.wk * 0.99, 1 - state.wk * 0.99))
    .multiply(M0.makeTranslation(-P.lampAt[0], -P.shelf, -P.lampAt[2]));
  U.uLit.value = 1 - state.wk;
  U.uLamp.value.set(...P.lampAt, 1);
  const b = !bang || bang.t < 1.1 || bang.t > 6.6;
  show('bomb', b);
  show('star', b);
  place('star', ...P.spark);
  for (const n of ['hour', 'min', 'sec']) place(n, ...P.clock);
  state.dirty = true;
}

/* the small things that move */
const M1 = new T.Matrix4(),
  about = (m, x, y, z, s, dy = 0, r = 0, dx = 0, dz = 0) => {
    m.makeTranslation(-x, -y, -z);
    M1.makeScale(s, s, s);
    m.premultiply(M1);
    if (r) {
      M1.makeRotationZ(r);
      m.premultiply(M1);
    }
    M1.makeTranslation(x + dx, y + dy, z + dz);
    m.premultiply(M1);
  };
let cupBig = 0,
  clockAt = 34680;
export function things(dt) {
  const P = B.plan,
    [tx, tz] = P.table,
    [cx, cz] = P.chair;
  cupBig +=
    ((eye.name === 'cup' && (eye.on || state.time - eye.t < 2.6) && !state.calm ? 1 : 0) - cupBig) *
    (1 - Math.exp(-dt * 1.1));
  const big = 1 + 1.6 * cupBig + 2.4 * NOW.big;
  about(mis.cup, tx + 0.24, 0.43, tz + 0.1, big);
  const up = NOW.up;
  if (up > 0) {
    {
      const to = tall ? [0.8, P.shelf, ZB + 0.13] : [HW, 0.8, -0.62];
      mis.chair.makeTranslation(-cx, 0, -cz);
      if (tall) {
        const s = mix(1, 0.15, up);
        mis.chair.premultiply(M1.makeScale(s, s, s));
      } else mis.chair.premultiply(M1.makeRotationZ((Math.PI / 2) * up));
      mis.chair.premultiply(M1.makeTranslation(mix(cx, to[0], up), mix(0, to[1], up), mix(cz, to[2], up)));
    }
  } else about(mis.chair, cx, 0, cz, 1 - 0.25 * NOW.big, 0.0);
  clockAt += dt * (NOW.end > 0.5 ? -1 : 1 + 90 * NOW.s * NOW.s);
  const h = clockAt / 3600;
  for (const [n, a] of [
    ['hour', h / 12],
    ['min', h],
    ['sec', Math.floor(clockAt) / 60],
  ])
    for (const m of real[n]) {
      m.rotation.z = -a * TAU;
      m.updateMatrixWorld();
    }
  const f = bang ? smooth(0, 1.1, bang.t) : 0;
  if (real.star) {
    const s = B.plan.spark,
      k = 1 + 0.25 * Math.sin(state.time * 3.1) + 1.2 * f;
    place('star', s[0] - f * 0.1, s[1] - f * 0.07, s[2], 0, k, state.time * 0.5);
  }
  if (state.wk !== state.word) {
    state.wk =
      Math.abs(state.word - state.wk) < 0.01
        ? state.word
        : state.wk + Math.sign(state.word - state.wk) * Math.min(Math.abs(state.word - state.wk), dt * 1.5);
    setWord();
  }
  if (state.word)
    place(
      'fizz',
      P.lampAt[0],
      P.shelf + 0.012 * Math.abs(Math.sin(state.time * 2.2)) * (state.live ? 1 : 0),
      P.lampAt[2] + 0.02,
      -0.12 + 0.35 * Math.sin(state.time * 0.7) * (state.live ? 1 : 0),
      Math.max(0.01, smooth(0, 1, state.wk)),
    );
}
