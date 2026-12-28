/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late 1970s. No dots at all: the beam of the tube is steered from point to point and leaves a line of light. Where it stops to turn it burns brighter.
import { BALL, BAT, DASHES, KERB, SEAT, TAU, TELLY, clamp } from '../place.js';
import { QUAD } from '../stage.js';

const MOST = 1400; // lines in one picture
const LINE = `#version 300 es
in vec2 a; in vec4 seg; in float power; uniform vec2 win; uniform float wide; out vec2 q; out float len, pow_;
void main(){ vec2 v = seg.zw - seg.xy; float l = length(v); vec2 d = l > .01 ? v / l : vec2(1., 0.), n = vec2(-d.y, d.x); float r = wide * 3.;
  q = vec2(mix(-r, l + r, a.x), mix(-r, r, a.y)); len = l; pow_ = power; vec2 p = seg.xy + d * q.x + n * q.y; gl_Position = vec4(p / win * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const GLOW = `#version 300 es
precision highp float; in vec2 q; in float len, pow_; out vec4 o; uniform float wide;
void main(){ float x = clamp(q.x, 0., len); float d = length(vec2(q.x - x, q.y)) / wide; float ends = exp(-dot(q, q) / (wide * wide * 2.2)) + exp(-dot(q - vec2(len, 0.), q - vec2(len, 0.)) / (wide * wide * 2.2));
  float v = exp(-d * d * 1.4) * pow_ + ends * pow_ * .75; o = vec4(v, v * .35, 0., 1.); }`;
const FADE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D old; uniform float keep;
void main(){ vec4 c = texture(old, uv); o = vec4(max(c.r * keep * .25 - .004, 0.), max(c.g * keep - .003, 0.) , 0., 1.); }`;

export function beam(stage) {
  const { gl } = stage;
  const line = stage.program(LINE, GLOW, ['a', 'seg', 'power']);
  const fade = stage.program(QUAD, FADE);
  const data = new Float32Array(MOST * 5);
  const buffer = gl.createBuffer();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
  gl.vertexAttribDivisor(2, 1);
  gl.bindVertexArray(null);

  let now, old, n, still, outline;
  const from = (x0, y0, x1, y1, power = 0.8) => {
    if (n >= MOST) return;
    data.set([x0, y0, x1, y1, power], n++ * 5);
  };
  const path = (points, power, closed = true) => {
    for (let i = closed ? 0 : 1; i < points.length; i++)
      from(...points[(i || points.length) - 1], ...points[i], power);
  };
  const box = (x, y, w, h, power) =>
    path(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      power,
    );
  // a box with its corners cut off
  const cut = (x, y, w, h, c, power) =>
    path(
      [
        [x + c, y],
        [x + w - c, y],
        [x + w, y + c],
        [x + w, y + h - c],
        [x + w - c, y + h],
        [x + c, y + h],
        [x, y + h - c],
        [x, y + c],
      ],
      power,
    );

  // the edges between a block of the name and nothing, joined up into the longest lines there are
  function edges({ blocks, cols, rows }) {
    const has = new Set(blocks.map((b) => `${b.col},${b.row}`));
    const is = (c, r) => has.has(`${c},${r}`);
    const out = [];
    for (let r = 0; r <= rows; r++)
      for (let c = 0; c < cols; c++) {
        const e = is(c, r) !== is(c, r - 1);
        if (!e) continue;
        const start = c;
        const side = is(c, r);
        while (c + 1 < cols && is(c + 1, r) !== is(c + 1, r - 1) && is(c + 1, r) === side) c++;
        out.push([start, r, c + 1, r]);
      }
    for (let c = 0; c <= cols; c++)
      for (let r = 0; r < rows; r++) {
        const e = is(c, r) !== is(c - 1, r);
        if (!e) continue;
        const start = r;
        const side = is(c, r);
        while (r + 1 < rows && is(c, r + 1) !== is(c - 1, r + 1) && is(c, r + 1) === side) r++;
        out.push([c, start, c, r + 1]);
      }
    return out;
  }

  // the room: nothing in it moves, so it is worked out once
  function room(view) {
    n = 0;
    const { X } = view;
    const [x0, x1] = [view.flat(-X - 0.35, 0)[0], view.flat(X + 0.35, 0)[0]];
    const { top, bottom } = view;
    const k = KERB.wide * view.s0 * 0.8;
    for (const [y, up] of [
      [top, -k],
      [bottom, k],
    ]) {
      from(x0, y, x1, y, 0.75);
      from(x0, y + up, x1, y + up, 0.4);
      from(x0, y, x0, y + up, 0.4);
      from(x1, y, x1, y + up, 0.4);
    }
    const step = (bottom - top) / (DASHES * 2 - 1);
    for (let i = 0; i < DASHES; i++)
      from(view.cx, top + i * 2 * step + 3, view.cx, top + (i * 2 + 1) * step - 3, 0.7);
    // the back wall: where it meets the floor, and the openings with hills behind them
    const foot = view.see(0, 0, view.wall.back)[1];
    const [w0, w1] = [-1, 1].map((s) => view.see(s * view.wall.side, 0, view.wall.back)[0]);
    from(w0, foot, w0 - (view.H - foot) * 0.24, view.H, 0.22);
    from(w1, foot, w1 + (view.H - foot) * 0.24, view.H, 0.22);
    from(w0, foot, w0, 0, 0.22);
    from(w1, foot, w1, 0, 0.22);
    let last = w0;
    for (const gap of view.gaps) {
      const [a] = view.see(gap.x - gap.w / 2, 0, view.wall.back);
      const [b] = view.see(gap.x + gap.w / 2, 0, view.wall.back);
      from(last, foot, a, foot, 0.3);
      from(a, foot, a, 0, 0.3);
      from(b, foot, b, 0, 0.3);
      from(a, foot - 5, b, foot - 5, 0.16);
      last = b;
    }
    from(last, foot, w1, foot, 0.3);
    return { count: n, lines: data.slice(0, n * 5) };
  }

  // a line that leans: the walls bring it back upright
  const botch = (view, rally, bat) => {
    const s = view.s0;
    const [bx, by] = view.flat(bat.side * (rally.X + 0.02), bat.z);
    const f = -bat.side; // which way he looks
    const k = view.sy / view.s0;
    const hop =
      Math.abs(Math.sin(bat.run * 5)) * 4 * clamp(Math.abs(bat.v)) +
      bat.glad * Math.abs(Math.sin(rally.t * 9)) * 9;
    const x = bx - f * 0.5 * s;
    const y = by + 0.32 * s * k - hop;
    box(bx - BAT.thick * s, by - BAT.half * view.sy, BAT.thick * 2 * s, BAT.half * 2 * view.sy, 1.1);
    const stride = Math.sin(bat.run * 5) * clamp(Math.abs(bat.v)) * 0.09 * s;
    cut(x - 0.33 * s, y - 0.86 * s, 0.66 * s, 0.46 * s, 0.09 * s, 0.85);
    box(x - 0.23 * s + f * 0.05 * s, y - 0.77 * s, 0.46 * s, 0.28 * s, 0.45);
    const gone = (rally.t * 0.31 + (bat.side > 0 ? 0.43 : 0)) % 1 > 0.965;
    for (const e of [-1, 1]) {
      const ex = x + f * 0.09 * s + e * 0.085 * s;
      if (gone) from(ex - 0.03 * s, y - 0.62 * s, ex + 0.03 * s, y - 0.62 * s, 0.9);
      else from(ex, y - 0.69 * s, ex, y - 0.56 * s, 1.1);
    }
    path(
      [
        [x - f * 0.1 * s, y - 0.86 * s],
        [x - f * 0.14 * s, y - 1.0 * s],
        [x - f * 0.08 * s, y - 1.09 * s],
      ],
      0.5,
      false,
    );
    box(x - f * 0.08 * s - 3, y - 1.09 * s - 6, 6, 6, 0.9);
    cut(x - 0.19 * s, y - 0.4 * s, 0.38 * s, 0.28 * s, 0.05 * s, 0.6);
    for (const e of [-1, 1]) {
      const foot = [x + e * 0.1 * s, y + e * stride * 0.5];
      from(x + e * 0.09 * s, y - 0.12 * s, ...foot, 0.45);
      from(foot[0] - 0.06 * s, foot[1], foot[0] + 0.08 * s, foot[1], 0.6);
      const hand =
        bat.glad > 0.2
          ? [x + e * 0.4 * s, y - 0.75 * s]
          : [bx - f * BAT.thick * s, y - 0.3 * s + e * 0.1 * s];
      from(x + e * 0.17 * s, y - 0.33 * s, ...hand, 0.5);
    }
  };
  const fetch = (view, rally) => {
    const d = rally.dog;
    const s = view.s0 * 0.95;
    const f = d.dir;
    const [x, y0] = view.flat(d.x, d.does === 'sits' ? -view.Z - SEAT.back * 0.55 : d.z);
    const y = y0 + 0.1 * s;
    const P = (px, py) => [x + px * f * s, y - py * s];
    const runs = d.does !== 'sits';
    const w = Math.sin(rally.t * (runs ? 18 : 6)) * 0.05;
    if (runs) {
      const a = Math.sin(d.run * 5) * 0.1;
      path([P(-0.22, 0.17), P(0.16, 0.2), P(0.18, 0.33), P(-0.2, 0.32)], 0.8);
      for (const [hx, k] of [
        [-0.18, a],
        [-0.1, -a],
        [0.08, a],
        [0.14, -a],
      ])
        from(...P(hx, 0.18), ...P(hx + k, 0), 0.6);
      path([P(-0.21, 0.31), P(-0.32, 0.4), P(-0.3 + w, 0.52)], 0.6, false);
    } else {
      path([P(-0.17, 0), P(0.1, 0), P(0.13, 0.33), P(0, 0.33), P(-0.17, 0.14)], 0.8);
      path([P(-0.17, 0.04), P(-0.29, 0.13), P(-0.26 + w, 0.27)], 0.6, false);
    }
    const h = runs ? 0.03 : 0;
    path(
      [
        P(-0.04 + h * 3, 0.36),
        P(0.2 + h * 3, 0.36),
        P(0.29 + h * 3, 0.4),
        P(0.29 + h * 3, 0.46),
        P(0.2 + h * 3, 0.48),
        P(0.2 + h * 3, 0.6),
        P(-0.04 + h * 3, 0.6),
      ],
      0.85,
    );
    for (const e of [0.05, 0.14]) from(...P(e + h * 3, 0.45), ...P(e + h * 3, 0.54), 1);
    path([P(-0.04 + h * 3, 0.6), P(-0.1 + h * 3, 0.52), P(-0.07 + h * 3, 0.42)], 0.7, false);
    from(...P(0.08 + h * 3, 0.6), ...P(0.08 + h * 3, 0.68), 0.5);
  };
  const telly = (view, rally) => {
    const [x, y, s] = view.see(TELLY.x, 0, -view.Z - TELLY.back);
    const [w, h] = [TELLY.w * s, TELLY.h * s * 0.8];
    box(x - w / 2, y - h, w, h, 0.5);
    const [sw, sh] = [w * 0.72, h * 0.72];
    const [sx, sy] = [x - w * 0.43, y - h * 0.86];
    box(sx, sy, sw, sh, 0.45);
    // on it, somebody plays the first of all these games: the very same rally
    const on = (px, pz) => [
      sx + sw / 2 + (px / rally.X) * sw * 0.42,
      sy + sh / 2 + (pz / rally.Z) * sh * 0.42,
    ];
    for (const bat of rally.bats) {
      const [px, py] = on(bat.side * rally.X, bat.z);
      from(px, py - sh * 0.1, px, py + sh * 0.1, 0.8);
    }
    from(...on(rally.ball.x, rally.ball.z), ...on(rally.ball.x, rally.ball.z), 0.7);
    from(x - w * 0.1, y - h, x - w * 0.32, y - h - 0.24 * s, 0.35);
    from(x - w * 0.1, y - h, x + w * 0.18, y - h - 0.28 * s, 0.35);
  };

  // a radar, for a stop where somebody searches for a living. What it finds is what there is: two players, a dog and a ball. The tube itself keeps the trail.
  const radar = (view, rally, on) => {
    const { x, y, r } = view.radar;
    const a = rally.t * 1.7;
    const circle = (k, power, steps = 36) =>
      path(
        Array.from({ length: steps }, (_, i) => [
          x + Math.cos((i / steps) * TAU) * r * k,
          y + Math.sin((i / steps) * TAU) * r * k,
        ]),
        power * on,
      );
    circle(1, 0.5);
    circle(0.62, 0.16, 28);
    circle(0.28, 0.16, 18);
    from(x - r, y, x + r, y, 0.12 * on);
    from(x, y - r, x, y + r, 0.12 * on);
    for (let i = 0; i < 36; i++) {
      const [c, s] = [Math.cos((i / 36) * TAU), Math.sin((i / 36) * TAU)];
      from(
        x + c * r * 1.03,
        y + s * r * 1.03,
        x + c * r * (i % 9 ? 1.06 : 1.11),
        y + s * r * (i % 9 ? 1.06 : 1.11),
        0.3 * on,
      );
    }
    for (let i = 0; i < 3; i++)
      from(x, y, x + Math.cos(a - i * 0.035) * r, y + Math.sin(a - i * 0.035) * r, (0.9 - i * 0.3) * on);
    const { ball, dog, bats } = rally;
    for (const [px, pz, big] of [
      [ball.x, ball.z, 2.5],
      [dog.x, clamp(dog.z, -rally.Z, rally.Z), 1.5],
      ...bats.map((b) => [b.side * rally.X, b.z, 4]),
    ]) {
      const [u, v] = [(px / rally.X) * r * 0.74, (pz / rally.Z) * r * 0.5];
      const late = ((((a - Math.atan2(v, u)) % TAU) + TAU) % TAU) / TAU; // how long since the hand went by
      const power = (0.15 + Math.exp(-late * 5) * 1.3) * on;
      from(x + u - big, y + v, x + u + big, y + v, power);
      from(x + u, y + v - big, x + u, y + v + big, power);
    }
  };

  return {
    rest() {
      stage.drop(now, old);
      now = old = null;
    },
    size(view) {
      const [w, h] = [Math.round(view.W * stage.dpr), Math.round(view.H * stage.dpr)];
      stage.drop(now, old);
      [now, old] = [0, 1].map(() => stage.target(w, h, { deep: true, mips: true }));
      still = room(view);
      outline = edges(view.name);
    },
    draw(scene, cut_ = {}) {
      const { view, rally, lift = 0 } = scene;
      const { name } = view;
      data.set(still.lines);
      n = still.count;
      const up = lift * view.top;
      if (up < view.top * 0.98)
        for (const [a, b, c, d] of outline)
          from(
            name.x + a * name.bw,
            name.y + b * name.bh - up,
            name.x + c * name.bw,
            name.y + d * name.bh - up,
            0.95,
          );
      telly(view, rally);
      fetch(view, rally);
      for (const bat of rally.bats) botch(view, rally, bat);
      const b = rally.ball;
      const [x, y] = view.flat(b.x, b.z);
      const r = BALL * view.s0;
      path(
        Array.from({ length: 8 }, (_, i) => [
          x + Math.cos((i / 8) * TAU + b.x * 2.4) * r,
          y + Math.sin((i / 8) * TAU + b.x * 2.4) * r,
        ]),
        1.2,
      );
      if (lift > 0.02) radar(view, rally, lift);
      [now, old] = [old, now];
      gl.disable(gl.DEPTH_TEST);
      stage.strip(cut_, now.w, now.h);
      gl.disable(gl.BLEND);
      stage.fill(fade, { old: old.tex, keep: scene.jump ? 0 : 0.9 }, now);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 5);
      stage.use(line, { win: [view.W, view.H], wide: Math.max(1.15, view.W * 0.00125) });
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      stage.mips(now.tex);
      return { tex: now.tex, tube: 'beam', y: 0, flip: true };
    },
  };
}
