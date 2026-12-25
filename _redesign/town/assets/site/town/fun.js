// What happens when you touch things. Most of it is the studio's fault.
import { V, clamp, mix, TAU } from './make.js';
import { smooth } from '../kit/shape.js';
import { F } from './plan.js';

export function fun(town) {
  const { L, scene, lifts, letters, homes, still } = town,
    any = Math.random,
    say = (town.sound = sounds(town)),
    A = V(),
    B = V();

  /* ---- the big sign ---- */
  const sign = town.sign,
    home = sign.position.clone(),
    yaw0 = sign.rotation.y;
  let act = null,
    turn = 0,
    wave = null;
  const puff = (p, n, v = 7) => {
      for (let i = 0; i < n; i++) {
        const a = any() * TAU,
          e = any() * 1.4,
          s = v * (0.3 + any());
        town.fumes.add(
          p.x,
          p.y + 0.5,
          p.z,
          Math.cos(a) * Math.cos(e) * s,
          Math.sin(e) * s,
          Math.sin(a) * Math.cos(e) * s,
          1.4 + any(),
          1.2 + any() * 1.2,
          0.24,
          0.2,
          0.18,
        );
      }
    },
    fire = (p, n, v = 15) => {
      for (let i = 0; i < n; i++) {
        const a = any() * TAU,
          e = any() * 1.5,
          s = v * (0.2 + any());
        town.fire.add(
          p.x,
          p.y + 0.5,
          p.z,
          Math.cos(a) * Math.cos(e) * s,
          Math.sin(e) * s,
          Math.sin(a) * Math.cos(e) * s,
          0.5 + any() * 1,
          0.16 + any() * 0.3,
          9,
          3.2,
          0.7,
        );
      }
    };
  // four strange consequences, one after another
  const ODD = [
    (p) => {
      wave = { x: p.x, z: p.z, r: 0, kind: 'lids' };
    }, // every roof jumps
    () => {
      town.floating = 7.5;
    }, // gravity takes a break
    (p) => {
      const c = town.cows.find((c) => c.road) || town.cows[0];
      c.big = 7;
      c.fast = 1.1;
      c.to = V(L.hw * 0.55, 0.02, (L.A1 + L.B0) / 2);
      c.p.set(-L.hw * 0.4, 0.02, (L.A1 + L.B0) / 2);
      town.after(17, () => {
        c.big = 1;
        c.fast = 0;
      });
      say.moo(7);
    },
    () => {
      town.dancing = 9;
    },
  ];
  const later = [];
  town.after = (s, f) => later.push([s, f]);
  const word = town.shelf,
    R = 3.02 * town.signBig;
  town.bomb = () => {
    if (act) return;
    if (still) return remix(true);
    act = { t: 0, v: V() };
    say.fizz();
  };
  const signTick = (dt) => {
    const sp = town.spark;
    if (!act) {
      if (town.sees(home.x, home.z, 6) && any() < dt * 14) {
        A.copy(sp).applyMatrix4(sign.matrixWorld);
        town.fire.add(A.x, A.y, A.z, (any() - 0.5) * 3, any() * 3, 1 + any() * 2, 0.4, 0.05, 7, 3, 0.8);
      }
      return;
    }
    const a = act;
    a.t += dt;
    if (a.t < 1.3) {
      const k = a.t / 1.3;
      sign.position.copy(home);
      sign.position.x += Math.sin(a.t * 60) * 0.06 * k;
      sign.rotation.set(0, yaw0, Math.sin(a.t * 47) * 0.05 * k);
      A.copy(sp).applyMatrix4(sign.matrixWorld);
      for (let i = 0; i < 3; i++)
        town.fire.add(
          A.x,
          A.y,
          A.z,
          (any() - 0.5) * 6,
          any() * 6,
          any() * 5,
          0.5,
          0.08 + 0.1 * k,
          9,
          3.4,
          0.8,
        );
    } else if (!a.done) {
      if (!a.go) {
        a.go = 1;
        a.v.set(-2.6, 6, 0);
        town.shake = 0.5;
        say.clank();
      }
      const p = sign.position,
        floor = word.y + R;
      a.v.y -= 16 * dt;
      a.v.x += ((L.narrow ? -5.2 : -7.4) - a.v.x) * Math.min(1, dt * 1.6);
      p.addScaledVector(a.v, dt);
      p.z += (word.z - p.z) * Math.min(1, dt * 3.4);
      if (p.y < floor) {
        p.y = floor;
        if (a.v.y < -3) {
          town.shake = Math.min(1.2, -a.v.y * 0.12);
          say.clank();
          town.jolt(p.x, p.z, 14, 5);
        }
        a.v.y *= -0.36;
      }
      sign.rotation.y += (0 - sign.rotation.y) * Math.min(1, dt * 4);
      sign.rotation.z -= (a.v.x * dt) / R; // it lands on the shelf and bowls the letters over
      for (const o of tiles)
        if (
          !a[o.name] &&
          Math.abs(p.z - o.position.z) < 1.6 &&
          o.position.x < p.x &&
          p.x - o.position.x < R * 0.95
        ) {
          a[o.name] = 1;
          hop(o, o.position, 9, 1.7, {
            turns: 1 + (((o.position.x * 7) | 0) % 2),
            side: (any() - 0.5) * 1.6,
            lie: o.userData.lie,
          });
          say.clank();
          town.shake = Math.max(town.shake, 0.35);
          puff(o.position, 6, 3);
        }
      if (p.x < word.x - (L.narrow ? 2.6 : 1.6) || a.t > 6) boom();
    } else {
      const k = a.t - a.done;
      if (k > 5.4) {
        const g = smooth(5.4, 6.4, k);
        sign.visible = true;
        sign.position.copy(home).y += (1 - g) * 9;
        sign.rotation.set(0, yaw0, 0);
        sign.scale.setScalar(Math.max(0.01, g) * town.signBig);
        if (k > 6.4) {
          sign.scale.setScalar(town.signBig);
          act = null;
        }
      }
    }
  };
  const boom = () => {
    const p = sign.position.clone();
    act.done = act.t;
    sign.visible = false;
    fire(p, 340, 19);
    puff(p, 110, 10);
    for (let i = 0; i < 26; i++) {
      const q = i * 2.4,
        k = 1 + (i % 5);
      town.fire.add(
        p.x + Math.cos(q) * k * 0.5,
        p.y + (i % 7) * 0.4,
        p.z + Math.sin(q) * k * 0.5,
        Math.cos(q) * k,
        1 + (i % 4),
        Math.sin(q) * k,
        0.35 + (i % 3) * 0.12,
        1.5 + (i % 4) * 0.5,
        7,
        2.4,
        0.5,
      );
    }
    town.shake = 2.2;
    say.boom();
    town.jolt(p.x, p.z, 34, 9);
    town.pigeons.scare(0, 8, 0, 90);
    remix();
    ODD[turn++ % ODD.length](p);
  };

  /* ---- the letters: CAT on the shelf, E and R on the bench. A crane, or a bomb, sorts out the rest ---- */
  const cr = town.crane,
    tiles = town.tiles,
    TS = town.tileSize,
    SPELL = ['REACT', 'TRACE', 'CRATE', 'CARET', 'CATER'],
    fz = town.fizz,
    stand = fz.position.clone(),
    from = stand.clone(),
    stop = town.stops.indexOf('studio');
  [...'CATER'].forEach((c, i) => {
    tiles[i].name = c;
    tiles[i].userData.lie = i > 2;
  });
  let ang = -2.6,
    len = 9,
    drop = 12,
    lift = null,
    perch = -1,
    hopT = 1,
    dwell = 0,
    spelt = 0,
    said = -1,
    jump = null,
    joy = 0;
  const hop = (o, to, up, dur, { turns = 0, side = 0, lie = false, wait = 0 } = {}) => {
    if (still) {
      o.position.copy(to);
      o.rotation.set(lie ? -Math.PI / 2 : 0, 0, 0);
      o.userData.lie = lie;
      return;
    }
    const flat = o.userData.lie;
    o.userData.lie = lie;
    o.userData.hop = {
      t: -wait,
      dur,
      up,
      from: o.position.clone(),
      to: to.clone(),
      a: o.rotation.x % TAU,
      b: (lie ? -Math.PI / 2 : 0) + (flat && !lie ? TAU : 0) + turns * TAU,
      side,
    };
  };
  const land = (w, up = 0, wait = 0) =>
    tiles.forEach((o, i) => {
      const k = w.indexOf(o.name),
        lie = k < 0;
      hop(o, lie ? town.bed(i - 3) : town.slot(k), up + any() * up * 0.4, up > 8 ? 2.3 + i * 0.16 : 0.95, {
        lie,
        turns: up > 8 ? 1 + (i % 3) : 0,
        side: (any() - 0.5) * (up > 8 ? 2.4 : 0.5),
        wait: wait * i,
      });
    });
  // the blast throws every letter over the roof and they come down as another word
  const remix = () => {
    lift = null;
    said = (said + 1) % SPELL.length;
    land(SPELL[said], 13);
    spelt = 17;
    if (!still) {
      jump = { t: 0, dur: 2.6, up: 9 };
      later.push([2.9, party]);
    }
  };
  const party = () => {
    joy = 5;
    say.win();
    for (let i = 0; i < 120; i++) {
      const q = tiles[i % 5].position;
      town.fire.add(
        q.x,
        q.y + 1.3,
        q.z + 0.4,
        (any() - 0.5) * 7,
        3 + any() * 7,
        any() * 4,
        0.9 + any(),
        0.12,
        ...[
          [9, 5, 0.6],
          [2, 5, 9],
          [8, 8, 8],
        ][i % 3],
      );
    }
  };
  const reach = (p, dt, h) => {
    const dx = p.x - cr.x,
      dz = p.z - cr.z,
      wa = Math.atan2(-dz, dx),
      wl = Math.hypot(dx, dz);
    let d = wa - ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    ang += clamp(d, -dt * 0.95, dt * 0.95);
    len += clamp(wl - len, -dt * 5.5, dt * 5.5);
    const close = Math.abs(d) < 0.02 && Math.abs(wl - len) < 0.1,
      wd = cr.y - (close ? h : word.y + 5.6);
    drop += clamp(wd - drop, -dt * 7, dt * 7);
    return close && Math.abs(drop - wd) < 0.06;
  };
  town.cater = () => {
    if (lift || spelt > 0 || act) return;
    if (still) {
      land('CATER');
      spelt = 1;
      return;
    }
    lift = { i: 0, held: false };
    say.tick();
  };
  const craneTick = (dt) => {
    if (still) dwell = 0;
    else if (Math.abs(town.u - stop) < 0.3 && !lift && !act && spelt <= 0) {
      dwell += dt;
      if (dwell > 4.5) {
        dwell = 0;
        town.cater();
      }
    } // wait long enough and CATER comes by itself
    let hold = null;
    if (lift) {
      const o = tiles[3 + lift.i],
        to = town.slot(3 + lift.i);
      if (!lift.held) {
        if (hopT > 0.98 && reach(o.position, dt * 1.3, o.position.y + 0.75)) lift.held = true;
      } else {
        hold = o;
        if (reach(to, dt * 1.1, to.y + 1.55)) {
          hold = null;
          o.position.copy(to);
          o.rotation.set(0, 0, 0);
          o.userData.lie = false;
          o.userData.thud = 1;
          lift.held = false;
          say.tick();
          joy = Math.max(joy, 1);
          if (++lift.i > 1) {
            lift = null;
            spelt = 15;
            said = 4;
            party();
          }
        }
      }
    } else
      reach(
        A.set(cr.x - 6.5 + Math.cos(town.t * 0.23) * 1.6, 0, cr.z + 3 + Math.sin(town.t * 0.31) * 2),
        dt * 0.5,
        word.y + 4.4,
      );
    if (spelt > 0 && !still) {
      spelt -= dt;
      if (spelt <= 0) {
        land('CAT', 3.4, 0.12);
        dwell = -3;
        joy = Math.max(joy, 1);
      }
    }
    town.jib.rotation.y = ang;
    const hx = cr.x + Math.cos(ang) * len,
      hz = cr.z - Math.sin(ang) * len,
      hy = cr.y - drop,
      sw = Math.sin(town.t * 1.6) * 0.012 * drop;
    town.hook.position.set(hx + sw, hy, hz);
    town.rope.position.set(hx + sw / 2, hy + drop / 2, hz);
    town.rope.scale.set(1, drop, 1);
    town.rope.rotation.z = -sw / drop;
    if (hold) {
      hold.rotation.x = Math.min(0, hold.rotation.x + dt * 1.9);
      hold.position.set(hx + sw, hy - 1.55 - hold.rotation.x * 0.5, hz);
    }
    for (const o of tiles) {
      const q = o.userData,
        h = q.hop;
      if (h) {
        h.t += dt;
        const k = clamp(h.t / h.dur);
        o.position.lerpVectors(h.from, h.to, k).y += 4 * h.up * k * (1 - k);
        o.rotation.x = mix(h.a, h.b, k);
        o.rotation.z = Math.sin(k * Math.PI) * h.side;
        if (k >= 1) {
          q.hop = null;
          q.thud = 1;
          o.rotation.set(q.lie ? -Math.PI / 2 : 0, 0, 0);
          if (h.up > 5) {
            say.tick();
            town.shake = Math.max(town.shake, 0.22);
            puff(o.position, 3, 2);
          }
        }
      }
      q.thud = Math.max(0, (q.thud || 0) - dt * 2.6);
      const g = q.thud * Math.sin(q.thud * 9) * 0.22,
        wag =
          joy > 0 && !q.hop && o !== hold && !q.lie
            ? Math.abs(Math.sin(town.t * 7 + o.position.x * 0.5)) * 0.5 * Math.min(1, joy)
            : 0;
      o.scale.set(TS * (1 + g * 0.5), TS * (1 - g), TS);
      if (!q.hop && o !== hold && !q.lie) o.position.y = town.slot(0).y + wag - g * 1.1;
    }
    // Fizz hops on each letter, rides it over, and drops it
    const t = town.t,
      seat = lift ? 3 + lift.i : -1;
    joy = Math.max(0, joy - dt);
    if (seat !== perch) {
      perch = seat;
      from.copy(fz.position);
      hopT = 0;
    }
    hopT = Math.min(1, hopT + dt * 1.25);
    const j = Math.max(Math.min(1, joy), town.party);
    if (perch < 0) B.copy(stand);
    else {
      const o = tiles[perch];
      B.copy(o.position);
      B.y += 1.17 + o.rotation.x * 0.4;
      B.z += 0.22;
    }
    fz.position.lerpVectors(from, B, still ? 1 : smooth(0, 1, hopT));
    fz.position.y +=
      Math.sin(hopT * Math.PI) * 2.6 * (hopT < 1) + (perch < 0 ? Math.abs(Math.sin(t * 6)) * 0.7 * j : 0);
    let spin = 0;
    if (jump) {
      jump.t += dt;
      const k = clamp(jump.t / jump.dur);
      fz.position.y += 4 * jump.up * k * (1 - k);
      spin = k * TAU * 2;
      if (k >= 1) jump = null;
    }
    fz.rotation.z = Math.sin(t * 2.2) * 0.07 + Math.sin(t * 12) * 0.12 * j;
    fz.rotation.y = Math.sin(t * 0.6) * 0.35 - 0.1 + spin;
  };

  /* ---- all at once ---- */
  let beat = 0;
  const mood = (dt) => {
    for (let i = later.length - 1; i >= 0; i--) {
      later[i][0] -= dt;
      if (later[i][0] < 0) later.splice(i, 1)[0][1]();
    }
    if (town.floating > 0) town.floating -= dt;
    const fl = town.floating > 0 ? 1 : 0;
    town.float += (fl - town.float) * Math.min(1, dt * (fl ? 0.7 : 3.2));
    if (town.float < 0.003 && !fl) {
      if (town.float > 0 && town.fell === false) {
        town.fell = true;
        town.shake = 0.8;
        say.clank();
        for (const c of town.fleet) {
          c.hop = 0.01;
          c.hv = 3;
        }
      }
      town.float = 0;
    }
    if (fl) town.fell = false;
    if (town.dancing > 0) town.dancing -= dt;
    const d = town.dancing > 0 ? 1 : 0;
    town.party = clamp(town.party + (d ? dt : -dt));
    if (town.party > 0 || beat) {
      beat = town.party > 0 ? 1 : 0;
      for (const q of homes)
        if (q.id && !town.lidsOpen.has(q.id))
          lifts[q.id * 4] =
            town.party * Math.pow(Math.abs(Math.sin(town.t * 5.2 + (q.id % 2) * 1.57)), 2) * 1.5;
      town.moved = true;
      if (d && any() < dt * 3) say.beat();
    }
    if (wave) {
      wave.r += dt * 34;
      for (const q of homes)
        if (q.id && !town.lidsOpen.has(q.id)) {
          const s = (wave.r - Math.hypot(q.x - wave.x, q.z - wave.z)) / 34,
            y =
              s > 0
                ? Math.max(
                    0,
                    13 * s - 9 * s * s,
                    s > 1.44 ? Math.abs(Math.sin((s - 1.44) * 7)) * 0.7 * Math.exp(-(s - 1.44) * 3) : 0,
                  )
                : 0;
          if (y > 0.3 && !q.room && Math.hypot(q.x - town.eye.x, q.z - town.eye.z) < 60 && q.letter)
            town.furnish?.(q);
          lifts[q.id * 4] = y;
        }
      town.moved = true;
      if (wave.r > 200) wave = null;
    }
  };
  if (!still)
    town.every((dt) => {
      signTick(dt);
      mood(dt);
    });
  town.every(craneTick);
  // the studio's clock keeps its own time
  {
    let a = 1,
      b = 4;
    town.every((dt, t) => {
      const k = Math.sin(t * 0.7) + Math.sin(t * 1.9) * 0.6,
        sp = act ? 26 : 1.4 * k + (Math.sin(t * 0.23) > 0.8 ? 9 : 0);
      a -= sp * dt;
      b += sp * dt * 0.37;
      town.hands[1].rotation.z = a;
      town.hands[0].rotation.z = b;
    });
  }
  // the block of flats goes up a floor for each district you visit
  town.every((dt) => {
    town.floors.forEach((m, i) => {
      const on = i < 1.5 + town.u * 1.05 ? 1 : 0,
        k = (m.userData.k = town.still ? on : clamp((m.userData.k || 0) + (on ? dt : -dt) * 0.9));
      m.visible = k > 0.01;
      m.scale.y = Math.max(0.01, k * (2 - k));
      m.position.y = (1 - m.scale.y) * i * F;
    });
  });

  /* ---- what a tap means ---- */
  const near = (r, p, d) => {
      A.copy(p).sub(r.origin);
      const t = A.dot(r.direction);
      return B.copy(r.origin).addScaledVector(r.direction, t).distanceTo(p) < d ? t : 0;
    },
    P = V();
  town.onTap((r) => {
    if (!act && near(r, home, 3.1 * town.signBig)) {
      town.bomb();
      return true;
    }
    for (const o of tiles)
      if (near(r, P.copy(o.position), 1.6)) {
        town.cater();
        if (!o.userData.hop && !o.userData.lie && !(lift && lift.held))
          hop(o, o.position, 2.6, 0.8, { turns: 1 });
        say.tick();
        return true;
      }
    for (const o of [fz, town.hook])
      if (near(r, P.copy(o.position).setY(o.position.y + 0.9), 1.6)) {
        town.cater();
        joy = Math.max(joy, 1.6);
        return true;
      }
    for (const c of town.cows)
      if (near(r, P.copy(c.p).setY(c.p.y + 0.8 * c.size), 1.3 * c.size)) {
        say.moo(c.size);
        c.to = V(c.p.x + (any() - 0.5) * 5, 0.02, c.p.z + (any() < 0.5 ? -1 : 1) * 2.5);
        c.d.set(c.to.x - c.p.x, 0, c.to.z - c.p.z).normalize();
        return true;
      }
    if (town.train.visible && near(r, P.copy(town.train.position).setY(town.train.position.y + 1.8), 3)) {
      say.horn(1);
      return true;
    }
    for (const c of town.fleet)
      if (c.x != null && near(r, P.set(c.x, 0.9 + c.hop, c.z), c.d.l * 0.42)) {
        c.hv = 5.5;
        c.hop = 0.01;
        town.honk(c, true);
        return true;
      }
    const hit = town.house(r),
      g = town.ground(r, 0.2);
    if (hit) {
      town.lift(hit.b);
      say.lid();
      return true;
    }
    if (!g) return;
    const pt = town.pitch2;
    if (Math.abs(g.x - pt.cx) < pt.rx && Math.abs(g.z - pt.cz) < pt.rz) {
      town.six();
      say.crack();
      return true;
    }
    if (Math.hypot(g.x - town.temple[0], g.z - town.temple[1] + 4) < 8) {
      say.bell();
      town.pigeons.scare(g.x, 6, g.z, 60);
      return true;
    }
    for (const [x, z, k, s] of town.trees)
      if (Math.hypot(g.x - x, g.z - z) < 3.4 || near(r, P.set(x, 5 * s, z), 2.6)) {
        const c = [
          [0.9, 0.16, 0.03],
          [0.42, 0.3, 0.78],
          [0.2, 0.34, 0.08],
          [0.25, 0.38, 0.1],
        ][k];
        for (let i = 0; i < 46; i++)
          town.drops.add(
            x + (any() - 0.5) * 4,
            4 + any() * 2.6 * s,
            z + (any() - 0.5) * 4,
            (any() - 0.5) * 2,
            any() * 1.5,
            (any() - 0.5) * 2,
            1.1 + any() * 0.5,
            0.13,
            ...c,
          );
        return true;
      }
    if (!town.paved.some(([a, b, c, d]) => g.x > a && g.x < c && g.z > b && g.z < d)) {
      town.dropCow(g.x, g.z);
      return true;
    }
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !town.pigeons || still) return;
      const g = town.ground(town.ray(e.clientX, e.clientY), 6.8);
      if (g) town.pigeons.scare(g.x, 7, g.z, 4.5);
    },
    { passive: true },
  );

  /* ---- the controls ---- */
  const q = (s) => document.querySelectorAll(s),
    press = (n, on) => q(`[data-do="${n}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
  town.said = () => press('rain', town.raining);
  let off = false;
  const all = () => {
    off = !off;
    press('roofs', off);
    const e = town.eye,
      L1 = homes
        .filter((h) => h.id)
        .sort(
          (a, b) =>
            Math.hypot(a.x - e.x, a.z - e.z) -
            (a.letter ? 40 : 0) -
            (Math.hypot(b.x - e.x, b.z - e.z) - (b.letter ? 40 : 0)),
        );
    if (off) {
      L1.filter((h) => town.sees(h.x, h.z, h.letter ? 16 : 8))
        .slice(0, town.small ? 16 : 30)
        .forEach((h, i) => town.lift(h, true, i * 0.07));
      say.lid();
    } else {
      let i = 0;
      for (const [id, on] of town.lidsOpen)
        if (on)
          town.lift(
            homes.find((h) => h.id === id),
            false,
            i++ * 0.04,
          );
    }
  };
  const DO = {
    in: () => town.zoom(1.45),
    out: () => town.zoom(1 / 1.45),
    rain: () => {
      town.asked = true;
      town.raining = !town.raining;
      if (still) town.wet = town.raining ? 0.85 : 0;
      town.said();
    },
    roofs: all,
    sound: () => press('sound', say.toggle()),
    bomb: () => town.bomb(),
  };
  for (const b of q('[data-do]'))
    b.addEventListener('click', () => {
      DO[b.dataset.do]?.();
      if (still) {
        town.wake();
        if (b.dataset.do === 'roofs') town.run(80);
      }
    });
  const hour = document.querySelector('[data-hour]');
  if (hour) {
    hour.value = town.hour.toFixed(1);
    const clock = () => {
      const h = Math.floor(town.hour) % 24,
        m = Math.floor((town.hour % 1) * 60);
      hour.setAttribute(
        'aria-valuetext',
        `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : 'in the evening'}`,
      );
    };
    clock();
    let aim = null;
    hour.addEventListener('input', () => {
      aim = +hour.value;
      if (still) {
        town.hour = aim;
        town.wake();
      }
      clock();
    });
    town.every((dt) => {
      if (aim != null && !still) {
        town.hour += (aim - town.hour) * Math.min(1, dt * 5);
        if (Math.abs(aim - town.hour) < 0.01) {
          town.hour = aim;
          aim = null;
        }
      }
    });
  }
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') DO.in();
    else if (e.key === '-') DO.out();
    else if (e.shiftKey && /^Arrow/.test(e.key)) {
      const k = 90 / town.S,
        a = (town.yaw * Math.PI) / 180,
        r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1.4], ArrowDown: [0, 1.4] }[e.key];
      town.pan.x += (Math.cos(a) * r[0] + Math.sin(a) * r[1]) * k;
      town.pan.z += (-Math.sin(a) * r[0] + Math.cos(a) * r[1]) * k;
      e.preventDefault();
      town.wake();
    }
  });
}

/* ---- every sound is made here, and only after you ask ---- */
function sounds(town) {
  let c = null,
    out,
    on = false,
    rain,
    hum;
  const osc = (type, f0, f1, t, v, when = 0) => {
    if (!on) return;
    const o = c.createOscillator(),
      g = c.createGain(),
      n = c.currentTime + when;
    o.type = type;
    o.frequency.setValueAtTime(f0, n);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t);
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(v, n + 0.012);
    g.gain.setValueAtTime(v, n + t * 0.6);
    g.gain.exponentialRampToValueAtTime(1e-4, n + t);
    o.connect(g).connect(out);
    o.start(n);
    o.stop(n + t + 0.02);
  };
  const noise = (len = 2) => {
      const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    },
    hiss = (t, v, f0, f1, type = 'lowpass') => {
      if (!on) return;
      const s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain(),
        n = c.currentTime;
      s.buffer = nb;
      s.loop = true;
      f.type = type;
      f.frequency.setValueAtTime(f0, n);
      f.frequency.exponentialRampToValueAtTime(f1, n + t);
      g.gain.setValueAtTime(v, n);
      g.gain.exponentialRampToValueAtTime(1e-4, n + t);
      s.connect(f).connect(g).connect(out);
      s.start();
      s.stop(n + t);
    };
  let nb;
  const bed = (f, type, v) => {
    const s = c.createBufferSource(),
      q = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = nb;
    s.loop = true;
    q.type = type;
    q.frequency.value = f;
    g.gain.value = v;
    s.connect(q).connect(g).connect(out);
    s.start();
    return g;
  };
  const API = {
    toggle() {
      on = !on;
      if (on && !c) {
        c = new AudioContext();
        out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        nb = noise();
        hum = bed(190, 'lowpass', 0.16);
        rain = bed(2400, 'highpass', 0);
        town.every((dt) => {
          if (!on) return;
          rain.gain.value = (town.fall || 0) * 0.09;
          hum.gain.value = 0.07 + 0.12 * clamp((town.S - 8) / 20);
          if (Math.random() < dt * 0.3) {
            const f = 380 + Math.random() * 160;
            osc('square', f, f * 0.97, 0.11, 0.02);
            if (Math.random() < 0.6) osc('square', f, f * 0.97, 0.2, 0.02, 0.17);
          }
          if (Math.random() < dt * 0.09 && !town.raining && town.night < 0.5)
            for (let i = 0; i < 3; i++) osc('sawtooth', 900, 620, 0.16, 0.012, i * 0.27);
        });
      }
      if (c) on ? c.resume() : c.suspend();
      return on;
    },
    honk() {
      const f = 400 + Math.random() * 120;
      osc('square', f, f * 0.98, 0.12, 0.05);
      osc('square', f, f * 0.98, 0.22, 0.05, 0.18);
    },
    moo(s = 1) {
      const k = 1 / Math.sqrt(s);
      osc('sawtooth', 150 * k, 105 * k, 1.1 * Math.sqrt(s), 0.09);
      osc('triangle', 300 * k, 205 * k, 1.1 * Math.sqrt(s), 0.06);
    },
    boom() {
      osc('sine', 120, 28, 1.4, 0.8);
      hiss(1.6, 0.7, 2200, 90);
    },
    clank() {
      osc('triangle', 210, 120, 0.35, 0.22);
      osc('square', 730, 690, 0.12, 0.04);
      hiss(0.2, 0.2, 3000, 400);
    },
    fizz() {
      hiss(1.4, 0.12, 5000, 8000, 'highpass');
    },
    lid() {
      hiss(0.5, 0.12, 500, 2600, 'bandpass');
      osc('sine', 220, 520, 0.4, 0.05);
    },
    tick() {
      osc('triangle', 660, 660, 0.09, 0.08);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, f, 0.24, 0.09, i * 0.1));
    },
    horn() {
      osc('sawtooth', 311, 309, 0.9, 0.05);
      osc('sawtooth', 370, 368, 0.9, 0.05);
    },
    crack() {
      hiss(0.08, 0.4, 2600, 900);
    },
    bell() {
      for (const [f, v] of [
        [587, 0.12],
        [1174, 0.06],
        [1760, 0.03],
      ])
        osc('sine', f, f, 2.4, v);
    },
    beat() {
      osc('sine', 110, 45, 0.2, 0.4);
    },
  };
  town.honk = (_, loud) => {
    if (loud || Math.random() < 0.4) API.honk();
  };
  return API;
}
