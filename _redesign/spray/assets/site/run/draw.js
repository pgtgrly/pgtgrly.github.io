/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture.
import { now } from './now.js';
import { gl, picture, cover, TAU, clamp, smooth, rng, hex } from '../spray/gl.js';
import { PAINTS } from '../spray/tins.js';
import { CAPS, FAR } from '../spray/can.js';
import { W, H, small, still, any, touch, canvas } from './room.js';
import { G, wall, face, snap, hand } from './sheets.js';
import { bomb, mouse, bits, papers, moths, snail } from './alive.js';
import { get, lay, base } from './layers.js';
import { fill } from './stuck.js';
import { strip } from './posters.js';
import { crew, look, mist } from './crew.js';
import { tone, lightAt } from './air.js';
import { thing, puff, glow, away, painters, canAt } from './loose.js';
import { star } from './bang.js';

function draw() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const a = now.air,
    on = now.lamp * (1 - now.flick),
    [dx, dy, dr] = now.B.brolly,
    f = now.piece === 4 ? smooth(0.55, 0.8, now.Q) : now.piece === 5 ? 1 - smooth(0.1, 0.3, now.Q) : 0;
  look();
  const { at, tex, fit, past } = crew;
  G.lit.use({
    uCrew: tex,
    uFit: fit,
    uBot: at?.bot || [0, 0, 0, 1],
    uDog: at?.dog || [0, 0, 0, 1],
    uPast: past,
    uWhen: get(now.piece).when.t[0],
    uC: face.t[0],
    uM: face.t[1],
    uH: face.t[2],
    uWall: wall.t[1],
    uLeaf: now.leaf,
    uS: now.S,
    uV: now.V,
    uT: now.t,
    uRain: a.rain,
    uMono: a.mono,
    uUV: a.uv,
    uLeaves: a.leaves,
    uExp: a.exp,
    uGround: now.B.ground,
    uRoof: a.roof + (still ? 0 : Math.sin(now.t * 0.02) * 0.03),
    uFlash: now.flashy,
    uRes: [canvas.width, canvas.height],
    uSize: [W, H],
    uShake: [(any() - 0.5) * now.shake, (any() - 0.5) * now.shake],
    uSun: a.sun,
    uSunC: a.sunC,
    uSky: a.sky,
    uLow: a.low,
    uLamp: [now.B.lamp[0], now.B.lamp[1], small ? 60 : 78],
    uLampC: a.lampC.map((v) => v * on * (small ? 0.6 : 1)),
    uTorch:
      mouse.seen && a.torch > 0.02 ? [mouse.x, mouse.y, a.torch * 2.1, small ? 120 : 190] : [0, 0, 0, 1],
    uCan: [
      bomb.on === 1 ? now.B.disc[0] + now.B.disc[2] * 0.47 : now.B.disc[0],
      bomb.on === 1 ? now.B.disc[1] - now.B.disc[2] * 0.52 : now.B.disc[1],
      0,
      0,
    ],
    uDry: f > 0.5 ? [dx, dy, dr, H] : [0, 0, 0, 1],
  });
  cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const k = small ? 0.62 : now.B.scale;
  // papers and card on their way to the wall, or off it
  if (now.piece === 1 && now.Q < 1) {
    const v = (now.Q - 0.56) / 0.27,
      R = now.B.disc[2] * 2.17,
      e = v < 0 ? v / 0.22 : v > 0.84 ? (v - 0.84) / 0.7 : 0;
    if (v > -0.22 && e < 1.3) {
      const x = now.B.disc[0] - (e < 0 ? e * e * W * 0.6 : -e * 70),
        y = now.B.disc[1] + (e > 0 ? e * e * H * 1.1 : 0),
        an = e > 0 ? e * 0.5 : e * 0.4;
      thing('card', x, y, R, R, an, {
        tint: lightAt(x, y),
        shade: [...away(e ? 26 * k : 5), 0.5, e ? 16 : 5],
      });
    }
    strip(false).forEach((p, i) => {
      const e = clamp((now.Q - 0.8 - i * 0.045) / 0.04);
      if (e > 0)
        thing(
          p.c,
          p.x,
          p.y - (1 - e) * 50,
          p.w * (1.4 - 0.4 * e),
          p.h * (1.4 - 0.4 * e),
          p.a + (1 - e) * 0.3,
          { tint: lightAt(p.x, p.y), alpha: Math.min(1, e * 2), shade: [...away(4 + 30 * (1 - e)), 0.35, 5] },
        );
    });
  }
  if (now.piece === 5 && now.Q < 1)
    now.B.slaps.forEach((s, i) => {
      const e = clamp((now.Q - 0.72 - i * 0.04) / 0.04);
      if (e > 0)
        thing('slap' + (i % 5), s[0], s[1], s[2] * (1.4 - 0.4 * e), (s[2] / 1.6) * (1.4 - 0.4 * e), s[3], {
          tint: lightAt(s[0], s[1]),
          shade: [...away(4 + 24 * (1 - e)), 0.3, 5],
        });
    });
  for (const p of papers)
    thing(p.c, p.x, p.y, p.w * Math.cos(p.f || 0), p.h, p.a, {
      tint: lightAt(p.x, p.y),
      shade: [...away(8 + 40 * (p.z || 0)), 0.3, 9],
    });
  {
    const x = snail.x * W,
      y = now.B.ground - (small ? 11 : 15) * 1,
      w = small ? 34 : 44,
      lt = lightAt(x, y),
      st = 1 + Math.sin(now.t * 2.2) * 0.035,
      c = snail.c ? hex(snail.c) : [0.62, 0.47, 0.33];
    thing('snail', x, y, w * st, w * 0.654, 0, { tint: lt, shade: [...away(4), 0.35, 5] });
    thing('shell', x - w * 0.12, y - w * 0.2, w * 0.62, w * 0.55, Math.sin(now.t * 1.1) * 0.05, {
      tint: c.map((v, i) => v * lt[i] * 1.15),
    });
  }
  painters();
  const m = mist();
  if (m)
    puff(
      m.x,
      m.y,
      m.r,
      m.rgb.map((c, i) => tone(c * 1.2) * lightAt(m.x, m.y)[i]),
      0.3,
    );
  if (bomb.on === 1) {
    const [x, y] = star(),
      r = now.B.disc[2] * (0.34 + 0.16 * any());
    glow(x, y, r * 1.7, [1, 0.42, 0.1], 0.55);
    glow(x, y, r * 0.6, [1.6, 1.25, 0.7], 1);
  }
  for (const b of bits) {
    if (b.hot) glow(b.x, b.y, Math.max(1.5, b.r) * (1 + b.life), b.rgb, clamp(b.life * 4));
    else if (b.r)
      puff(
        b.x,
        b.y,
        b.r,
        b.rgb.map((c, i) => c * lightAt(b.x, b.y)[i]),
        b.a * clamp(b.life),
      );
    else {
      const lt = lightAt(b.x, b.y);
      thing('chip' + b.n, b.x, b.y, b.s, b.s * Math.abs(Math.cos(b.f)), b.a, {
        tint: b.rgb.map((c, i) => c * lt[i]),
        alpha: clamp(b.life * 2),
        shade: b.rest ? [2, 2, 0.4, 4] : [...away(20), 0.25, 7],
      });
    }
  }
  // the lamp, and who comes to it
  if (a.top > 0.02) {
    const [x, y] = now.B.lamp,
      w = small ? 92 : 132,
      g = on * a.top;
    thing('lamp', x, y - w * 0.19 - (1 - smooth(0, 1, a.top)) * 90, w, w, 0, {
      tint: lightAt(x, y + 200, 0.7),
      shade: [6, 16, 0.4, 12],
    });
    glow(x, y + 4, w * 1.7, [1, 0.52, 0.16], 0.42 * g);
    glow(x, y, w * 0.26, [1.6, 1.2, 0.7], g);
    if (!still && g > 0.4)
      for (const m of moths) {
        const an = now.t * 2.3 * m.s + m.a,
          X = x + Math.cos(an) * (70 + 40 * Math.sin(now.t * 1.7 + m.a * 3)) + Math.sin(now.t * 7 * m.s) * 9,
          Y = y + 84 + Math.sin(an * 1.3) * 42 + Math.cos(now.t * 9 + m.a) * 6;
        thing('moth', X, Y, 22 * Math.abs(Math.cos(now.t * 31 * m.s)) + 5, 18, Math.sin(an) * 0.6, {
          tint: lightAt(X, Y, 1.5),
          shade: [(X - x) * 0.5, 30, 0.3, 14],
        });
      }
  }
  // the cans on the pavement; the one you picked is in your hand
  const hold = mouse.seen && (!touch || mouse.down);
  now.cansAt.forEach(([x, y, w], i) => {
    if (i === hand.colour && hold) return;
    const pick = i === hand.colour ? -7 : 0,
      wob = mouse.over === i ? Math.sin(now.t * 22) * 0.03 : 0;
    thing('can' + i, x, y - w * 1.45 + pick, w, w * 3.125, wob, {
      tint: lightAt(x, now.B.ground, 1.05),
      shade: [5, 3, 0.5, 8],
    });
  });
  if (hold && !mouse.ui) {
    const lt = lightAt(mouse.x, mouse.y, 1.05),
      far = hand.far,
      w = (small ? 34 : 50) * (1 + far * 0.14),
      s = away(18 + far * 26),
      j = mouse.shake > 0 ? Math.sin(now.t * 60) * 16 : 0,
      x = mouse.x + j * 0.4,
      y = mouse.y + j;
    if (hand.cap === 3) {
      const r = CAPS[3][1] * hand.k;
      thing('frame', x, y + r * 0.62, r * 1.12, r * 1.5, 0, { tint: lt, shade: [...s, 0.28, 9] });
      thing('sleeve', x, y, r, r * 0.3, 0, {
        tint: hex(PAINTS[hand.colour][1]).map((c, i) => c * lt[i]),
        shade: [s[0] * 0.4, s[1] * 0.4, 0.4, 7],
      });
    } else {
      if (mouse.spray > 0.02 && hand.cap < 2) {
        const c = hex(PAINTS[hand.colour][1]).map((c, i) => tone(c * 1.2) * lt[i]),
          r = CAPS[hand.cap][1] * hand.k * FAR[far][1];
        for (let i = 0; i < 2; i++)
          puff(
            mouse.x + (any() - 0.5) * r * 0.4,
            mouse.y + (any() - 0.5) * r * 0.4,
            r * 0.95,
            c,
            0.34 * mouse.spray,
          );
      }
      canAt(hand.colour, x, y, w, 0.42 + mouse.tilt, lt, s);
      if (hand.cap === 2) thing('chip0', x, y, 9, 9, 0, { tint: hex(PAINTS[hand.colour][1]) });
    }
  }
  gl.disable(gl.BLEND);
}

export function render() {
  if (now.dirty) {
    const from = now.replay && now.piece === 1 ? snap : base(now.piece);
    if (now.Q >= 1) fill(now.piece);
    lay(face, from, now.piece, now.Q);
    now.dirty = false;
    now.patch = null;
  } else if (now.patch) {
    lay(face, base(now.piece), now.piece, now.Q, now.patch);
    now.patch = null;
  }
  draw();
}
export function leaves() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d'),
    o = rng(5);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 512, 512);
  x.strokeStyle = x.fillStyle = '#000';
  x.lineCap = 'round';
  const wrap = (f) => {
    for (const a of [-512, 0, 512])
      for (const b of [-512, 0, 512]) {
        x.save();
        x.translate(a, b);
        f();
        x.restore();
      }
  };
  for (let i = 0; i < 9; i++) {
    let px = o() * 512,
      py = o() * 512,
      a = o() * TAU;
    const pts = [];
    for (let k = 0; k < 26; k++) {
      pts.push([px, py, a, o()]);
      px += Math.cos(a) * 11;
      py += Math.sin(a) * 11;
      a += (o() - 0.5) * 0.5;
    }
    wrap(() => {
      x.lineWidth = 2.6;
      x.beginPath();
      pts.forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.stroke();
      pts.forEach((p, k) => {
        if (k < 3) return;
        for (const s of [-1, 1]) {
          const b = p[2] + s * (0.7 + p[3] * 0.6),
            r = 13 + p[3] * 10;
          x.beginPath();
          x.ellipse(p[0] + Math.cos(b) * r, p[1] + Math.sin(b) * r, r, r * 0.42, b, 0, TAU);
          x.fill();
        }
      });
    });
  }
  return picture(c, { wrap: 'REPEAT', flat: true });
}
