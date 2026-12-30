/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper wheel. Hot air pushes it round, and it carries the animals past the flame. What hangs on it is drawn flat, as if
// the wire were cut open and laid out: room.js bends it round the flame again and finds the shadows.
//
// Whoever is here depends on the place on the page: a dragon and horses at the name, whatever an app needs at the studio,
// the tiger, and the phoenix. Out in the night all of them go round together.
import { clip, ease, max, mix, sin, wash } from './paintbox.js';
import { RING, TAU, UNITS } from './size.js';
import { CARD, FILM, card, cut, film, hang, outline, piece, round } from './knife.js';
import { dragon } from './dragon.js';
import { horse } from './horse.js';
import { tiger } from './tiger.js';
import { phoenix } from './phoenix.js';

const [LONG, TALL] = UNITS,
  QUARTER = LONG / 4,
  DRIFT = 74, // units a second that it goes by itself
  RUSH = 460, // and how much more when it is fanned hard
  BIRD = [6, 196], // where the phoenix is, from the middle of her wall
  PARADE = 2150; // how long the dragon and his horses are together

// what they run over, one tile of it: tufts of grass and curls of cloud
function ground(c) {
  const p = outline([[-132, 40, 1], [-132, 12, 1], [-104, 6], [-84, 12], [-60, 2], [-30, 9], [0, 3], [34, 10], [60, 2], [92, 11], [132, 12, 1], [132, 40, 1]]); // prettier-ignore
  card(c, p);
  for (const [x, n, l] of [
    [-96, 5, 34],
    [-20, 7, 44],
    [16, 4, 26],
    [78, 6, 38],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 0.3,
        k = l * (1 - 0.24 * Math.abs(a) * 2);
      card(c, outline([[x + i * 4 - n * 2 - 3, 14], [x + i * 4 - n * 2 + Math.sin(a) * k * 0.5, 14 - k * 0.6], [x + i * 4 - n * 2 + Math.sin(a) * k, 14 - k, 1], [x + i * 4 - n * 2 + 3, 14]])); // prettier-ignore
    }
  cut(c, () => {
    for (let x = -120; x < 130; x += 16) c.fill(round(x, 24, 3));
  });
}
function cloud(c) {
  c.strokeStyle = CARD;
  const swirl = (x, y, r, way) => {
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        a = way * (0.3 + t * TAU * 1.2),
        k = r * (1 - 0.82 * t);
      c.lineTo(x + Math.cos(a) * k, y - Math.sin(a) * k);
    }
    c.stroke();
  };
  film(c, outline([[-66, 16], [-70, -2], [-50, -14], [-34, -30], [-8, -30], [6, -18], [26, -24], [44, -10], [66, -2], [62, 14], [20, 20], [-30, 20]]), wash(c, 0, -30, 0, 20, FILM.cream, FILM.gold), 5); // prettier-ignore
  swirl(-20, -8, 17, 1);
  swirl(28, -4, 13, -1);
}

export function wheel(kit, S, how) {
  const { gl } = kit,
    k = how === 'full' ? 4 / 3 : 2 / 3;
  // Near a wall only a part of the wire can be seen, and then the whole picture is of that part
  const ring = kit.target(LONG * k, TALL * k * 1.2, { round: true }),
    // the shadow of those on the tray is soft, so a weak phone paints it small
    stand = kit.target(...(how === 'full' ? [768, 256] : [384, 128]), { round: true });
  for (const q of [ring, stand]) {
    gl.bindTexture(gl.TEXTURE_2D, q.t);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      how === 'full' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const who = {},
    P = {};
  let run = 0, // units that it has gone
    fast = 1, // 1 is its own speed
    steps = 0;

  // a thing in the middle of quarter `i`, moved by x
  let left = 0,
    wide = LONG;
  // `once`: it isn't seen a second time where the wire closes, behind whoever looks at quarter `i`
  const at = (i, x, y, size, draw, once = false) => {
    const here = LONG / 2 + i * QUARTER + x - left;
    if (once) {
      if (Math.abs(x) > LONG * 0.62) return;
      S.look(here, y, size);
      draw();
      return S.look();
    }
    for (let X = here - LONG * Math.ceil((here + 900) / LONG) + LONG; X < wide + 900; X += LONG) {
      S.look(X, y, size);
      draw();
    }
    S.look();
  };
  return {
    ring,
    stand,
    who,
    // where a picture at rest is taken: the dragon under the name
    rest() {
      run = 400;
      fast = 1;
    },
    rush: (much) => (fast = max(fast, much)),
    part: [0.5, 1],
    fine: (LONG * k) / (TAU * RING[0]),
    get run() {
      return run;
    },
    get fast() {
      return fast;
    },
    // the pieces are cut one animal after the other, so that a weak phone can breathe in between
    *cut() {
      who.dragon = dragon(S);
      yield;
      who.tiger = tiger(S);
      yield;
      who.horse = horse(S);
      yield;
      who.phoenix = phoenix(S);
      yield;
      P.ground = piece(S, [-132, -36, 132, 40], ground);
      P.cloud = piece(S, [-76, -40, 74, 28], cloud);
    },
    step(dt, heat) {
      // it is heavy: it takes a while to be fast, and longer to be slow again
      const goal = 1 + (RUSH / DRIFT) * heat;
      fast += (goal - fast) * (1 - Math.exp(-dt * (goal > fast ? 2.2 : 0.9)));
      run += dt * DRIFT * fast;
      steps += dt * (0.55 + 1.75 * clip((fast - 1) / 4));
    },
    // `s`: { u, time, look, wide } and what else is going on
    draw(s) {
      const { u, time } = s,
        gait = clip((fast - 1.15) / 2.6),
        out = u > 3.45 ? 1 : 0;
      // the tiger runs once round the flame on his way to his wall
      const tigers = u < 2 ? (u - 2) * 1920 : (u - 2) * 640;
      const stop = Math.round(u),
        on = u > 1.36 && u < 2.4 ? 2 : stop,
        close = on === 2 ? clip((2.4 - u) * 5) : on === 1 || on === 3 ? clip(1.5 - 4 * Math.abs(u - on)) : 0,
        zoom = mix(1, on === 1 ? s.close : on === 2 && u < 1.8 ? 2.05 : 2.3, close);
      wide = LONG / zoom;
      left = zoom > 1 ? LONG / 2 + on * QUARTER + (on === 2 ? tigers : 0) - wide / 2 : 0;
      this.part[0] = zoom > 1 ? (left + wide / 2) / LONG : 0.5;
      this.part[1] = zoom;
      const near = (i) => max(0, 1 - Math.abs(u - i));
      const floor = (i, y, size, alpha = 1, x = 0) => {
        const w = 262 * size;
        const x0 = LONG / 2 + i * QUARTER + x - ((run * 0.9) % w);
        for (let n = -2; n < 4; n++) {
          S.look(x0 + n * w - left, y);
          hang(S, P.ground, 0, 0, 0, { size, alpha });
        }
        S.look();
      };
      const clouds = (i, list) => {
        for (const [x, y, size, slow] of list) {
          const w = 900,
            X = ((((x - run * slow) % w) + w) % w) - w / 2;
          at(i, X, y, 1, () => hang(S, P.cloud, 0, 0, 0, { size }));
        }
      };

      if (out < 1) {
        /* the dragon, and what comes after him */
        if (near(0) > 0) {
          const p = ((((run * 1.25 + (s.enter ?? 130)) % PARADE) + PARADE) % PARADE) - 560;
          at(0, p, 366, 1.34, () => who.dragon.draw({ time, wild: gait, mouth: s.roar ?? 0.35 + 0.2 * sin(time * 0.8), look: s.look }), true); // prettier-ignore
          for (const [i, back] of [[0, 930], [1, 1300]]) at(0, p - back, 404 - 26 * i, 0.94, () => who.horse.draw({ t: steps + i * 0.37, time, gait: max(0.35, gait) }), true); // prettier-ignore
        }
        /* the tiger: first a thing of paper before your nose, then so near to the flame that he is larger than the wall */
        if (u > 1.2 && u < 3) {
          const x = tigers,
            grown = ease((u - 1.62) / 0.3),
            here = ease((u - 1.2) / 0.16) * ease((3 - u) * 2);
          floor(2, mix(500, 446, grown), mix(1.1, 1.7, grown), here, x);
          // when he jumps he comes nearer to the flame, so he grows until he is the whole wall
          const jump = s.tiger?.leap ?? 0,
            big = mix(1.24, 1.8, grown) * (1 + 0.95 * sin(Math.PI * jump) ** 1.5),
            more = big / 1.8 - 1;
          at(2, x - mix(10, 176, grown) - 76 * more * grown, mix(352, 262, grown) + 96 * more * grown, big, () => who.tiger.draw({ t: steps * 0.8 + (u < 2 ? u * 5 : 10), time, gait: max(gait, u < 1.96 ? ease((u - 1.55) / 0.1) * ease((1.96 - u) / 0.1) : 0), look: s.look, leap: jump, blink: s.blink })); // prettier-ignore
        }
        /* the phoenix */
        if (near(3) > 0) {
          const x = (u - 3) * 560,
            size = mix(0.26, 0.72, ease((u - 2.3) / 0.6));
          clouds(3, [[0, 100, 0.9, 0.16], [430, 520, 1.3, 0.24], [700, 260, 0.7, 0.12]]); // prettier-ignore
          at(3, x + BIRD[0], BIRD[1], size, () => who.phoenix.draw({ time, flap: max(0.22, gait, s.shake ?? 0), open: 1 + 0.75 * (s.shake ?? 0), lean: -0.12 })); // prettier-ignore
        }
        s.play?.(at);
      } else {
        // one turn of the whole wheel, as somebody outside sees it
        const go = run % LONG;
        for (let i = 0; i < 4; i++) floor(i, 590, 1);
        const pass = (i, y, size, draw) => at(i, go, y, size, draw);
        pass(0.3, 210, 0.8, () => who.dragon.draw({ time, wild: 0.4, look: [0, 0] }));
        pass(1.1, 440, 1.1, () => who.tiger.draw({ t: steps, time, gait }));
        pass(1.9, 300, 0.8, () => who.phoenix.draw({ time, flap: 0.5 }));
        pass(2.7, 430, 1.15, () => who.horse.draw({ t: steps + 0.3, time }));
      }
      gl.clearColor(0, 0, 0, 0);
      kit.onto(ring);
      gl.clear(gl.COLOR_BUFFER_BIT);
      S.draw(wide, TALL);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ring.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    // whoever stands on the tray gets a shadow too: `draw` puts them in units of the wire
    shade(draw) {
      kit.onto(stand);
      gl.clear(gl.COLOR_BUFFER_BIT);
      draw();
      S.draw(LONG, TALL);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, stand.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
  };
}
