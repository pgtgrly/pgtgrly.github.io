/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten letters wherever they can be seen: on their board, in the air between the board and the bell, behind glass, thrown
// over the city, and on a roof. Before the bell each is a soft piece of twelve points. In the pipe it is only a number
// (mail.js).
import { softname } from './stage/softname.js';
import { abs, cos, sin, hypot, max, min, mix, ease, PI, TAU } from './paintbox.js';

const AWAY = 1e5,
  THROW = 1.45, // seconds from the horn to a roof
  NEXT = 0.22; // seconds at least between two that are thrown

// `places`: where each letter belongs on the wall: x, y, w, h. `mouth`: [x, y, z] of the bell. `horn`: that of the horn at the
// other end, `roofs` where each belongs in the end
export function word({ places, mouth, horn, roofs, way, mail, high, e }) {
  const s = softname({ most: places.length * 12, rounds: 3 });
  const letters = places.map((p, i) => {
    const piece = s.piece({ x: p.x, y: p.y, w: p.w, h: p.h, firm: 0.34, give: 0.45 });
    return { i, p, piece, z: p.z, vz: 0, lean: 0, tip: 0, is: 'home', t: 9, red: 0, room: 0, glow: 0 };
  });
  const told = [];
  let since = 9;
  const speed = (piece) => {
    let [x, y] = [0, 0];
    for (const q of piece.points) {
      x += s.vx[q] / 12;
      y += s.vy[q] / 12;
    }
    return [x, y];
  };
  function out(l) {
    l.is = 'air';
    l.t = 0;
    const { piece, p } = l;
    piece.wide = 0.5;
    piece.tall = 0.62;
    piece.place(mouth[0], mouth[1], 0);
    const [dx, dy] = [p.x - mouth[0], p.y - mouth[1]];
    const far = hypot(dx, dy);
    for (const q of piece.points) {
      s.vx[q] = dx * 1.2 - 60 * e;
      s.vy[q] = 330 * e + far * 0.6 + dy;
    }
    l.z = mouth[2] + 14 * e;
    l.vz = 420 * e;
    l.lean = 1.1;
    told.push({ what: 'pop', i: l.i });
  }
  const w = {
    // swallowed nearly all at once
    hurry: false,
    letters,
    s,
    mouth,
    get told() {
      return told.splice(0);
    },
    // where it should be, at once
    jump() {
      const goals = mail.goals();
      for (const l of letters) {
        const inside = goals[l.i] > 0;
        const over = goals[l.i] >= way.long && mail.plug === Infinity;
        mail.out[l.i] = over ? 2 : inside ? 0 : 1;
        Object.assign(l, {
          is: over ? 'roof' : inside ? 'pipe' : 'home',
          z: l.p.z,
          vz: 0,
          lean: 0,
          tip: 0,
          t: 9,
        });
        l.piece.wide = l.piece.tall = 1;
        l.piece.goal = null;
        l.piece.place(l.p.x, l.p.y);
      }
    },
    step(dt) {
      const goals = mail.goals();
      let moves = false;
      since += dt;
      for (const l of letters) {
        const { piece, p, i } = l;
        l.t += dt;
        if (l.is === 'pipe') {
          if (goals[i] <= 0 && mail.d[i] <= 4) {
            mail.out[i] = 1;
            out(l);
          } else {
            if (goals[i] >= way.long && mail.d[i] > way.long - 6) {
              if (since < NEXT) {
                mail.d[i] = way.long - 6;
                mail.v[i] = 0;
                continue;
              }
              since = 0;
              mail.out[i] = 2;
              l.is = 'thrown';
              l.t = 0;
              told.push({ what: 'throw', i });
              moves = true;
            }
            continue;
          }
        }
        if (l.is === 'thrown' || l.is === 'roof') {
          moves ||= l.t < THROW + 1.6;
          if (l.is === 'thrown' && l.t > THROW) {
            l.is = 'roof';
            told.push({ what: 'roof', i });
          }
          if (goals[i] < way.long - 2) {
            l.is = 'pipe';
            mail.out[i] = 0;
            mail.d[i] = way.long - 2;
            mail.v[i] = -300;
          }
          continue;
        }
        const next = letters[i + 1];
        const called =
          goals[i] > 0 && (!next || next.is === 'pipe' || (w.hurry && next.is === 'called' && next.t > 0.03));
        if (called && l.is !== 'called') {
          l.is = 'called';
          l.t = 0;
        }
        if (!called && l.is === 'called') l.is = 'air';
        moves ||= l.is !== 'home';
        if (l.is === 'called') {
          const near = ease(1 - hypot(piece.x - mouth[0], piece.y - mouth[1]) / (170 * e));
          piece.goal = {
            x: mouth[0],
            y: mouth[1],
            turn: 0,
            pull: 90 + (w.hurry ? 2600 : 1500) * min(1, l.t * (w.hurry ? 4 : 1.6)) ** 2,
            calm: 13,
          };
          piece.wide = mix(1, 0.42, near);
          piece.tall = mix(1, 0.72, near);
          l.z += (mix(p.z + 60 * e, mouth[2], near) - l.z) * min(1, dt * 11);
          l.lean += (near * 0.9 - l.lean) * min(1, dt * 9);
          if (hypot(piece.x - mouth[0], piece.y - mouth[1]) < 24 * e) {
            l.is = 'pipe';
            mail.out[i] = 0;
            mail.d[i] = 1;
            mail.v[i] = 700;
            told.push({ what: 'gulp', i });
          }
          continue;
        }
        const grown = min(1, l.t * 3.2);
        piece.wide = piece.tall =
          mix(0.55, 1, ease(grown)) + 0.16 * sin(min(1, l.t * 2.6) * 3.1416) * (l.is === 'air');
        piece.goal = { x: p.x, y: p.y, turn: 0, pull: l.is === 'home' ? 150 : 22 + 150 * ease(l.t * 1.9), calm: l.is === 'home' ? 10 : 7 + 9 * ease(l.t * 1.6) }; // prettier-ignore
        // forward and back again, until it touches the board and springs off it once or twice
        l.vz += ((p.z - l.z) * 95 - l.vz * 9) * dt;
        l.z += l.vz * dt;
        if (l.z < p.z - 3 * e) {
          l.z = p.z - 3 * e;
          if (l.vz < -90 * e) {
            told.push({ what: 'land', i, power: min(1, -l.vz / 500 / e) });
            s.push(piece.x, piece.y, p.w * 1.5, 0, -60 * e, 0);
          }
          l.vz *= -0.34;
        }
        l.lean += (0 - l.lean) * min(1, dt * 7);
        const [vx, vy] = speed(piece);
        if (l.is === 'air' && l.t > 1.1 && abs(vx) + abs(vy) < 5) l.is = 'home';
      }
      s.step(dt, { drag: 0.5 });
      return moves || !s.resting;
    },
    // the last stroke of the pump: all of them at once
    jolt() {
      for (const { is, p, piece } of letters)
        if (is === 'home') s.push(piece.x, piece.y, p.w * 0.9, 0, 130 * e, 260 * e);
    },
    poke(x, y) {
      const l = letters.find(
        ({ is, p }) => is === 'home' && abs(p.x - x) < p.w / 2 + 6 && abs(p.y - y) < p.h / 2 + 6,
      );
      if (!l) return false;
      s.push(x, y, l.p.w * 1.1, (l.p.x - x) * 14, (l.p.y - y) * 14 + 260 * e);
      l.piece.wide = l.piece.tall = 0.86;
      l.vz = -160 * e;
      told.push({ what: 'poke', i: l.i });
      return true;
    },
    // for the graphics card: twelve places for each, and how it looks. Gives the ones that are in the window
    write(knots, eye, time, high) {
      const some = [];
      for (const l of letters) {
        const at = l.i * 13 * 4,
          { piece } = l;
        let seen = 1;
        const put = (i, k, x, y, z) => knots.set([x, y, z, 1], at + (k * 3 + i) * 4);
        // a stiff one: its middle, its size, and which way is right and up
        const flat = ([x, y, z], w, h, a, right, up) => {
          const [c, s] = [cos(a), sin(a)];
          for (let k = 0; k < 4; k++)
            for (let i = 0; i < 3; i++) {
              const [u, v] = [(i / 2 - 0.5) * w, (0.5 - k / 3) * h],
                [p, q] = [u * c - v * s, u * s + v * c];
              put(
                i,
                k,
                x + right[0] * p + up[0] * q,
                y + right[1] * p + up[1] * q,
                z + right[2] * p + up[2] * q,
              );
            }
        };
        l.glow = 0;
        if (l.is === 'pipe') {
          const d = mail.d[l.i],
            here = way.at(max(0, d));
          seen = here.glass && d > 0 ? here.wide / (26 * e) : 0;
          if (seen) {
            // it tumbles, and looks at the visitor all the while
            const h = here.wide * 1.5,
              w = (h * l.p.w) / l.p.h,
              q = time * 1.7 + l.i * 2.3,
              turn = 0.55 * sin(q),
              tip = 0.2 * sin(q * 0.8 + 1),
              // to one side of the middle, but never out through the glass
              side =
                (l.i % 2 ? 1 : -1) * max(0, min(here.wide * 0.16, here.wide * 0.9 - (w + h * abs(tip)) / 2));
            flat([here.p[0] + side, here.p[1] + sin(q * 1.3) * 5 * e, here.p[2] + here.wide * 0.25 * cos(q)], w, h, tip, [cos(turn), 0, -sin(turn)], [0, 1, 0]); // prettier-ignore
          } else
            for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) put(i, k, AWAY + i * 9, AWAY - k * 9, 0);
          l.room = here.room;
        } else if (l.is === 'thrown' || l.is === 'roof') {
          const r = roofs[l.i],
            t = min(1, l.t / THROW),
            u = 1 - t;
          const top = max(horn[1], r.y) + high;
          const p = [0, 1, 2].map(
            (q) =>
              u * u * horn[q] + 2 * u * t * (q === 1 ? top : mix(horn[q], r.at[q], 0.4)) + t * t * r.at[q],
          );
          const land = l.t - THROW,
            wob = land > 0 ? Math.exp(-land * 5) * cos(land * 21) * 0.34 : -0.2 * sin(t * PI);
          p[1] -= land > 0 ? (r.h * wob) / 2 : 0;
          flat(p, r.w * (1 + wob * 0.7) * mix(0.5, 1, ease(t * 3)), r.h * (1 - wob) * mix(0.5, 1, ease(t * 3)), -u * TAU * 1.25, [1, 0, 0], [0, 1, 0]); // prettier-ignore
          seen = r.w / l.p.w;
          l.glow = land > 0 ? 0.72 + 0.6 * Math.exp(-land * 2.4) + (l.extra ?? 0) : 0.22;
          l.room = 4;
        } else {
          const [c, d] = [cos(l.lean), sin(l.lean)];
          for (let k = 0; k < 4; k++)
            for (let i = 0; i < 3; i++) {
              const q = piece.points[(3 - k) * 3 + i],
                y = s.y[q] - piece.y;
              // it leans back, turned around its own middle
              put(i, k, s.x[q], piece.y + y * c, l.z + y * d);
            }
          l.room = 0;
        }
        const y = eye.seen(...knots.subarray(at + 16, at + 19))[1];
        if (seen > 0 && y > -160 * e && y < high + 160 * e) some.push(l.i);
        knots.set([seen, l.glow, l.red, l.room], at + 48);
      }
      return some;
    },
    // all of them back into the pipe, waiting at a place
    again(d) {
      for (const l of letters) {
        l.is = 'pipe';
        mail.out[l.i] = 0;
        mail.d[l.i] = d - (letters.length - 1 - l.i) * mail.gap(d) * 0.66;
        mail.v[l.i] = 0;
      }
    },
  };
  return w;
}
