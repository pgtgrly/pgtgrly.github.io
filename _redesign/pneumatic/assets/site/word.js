// The ten letters while they are not in the pipe: on their board, or in the air between the board and the bell. Each is a
// soft piece of twelve points. In the pipe they are only a number (mail.js).
import { softname } from './stage/softname.js';
import { abs, cos, sin, hypot, min, mix, ease } from './paintbox.js';

const AWAY = 1e5;

// `places`: where each letter belongs on the wall: x, y, w, h. `mouth`: [x, y, z] of the bell
export function word({ places, mouth, mail, e }) {
  const s = softname({ most: places.length * 12, rounds: 3 });
  const letters = places.map((p, i) => {
    const piece = s.piece({ x: p.x, y: p.y, w: p.w, h: p.h, firm: 0.34, give: 0.45 });
    return { i, p, piece, z: p.z, vz: 0, lean: 0, tip: 0, is: 'home', t: 9, red: 0, room: 0, glow: 0 };
  });
  const told = [];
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
        mail.out[l.i] = !inside;
        Object.assign(l, { is: inside ? 'pipe' : 'home', z: l.p.z, vz: 0, lean: 0, tip: 0, t: 9 });
        l.piece.wide = l.piece.tall = 1;
        l.piece.goal = null;
        l.piece.place(l.p.x, l.p.y);
      }
    },
    step(dt) {
      const goals = mail.goals();
      let moves = false;
      for (const l of letters) {
        const { piece, p, i } = l;
        l.t += dt;
        if (l.is === 'pipe') {
          if (goals[i] <= 0 && mail.d[i] <= 4) {
            mail.out[i] = true;
            out(l);
          } else continue;
        }
        const next = letters[i + 1];
        const called = goals[i] > 0 && (!next || next.is === 'pipe');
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
            pull: 90 + 1500 * min(1, l.t * 1.6) ** 2,
            calm: 13,
          };
          piece.wide = mix(1, 0.42, near);
          piece.tall = mix(1, 0.72, near);
          l.z += (mix(p.z + 60 * e, mouth[2], near) - l.z) * min(1, dt * 11);
          l.lean += (near * 0.9 - l.lean) * min(1, dt * 9);
          if (hypot(piece.x - mouth[0], piece.y - mouth[1]) < 24 * e) {
            l.is = 'pipe';
            mail.out[i] = false;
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
    // for the graphics card: twelve places, and how it looks
    write(knots) {
      for (const l of letters) {
        const at = l.i * 13 * 4,
          { piece } = l;
        const [c, d] = [cos(l.lean), sin(l.lean)];
        for (let k = 0; k < 4; k++)
          for (let i = 0; i < 3; i++) {
            const q = piece.points[(3 - k) * 3 + i],
              [x, y] = [s.x[q] - piece.x, s.y[q] - piece.y];
            const here = l.is !== 'pipe';
            // it leans back, turned around its own middle
            knots.set(
              here ? [piece.x + x, piece.y + y * c, l.z + y * d, 1] : [AWAY + i * 9, AWAY - k * 9, 0, 1],
              at + (k * 3 + i) * 4,
            );
          }
        knots.set([l.is === 'pipe' ? 0 : 1, l.glow, l.red, l.room], at + 48);
      }
    },
  };
  return w;
}
