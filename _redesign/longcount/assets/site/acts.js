/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, the fuse, and what the bang does to the court.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { smooth } from './kit/shape.js';
import { POOL, XM } from './court.js';
import { view } from './air.js';
import { speller, tiles } from './speller.js';
import { apps } from './apps.js';
import { seal } from './seal.js';
import { V, signal } from './page.js';
import { $, cx, wipe, soft } from './stage.js';
import { C, A, tall } from './built.js';
import { T2 } from './machine.js';
import { noise } from './hands.js';
import { tick } from './scene.js';

let pours = false;
const tap = $('[data-water]');
tap?.addEventListener(
  'click',
  () => {
    pours = !pours;
    tap.setAttribute('aria-pressed', pours);
    tap.textContent = pours ? 'Shut the water off' : 'Let the water in';
    if (pours) {
      A.pour.value = 0;
      A.drain.value = 0;
      state.held = null;
      state.rate = 5;
    }
    if (!state.live) {
      A.pour.value = pours ? 1 : 0;
      tick(0.001);
    }
  },
  { signal },
);
/* the bang: a tooth goes, the days run wild, and the blocks land, all of them */
export const fuse = $('[data-bang]');
let act = null,
  broken = false;
const rimMesh = () => C.days[2][0];
let whole = null;
function chipTooth(gone) {
  const g = rimMesh().geometry,
    p = g.attributes.position;
  whole ||= p.array.slice();
  if (gone) {
    const a0 = Math.atan2(0, 1) - C.ang.value.z,
      k = Math.round((a0 / T2) * 52 - 0.1),
      mid = ((k + 0.1) / 52) * T2;
    for (let i = 0; i < p.count; i++) {
      const x = whole[i * 3],
        y = whole[i * 3 + 1],
        r = Math.hypot(x, y);
      let d = Math.atan2(y, x) - mid;
      d -= Math.round(d / T2) * T2;
      if (Math.abs(d) < T2 / 104 && r > 1.77) {
        const q = (1.77 + 0.012 * Math.sin(d * 190)) / r;
        p.setX(i, x * q);
        p.setY(i, y * q);
      }
    }
  } else p.array.set(whole);
  p.needsUpdate = true;
  broken = gone;
  state.dirty = true;
}
const TURN = [0.05, -0.04, 0.03, -0.06, 0.04], // no two stand quite alike
  FIRST = tiles.filter((t) => !t.late).length;
const rowX = (i, k) => XM + 0.02 + (i - (k - 1) / 2) * A.side * 1.12;
// With no releases to show, give the pair a little stepped sun to
// turn. The light on the fuse belongs to the row of letter blocks.
const sun = {
  motion: 'orbit',
  mark:
    'M40 4H60V16H69V31H84V40H96V60H84V69H69V84H60V96H40V84H31V69H16V60H4V40H16V31H31V16H40Z' +
    'M50 29A21 21 0 1 0 50 71A21 21 0 1 0 50 29Z' +
    'M50 38A12 12 0 1 1 50 62A12 12 0 1 1 50 38Z' +
    'M11 11H23V23H11ZM77 11H89V23H77ZM11 77H23V89H11ZM77 77H89V89H77Z',
};
const showingSeal = () => !apps.app || apps.app !== speller;
signal.addEventListener(
  'abort',
  apps.onFrame(({ d }) => {
    if (!A) return;
    if (broken) chipTooth(false);
    state.wild = state.spark = state.shake = 0;
    lay(state.live ? d : 0);
    state.dirty = true;
    noise.stone();
    if (!state.live) tick(0.001);
  }),
);

export function lay(d = 0) {
  whole = null;
  broken = false;
  act = null;
  A.seal?.hide();
  row(FIRST);
  A.bomb.visible = !!apps.app && !showingSeal();
  A.star.value = 0;
  crewTo(true);
  A.chips.visible = false;
  if (showingSeal()) {
    row(0);
    const stone = apps.app ?? sun;
    A.seal ??= seal(C, tall, soft, stone);
    A.seal.show(stone, apps.at, d);
    crewTo(false);
    A.crew.position.set(XM + (tall ? 0.55 : 0.69), 0.235, 1.58);
  }
  if (fuse) fuse.textContent = showingSeal() ? 'Turn the stone' : 'Light the bomb';
}
// Botch and Fetch stand on the last letters until the bang, then land where the bomb stood
function crewTo(waiting) {
  const c = A.crew,
    k = (c.userData.k ??= c.scale.x);
  c.scale.setScalar(waiting ? k * 0.76 : k);
  if (waiting && !FIRST) c.position.set(XM + (tall ? 0.55 : 0.69), 0.235, 1.58);
  else if (waiting) c.position.set(rowX(FIRST - 1, FIRST), 0.235 + A.side, 1.48);
  else c.position.set(XM + 0.02, tall ? 0.645 : 0.65, 1.1);
  c.rotation.y = -0.2;
  c.visible = true;
}
function row(k) {
  A.blocks.forEach((b, i) => {
    b.visible = i < k;
    const y = 0.235 + A.side / 2;
    b.position.set(rowX(i, k), y, 1.5 + 0.012 * (i % 2));
    b.rotation.set(0, TURN[i % 5], 0);
  });
}
export function after() {
  row(A.blocks.length);
  A.bomb.visible = false;
  crewTo(false);
  A.chips.visible = false;
  if (!broken) chipTooth(true);
  if (fuse) fuse.textContent = 'Light it again';
  act = null;
  state.wild = 0;
  state.spark = 0;
  state.shake = 0;
}
fuse?.addEventListener(
  'click',
  () => {
    if (act || !A) return;
    if (showingSeal()) {
      A.seal?.turn(state.live);
      noise.stone();
      state.dirty = true;
      if (!state.live) tick(0.001);
      return;
    }
    if (!state.live) {
      const on = !A.bomb.visible;
      if (on) {
        chipTooth(false);
        lay();
      } else after();
      state.dirty = true;
      tick(0.001);
      return;
    }
    if (broken) {
      chipTooth(false);
      lay();
    }
    act = { t: 0, did: 0 };
    state.held = null;
    noise.fuse();
  },
  { signal },
);
const BOOM = 1.25,
  E3 = V(),
  M4 = new T.Matrix4(),
  Q4 = new T.Quaternion(),
  sway = V();
export function acts4(dt) {
  if (A.seal?.tick(dt)) state.dirty = true;
  if (state.grow > 0 || state.live) {
    state.grow += dt;
    if (state.grow > 1.6 && state.live) {
      state.grow = 0.001;
      cx.fillStyle = 'rgba(0,0,0,.035)';
      cx.fillRect(0, 0, 384, 208);
      wipe.needsUpdate = true;
    }
  }
  if (pours) {
    A.pour.value = Math.min(1.01, A.pour.value + dt * (0.7 + 2.4 * A.pour.value));
    if (A.pour.value > 0.6 && state.held == null && state.live) state.flow += dt * 1.6;
  } else {
    if (A.pour.value > 0) {
      A.drain.value += dt * (0.5 + 2.4 * A.drain.value);
      if (A.drain.value > 1) {
        A.pour.value = 0;
        A.drain.value = 0;
      }
    }
    if (state.flow) {
      state.flow *= Math.exp(-dt * 1.2);
      if (state.flow < 0.01) state.flow = 0;
    }
  }
  A.fall.visible = A.pour.value > 0.005;
  view.uPour.value = A.pour.value > 0.97 ? 1 - smooth(0.8, 1, A.drain.value) : 0;
  view.uFallX.value = XM;
  state.shake *= Math.exp(-dt * 3.2);
  if (!act) {
    A.star.value = state.live ? 0.1 + 0.1 * Math.sin(state.time * 2.2) : 0.1;
    state.spark = 0;
    return;
  }
  const t = (act.t += dt);
  state.dirty = true;
  if (t < BOOM) {
    A.star.value = 1.5 + 2.2 * t + 0.8 * Math.sin(state.time * 38);
    state.spark = 0.25 + 0.5 * t;
    return;
  }
  if (!act.did) {
    act.did = 1;
    noise.bang();
    state.shake = 0.055;
    A.bomb.visible = false;
    A.crew.visible = false;
    A.chips.visible = true;
    chipTooth(true);
  }
  const s = t - BOOM;
  state.spark = 7 * Math.exp(-s * 3.4);
  state.wild = s < 3.0 ? 2600 * Math.min(1, s * 1.6) * (1 - smooth(1.7, 3.0, s)) + 20 : 0;
  state.rate = 2.2;
  if (s > 3) state.flow = 0;
  A.fling.forEach((c, i) => {
    E3.copy(c.v).multiplyScalar(s);
    E3.y += -4.9 * s * s;
    let y = 1.0 + E3.y;
    const fl = i ? 0.02 : POOL - 0.05;
    if (y < fl) y = fl - (s > 2.4 ? (s - 2.4) * 0.4 : 0);
    sway.set(c.w.x, c.w.y, c.w.z);
    Q4.setFromAxisAngle(sway.clone().normalize(), sway.length() * Math.min(s, 1.2));
    M4.compose(E3.set(XM + E3.x, y, 1.0 + Math.min(E3.z, 3)), Q4, sway.set(c.r, c.r * 0.8, c.r));
    A.chips.setMatrixAt(i, M4);
  });
  A.chips.instanceMatrix.needsUpdate = true;
  if (s > 0.95 && act.did === 1) {
    act.did = 2;
    noise.splash();
  }
  A.blocks.forEach((b, i) => {
    if (s < 2.6) {
      if (i < FIRST) {
        const k = [1.05, 1.25, 0.95][i % 3],
          air = Math.max(0, 3.4 * k * s - 4.9 * s * s);
        b.position.y =
          0.235 +
          A.side / 2 +
          air +
          (s > 0.72 && s < 1.0 ? 0.05 * Math.sin(((s - 0.72) / 0.28) * Math.PI) : 0);
        b.rotation.x = -s * 5 * (air > 0 ? 1 : 0);
        b.rotation.z = (i - (FIRST - 1) / 2) * 0.3 * Math.min(1, s * 2);
        if (s > 1.5) {
          b.position.y -= 3 * (s - 1.5) ** 2;
          b.position.z = 1.5 + 0.9 * (s - 1.5);
          b.rotation.x = -(s - 1.5) * 2;
        }
      }
      return;
    }
    const q = t - 4.5 - (i * 1.12) / Math.max(1, A.blocks.length - 1),
      y0 = 0.235 + A.side / 2;
    b.visible = q > -0.42;
    b.position.set(
      rowX(i, A.blocks.length),
      q < 0 ? y0 + 4.9 * q * q * 2.4 + -q * 1.0 : y0 + 0.07 * Math.abs(Math.sin(q * 13)) * Math.exp(-q * 9),
      1.5 + 0.012 * (i % 2),
    );
    b.rotation.set(
      q < 0 ? q * 0.9 : 0,
      TURN[i % 5],
      q < 0 ? q * (i % 2 ? -0.8 : 0.8) : 0.05 * Math.sin(q * 22) * Math.exp(-q * 7),
    );
    if (q > 0 && act.did < i + 3) {
      act.did = i + 3;
      state.shake = 0.01;
      noise.thud(i);
    }
  });
  const f = t - 6.0;
  if (f > 0) {
    if (!A.crew.visible) {
      crewTo(false);
      noise.cheer();
    }
    const y = A.bowls ? (tall ? 0.645 : 0.65) : 0.65;
    A.crew.position.y =
      y +
      (f < 0.5
        ? 1.1 * (1 - f / 0.5) ** 2 * 1.4
        : 0.16 * Math.abs(Math.sin((f - 0.5) * 6.5)) * Math.exp(-(f - 0.5) * 1.6));
    A.crew.rotation.y = -0.2 + 0.5 * Math.sin(f * 7) * Math.exp(-f * 1.3);
  }
  if (t > 9) {
    const keep = A.crew.rotation.y;
    after();
    A.crew.rotation.y = keep;
  }
}
