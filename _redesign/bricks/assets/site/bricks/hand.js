/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: takes a brick out, turns it, puts it somewhere, draws on the tiles, and turns the plate with everything on it.
import { clamp } from '../kit/shape.js';
import { TYPES, mulq, qy } from './pieces.js';
import { $, WRITER, arrived, canvas, now, settled, state, time } from './now.js';
import { N, P, Q, box, current, turnTo } from './set.js';
import { cam, onPlate, swing, unswing } from './room.js';
import { S1, aimCam, ray, sway } from './view.js';
import { hops, spun } from './flight.js';
import { orphans } from './support.js';
import { forget, homeOf, leave, move } from './loose.js';
import { topple } from './falling.js';
import { brush, dab, drawnAt, isDark, onBoard, tileAt } from './tiles.js';
import { begin, isTheirs, letterOf, theirs, typeKey } from './typing.js';
import { patted } from './dog.js';
import { stir } from './botch.js';
import { sound } from './sounds.js';

let down = null, // the press that is going on
  point = null, // where the mouse is, and whether it is over the scene
  hover = -1,
  looked = 0,
  speed = 0, // how fast the plate still turns
  goal = null; // or where it is turning to
let redraw = () => {};
export const whenMoved = (f) => (redraw = f);
export const hovering = () => hover;

/* what is under a point of the window: { id: a brick or -1, at: the place } */
export function pick(cx, cy, not = -1) {
  aimCam(S1);
  const d = ray(cx / now.W, cy / now.H),
    o = cam.position,
    q = [0, 0, 0, 1];
  let best = 1e9,
    id = -1;
  for (let i = 0; i < N; i++) {
    if (i === not) continue;
    const k = i * 4,
      x = P[k] - o.x,
      y = P[k + 1] - o.y,
      z = P[k + 2] - o.z,
      t = x * d.x + y * d.y + z * d.z,
      [w, dd, h] = TYPES[box.T[i]];
    if (t < 0 || x * x + y * y + z * z - t * t > (w * w + dd * dd + h * h) / 4) continue;
    turnTo(Q, i, q);
    const back = [-q[0], -q[1], -q[2], q[3]],
      a = spun(back, [-x, -y, -z]),
      b = spun(back, [d.x, d.y, d.z]);
    let near = -1e9,
      far = 1e9;
    [w / 2, h / 2, dd / 2].forEach((s, m) => {
      const p = (-s - a[m]) / b[m],
        r = (s - a[m]) / b[m];
      near = Math.max(near, Math.min(p, r));
      far = Math.min(far, Math.max(p, r));
    });
    if (near < far && near > 0 && near < best) {
      best = near;
      id = i;
    }
  }
  const g = -o.y / d.y;
  if (g > 0 && g < best) {
    best = g;
    id = -1;
  }
  return { id, at: o.clone().addScaledVector(d, best) };
}
// where a brick would come to lie at a place of the plate: on the studs, and on top of what is there
function spot(S, b, at, r) {
  const [w, d, h] = TYPES[box.T[b]],
    [a, e] = r % 2 ? [d, w] : [w, d],
    on = onPlate(at[0], at[2]),
    x = on ? Math.round(at[0] - a / 2) + a / 2 : at[0],
    z = on ? Math.round(at[2] - e / 2) + e / 2 : at[2];
  let y = on ? 0 : -0.34;
  for (let i = 0; i < N; i++) {
    if (i === b || box.mine[i]) continue;
    const p = S.spare[i] ? unswing(S.P.subarray(i * 3, i * 3 + 3)) : S.P.subarray(i * 3, i * 3 + 3);
    if (p[1] < y - 1) continue;
    const [w2, d2, h2] = TYPES[box.T[i]],
      [qx, qy1, qz, qw] = S.Q.subarray(i * 4, i * 4 + 4),
      up = Math.abs(1 - 2 * (qx * qx + qz * qz)) > 0.9,
      across = Math.abs(2 * (qx * qz + qy1 * qw)) > 0.7,
      A = up ? (across ? d2 : w2) : 1,
      E = up ? (across ? w2 : d2) : 1;
    if (Math.abs(p[0] - x) < (A + a) / 2 - 0.06 && Math.abs(p[2] - z) < (E + e) / 2 - 0.06)
      y = Math.max(y, p[1] + (up ? h2 : 1) / 2);
  }
  return [x, y + h / 2, z];
}

/* the brick in hand */
const quarter = (r) => qy((r * Math.PI) / 2),
  button = $('[data-turn]');
let anchor = null; // where the Turn button waits: it only follows a brick that has gone some way
function besides(x, y) {
  if (!button) return;
  button.hidden = false;
  if (!anchor || Math.hypot(x - anchor[0], y - anchor[1]) > 150) {
    anchor = [x, y];
    const right = x < now.W - 150;
    button.style.translate = `${clamp(right ? x + 46 : x - 46 - button.offsetWidth, 8, now.W - button.offsetWidth - 8)}px ${clamp(y - 70, 60, now.H - 60)}px`;
  }
}
export function grab(b) {
  const S = current(),
    q = turnTo(S.Q, b, [0, 0, 0, 1]),
    yaw = Math.round((2 * Math.atan2(q[1], q[3])) / (Math.PI / 2)),
    above = S.G[b] ? [] : orphans(S, b);
  now.held = {
    b,
    S,
    r: ((yaw % 4) + 4) % 4,
    p: [P[b * 4], P[b * 4 + 1], P[b * 4 + 2]],
    to: null,
    was: [[...S.P.subarray(b * 3, b * 3 + 3)], [...S.Q.subarray(b * 4, b * 4 + 4)], S.G[b]],
  };
  forget(b);
  hops.delete(b);
  move(S, b, now.held.was[0], now.held.was[1]);
  now.moved = true;
  sound.pull();
  canvas.classList.add('grab');
  anchor = null;
  topple(S, above);
}
const done = () => {
  now.held = null;
  now.moved = true;
  canvas.classList.remove('grab');
  if (button) button.hidden = true;
};
export function letGo() {
  const h = now.held;
  if (!h) return;
  const { S, b } = h,
    p = h.to || h.was[0],
    q = h.to ? quarter(h.r) : h.was[1],
    home = homeOf(S, b),
    back = home && Math.hypot(p[0] - home.p[0], p[1] - home.p[1], p[2] - home.p[2]) < 0.2;
  move(S, b, back ? home.p : p, back ? home.q : q);
  if (back) S.homes.delete(b);
  // on the table it is lying about; on top of something it has been built on, and stays there
  else if (p[1] - TYPES[box.T[b]][2] / 2 < 0.1) leave(S, b, p, q);
  if (now.live) now.land = { b, y: 1.3, v: 0 };
  sound.click(1);
  done();
}
export function putBack() {
  const { S, b, was } = now.held;
  move(S, b, was[0], was[1], { g: was[2] });
  done();
}
export function follow(x, y) {
  const h = now.held,
    { at } = pick(x, y, h.b);
  h.to = spot(h.S, h.b, unswing([at.x, at.y, at.z]), h.r);
  h.xy = [x, y];
  besides(x, y);
  if (!now.live) redraw();
}
export function turnBrick() {
  if (!now.held) return;
  now.held.r = (now.held.r + 1) % 4;
  sound.click(0.5);
  if (now.held.xy) {
    const keep = anchor;
    follow(...now.held.xy);
    anchor = keep;
  }
}
// carry the brick towards where it is held, and let the one just dropped come down
export function carry(dt) {
  const h = now.held;
  if (h) {
    const l = now.live ? 1 - Math.exp(-dt * 16) : 1,
      to = h.to
        ? swing([h.to[0], h.to[1] + 0.9, h.to[2]])
        : swing([h.was[0][0], h.was[0][1] + 0.9, h.was[0][2]]);
    for (let n = 0; n < 3; n++) h.p[n] += (to[n] - h.p[n]) * l;
    P.set(h.p, h.b * 4);
    Q.set(mulq([0.06, 0, -0.05, 1], mulq(qy(now.turn), quarter(h.r))), h.b * 4);
  }
  const f = now.land;
  if (!f) return;
  f.v += dt * 60;
  f.y -= f.v * dt;
  if (f.y <= 0) now.land = null;
  else P[f.b * 4 + 1] += f.y;
}

/* the plate */
export function turnRound() {
  const half = Math.round(now.turn / Math.PI);
  goal = (half + 1) * Math.PI;
  speed = 0;
  if (now.live) return;
  now.turn = goal % (2 * Math.PI);
  goal = null;
  now.moved = true;
  redraw();
}
export function plateTurns(dt) {
  const was = now.turn;
  if (!arrived(0.03) && now.turn) {
    // on to the next build: the front comes round again by the shortest way
    goal = Math.round(now.turn / (2 * Math.PI)) * 2 * Math.PI;
    speed = 0;
  }
  if (down?.plate) return;
  if (goal != null) {
    now.turn += (goal - now.turn) * (1 - Math.exp(-dt * 3.4));
    if (Math.abs(goal - now.turn) < 0.002) {
      now.turn = Math.abs(Math.cos(goal) - 1) < 1e-6 ? 0 : goal;
      goal = null;
    }
  } else if (speed) {
    now.turn += speed * dt;
    speed *= Math.exp(-dt * 2.2);
    if (Math.abs(speed) < 0.02) speed = 0;
  }
  if (now.turn !== was) now.moved = true;
}

/* pressing, moving, letting go */
// a tap on something that does something. Gives back false when it is only a brick
function tapped(b) {
  const S = current(),
    j = tileAt(b);
  if (box.mine[b]) return (patted(), true);
  if (j >= 0) return (dab(j, onBoard() ? 1 - drawnAt(j) : 1), S.head && happy(), true);
  const g = S.G[b];
  if (!g) return false;
  if (Math.round(now.u) === WRITER && S.keys?.includes(g)) {
    theirs();
    typeKey(letterOf(S.keys.indexOf(g)));
  } else happy();
  return true;
}
const happy = () => {
  state.jump = 1;
  state.glad = 2;
  sound.squeak();
};
const ripple = (at) => {
  const M = current().mos;
  if (!M) return;
  M.id.forEach(
    (b, j) => Math.hypot(P[b * 4] - at.x, P[b * 4 + 1] - at.y, P[b * 4 + 2] - at.z) < 5 && brush(j),
  );
};
export function hands() {
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !settled()) return;
    const hit = pick(e.clientX, e.clientY, now.held?.b ?? -1),
      [x, , z] = unswing([hit.at.x, 0, hit.at.z]);
    down = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      hit,
      ground: hit.id < 0 && onPlate(x, z),
      touch: e.pointerType !== 'mouse',
      drag: false,
    };
    stir();
    if (!down.touch) e.preventDefault();
  });
  addEventListener(
    'pointermove',
    (e) => {
      sway.tx = (e.clientX / now.W) * 2 - 1;
      sway.ty = clamp((e.clientY / now.H) * 2 - 1, -1, 1);
      stir();
      if (e.pointerType === 'mouse') point = [e.clientX, e.clientY, e.target === canvas];
      if (down && e.pointerId === down.id) dragged(e);
      if (down?.paint != null) {
        const j = tileAt(pick(e.clientX, e.clientY).id);
        if (j >= 0) {
          down.paint = dab(j, down.paint);
          if (!now.live) redraw();
        }
      } else if (now.held && (e.target === canvas || down)) follow(e.clientX, e.clientY);
    },
    { passive: true },
  );
  addEventListener('pointerup', lifted);
  addEventListener('pointercancel', lifted);
  button?.addEventListener('click', turnBrick);
  addEventListener('keydown', keyed);
}
function dragged(e) {
  if (down.plate) {
    const by = (e.clientX - down.last) * (3.4 / now.W) * (now.tall ? 1 : 1.3);
    down.last = e.clientX;
    speed = clamp(by / Math.max(0.008, (e.timeStamp - down.when) / 1000), -5, 5);
    down.when = e.timeStamp;
    now.turn += by;
    now.moved = true;
    if (!now.live) redraw();
    return;
  }
  if (down.drag || Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 7) return;
  down.drag = true;
  const along = down.touch && Math.abs(e.clientY - down.y) > Math.abs(e.clientX - down.x); // they are scrolling
  if (now.held || !settled() || along) return;
  if (down.ground) {
    Object.assign(down, { plate: true, last: e.clientX, when: e.timeStamp });
    goal = null;
    speed = 0;
    canvas.classList.add('grab');
  } else if (down.hit.id >= 0 && !box.mine[down.hit.id]) {
    const j = tileAt(down.hit.id);
    if (j >= 0) down.paint = 1 - isDark(j);
    else grab(down.hit.id);
  }
}
function lifted(e) {
  if (!down || e.pointerId !== down.id) return;
  const d = down;
  down = null;
  if (d.plate) {
    canvas.classList.remove('grab');
    return;
  }
  if (e.type === 'pointercancel') return void (now.held && d.drag && putBack());
  if (d.paint != null) return;
  if (d.drag) return letGo();
  if (now.held) {
    follow(e.clientX, e.clientY);
    letGo();
  } else if (d.hit.id < 0) ripple(d.hit.at);
  else if (!tapped(d.hit.id)) {
    grab(d.hit.id);
    follow(e.clientX, e.clientY);
  }
  if (!now.live) redraw();
}
function keyed(e) {
  if (now.held && e.key === 'Escape') {
    putBack();
    if (!now.live) redraw();
    return;
  }
  const on = e.target;
  if (
    Math.abs(now.u - WRITER) > 0.1 ||
    now.held ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    on.matches?.('input, textarea, select') ||
    (on !== document.body && (e.key.length > 1 || e.key === ' '))
  )
    return;
  if (e.key.length === 1) {
    if (e.key === ' ') {
      if (!isTheirs()) return;
      e.preventDefault();
    }
    begin();
    typeKey(e.key);
  } else if (e.key === 'Enter') typeKey('\n');
  else if (e.key === 'Backspace') typeKey('\b');
  else return;
  theirs();
}
// what is under the mouse stands up a little
export function lift() {
  if (now.live && point?.[2] && !now.held && !down && settled() && time.value - looked > 0.09) {
    looked = time.value;
    const id = pick(point[0], point[1]).id,
      j = tileAt(id);
    if (j >= 0 && !onBoard()) brush(j);
    if (id !== hover) {
      hover = id;
      now.moved = true;
      canvas.classList.toggle('can', id >= 0);
    }
  }
  const S = current();
  if (
    hover >= 0 &&
    !now.held &&
    settled() &&
    !box.mine[hover] &&
    !S.G[hover] &&
    !hops.has(hover) &&
    tileAt(hover) < 0
  )
    P[hover * 4 + 1] += 0.22;
}
