/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Now. Light itself is followed through the room, dot by dot: what is mirrored in the floor is really there, and what is red lends its red to what stands beside it.
// The shader is in trace.js. This file feeds it: where everything is, the light in the air of the room, and the pictures laid over each other until they are quiet.
import { BALL, clamp } from '../place.js';
import { PARTS, pose } from '../figure.js';
import { STUFFS, furnish, sway } from '../room.js';
import { QUAD } from '../stage.js';
import { CUBES, FILM, LAY, LENS, MOST, header } from './trace.js';

const ROUND = { telly: 0.045, kerb: 0.012, bench: 0.012, knobs: 0.008, trim: 0.008 };
const BRIGHT = 0.95;
const TRIAL = [300, 192];
const ROUNDS = 90; // of light through the cubes, before they are good enough to be left alone

export function light(stage) {
  const { gl } = stage;
  const top = header(PARTS);
  const lens = stage.program(QUAD, top + LENS);
  const cubes = stage.program(QUAD, top + CUBES);
  const lay = stage.program(QUAD, LAY);
  const film = stage.program(QUAD, FILM);
  const data = new Float32Array(54 * 4 * 4);
  const pieces = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, pieces);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4, 54, 0, gl.RGBA, gl.FLOAT, data);
  for (const k of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);

  let raw,
    now,
    before,
    shown,
    room,
    still,
    probes,
    seed = 1,
    scale = 1,
    laid = 0,
    were;

  // where the camera is
  const stand = (view) => ({
    eye: view.eye,
    right: [1, 0, 0],
    up: [0, view.cos, -view.sin],
    ahead: [0, -view.sin, -view.cos],
    lens: [view.cx, view.cy, view.f, view.d],
    open: 0.16,
  });
  function measure(view) {
    room = furnish(view);
    const list = room.list.filter(
      (b) => b.stuff !== 'floor' && !(b.stuff === 'wall' && Math.abs(b.at[0]) > view.wall.side),
    );
    const boxes = new Float32Array(MOST * 8);
    list
      .slice(0, MOST)
      .forEach((b, i) =>
        boxes.set([...b.at, STUFFS.indexOf(b.stuff), ...b.half, ROUND[b.stuff] ?? 0], i * 8),
      );
    const { name, wall, gaps } = view;
    const three = (f) => [0, 1, 2].map((i) => (gaps[i] ? f(gaps[i]) : 0));
    const glass = room.list.find((b) => b.stuff === 'glass').half;
    still = {
      boxes,
      many: Math.min(MOST, list.length),
      glyphs: Int32Array.from({ length: 10 }, (_, k) =>
        [...(name.letters[k]?.rows.join('') ?? '')].reduce((n, c, i) => n | (c === '#' ? 1 << i : 0), 0),
      ),
      court: [view.X, view.Z, 0, 0],
      name_: [name.w, name.h, Math.min(name.w * 0.75, 0.13), name.z],
      wall: [wall.back, wall.side, view.Z + 2.6, 0],
      gapsA: [...three((g) => g.x), 0],
      gapsB: [...three((g) => g.w / 2), 0],
      gapHigh: gaps[0].h,
      high: view.high,
      reach: [name.y0, glass[0], glass[1]],
      mug: [room.mug[0], room.mug[1] + 0.06, room.mug[2]],
    };
  }

  // the same numbers for the picture and for the cubes
  function facts({ view, rally, t, lift = 0, night = 0, shots }) {
    const { bats, ball: b } = rally;
    const people = shots ?? pose(rally);
    [people.left, people.right, people.dog].forEach((list, k) =>
      list.forEach((m, i) => {
        for (let r = 0; r < 3; r++) data.set(m.slice(r * 4, r * 4 + 4), (k * 18 + i) * 16 + r * 4);
      }),
    );
    [people.left, people.right].forEach((l, i) =>
      data.set([l[2][3], l[2][7] - 0.12, l[2][11], 0.88], i * 16 + 12),
    );
    data.set([rally.dog.x, 0.3, rally.dog.z, 0.62], 2 * 16 + 12);
    gl.bindTexture(gl.TEXTURE_2D, pieces);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, 54, gl.RGBA, gl.FLOAT, data);
    const m = b.turn;
    const letters = new Float32Array(40).fill(999);
    view.name.letters.forEach((l, i) => {
      const s = sway(i, t);
      letters.set(
        [view.name.left + l.col * view.name.w + s, view.name.y1 - l.line * 7 * view.name.h, s * 0.7, 0],
        i * 4,
      );
    });
    return {
      ...still,
      pieces,
      letters,
      lift: lift * view.high,
      time: t % 600,
      night,
      lamp: 1,
      ball: [b.x, BALL + b.h, b.z, BALL],
      speed: [b.vx, 0, b.vz],
      turnA: [m[0], m[3], m[6], bats[0].kick * 0.05],
      turnB: [m[1], m[4], m[7], bats[1].kick * 0.05],
      turnC: [m[2], m[5], m[8], 1],
      play: [
        bats[0].z / rally.Z,
        bats[1].z / rally.Z,
        clamp(b.x / rally.X, -1, 1),
        clamp(b.z / rally.Z, -1, 1),
      ],
      mood0: people.faces[0],
      mood1: people.faces[1],
      mood2: people.faces[2],
    };
  }

  // how far the ball, the bats, the two and the dog have come on the screen since the last picture
  function moved(f, cam, view) {
    const at = (...p) => {
      const on = (a) => a.reduce((n, k, i) => n + k * (p[i] - cam.eye[i]), 0);
      const k = cam.lens[2] / on(cam.ahead);
      return [(cam.lens[0] + on(cam.right) * k) / view.W, 1 - (cam.lens[1] - on(cam.up) * k) / view.H];
    };
    const bat = (s, turn, z) => at(s * (f.court[0] - turn[3]), 0.2, z * f.court[1]);
    const are = [
      [0, 0],
      at(...f.ball.slice(0, 3)),
      bat(-1, f.turnA, f.play[0]),
      bat(1, f.turnB, f.play[1]),
      ...[0, 1, 2].map((i) => at(...data.subarray(i * 16 + 12, i * 16 + 15))),
    ];
    const far = are.map((p, i) => p.map((n, k) => n - (were ?? are)[i][k])).flat();
    were = are;
    return far;
  }

  const age = {
    // how many pictures the one on the screen is made of
    get laid() {
      return laid;
    },
    // how many of the rounds of light are done, from 0 to 1. Can be done ahead, while another age is on
    ready: 0,
    warm(scene, times = 1) {
      if (!probes || probes.n >= ROUNDS) return;
      const f = facts(scene);
      for (let i = 0; i < times && probes.n < ROUNDS; i++) {
        [probes.a, probes.b] = [probes.b, probes.a];
        // the first rounds saw a darker room: forget them
        const count = probes.n < 12 ? probes.n % 6 : probes.n - 8;
        stage.fill(
          cubes,
          { ...f, probes: probes.b.tex, before: probes.b.tex, count, seed: seed++ % 9973, size: [96, 96] },
          probes.a,
        );
        probes.n++;
      }
      age.ready = probes.n / ROUNDS;
    },
    rest() {
      stage.drop(raw, now, before, shown);
      raw = now = before = shown = null;
    },
    size(view, finer = 1) {
      scale = finer;
      const [w, h] = [Math.round(view.W * stage.dpr * scale), Math.round(view.H * stage.dpr * scale)];
      stage.drop(raw, now, before, shown);
      raw = stage.target(w, h, { deep: true, smooth: false });
      now = stage.target(w, h, { deep: true, mips: true });
      before = stage.target(w, h, { deep: true, mips: true });
      shown = stage.target(w, h);
      laid = 0;
      if (!probes)
        probes = { n: 0, a: stage.target(96, 96, { deep: true }), b: stage.target(96, 96, { deep: true }) };
      if (view === room?.of) return;
      probes.n = 0; // other walls, other light
      measure(view);
      room.of = view;
    },
    // how many milliseconds a million dots take here, tried on a small picture
    async trial(scene) {
      const { view } = scene;
      const small = stage.target(...TRIAL);
      try {
        const ms = await stage.time(() => {
          stage.fill(
            lens,
            {
              ...facts(scene),
              ...stand(view),
              probes: probes.a.tex,
              seed: 1,
              win: [view.W, view.H],
              size: TRIAL,
            },
            small,
          );
        });
        return (ms * 1e6) / (TRIAL[0] * TRIAL[1]);
      } finally {
        stage.drop(small);
      }
    },
    draw(scene, cut = {}) {
      const { view, t, quiet = false, passes = 1, camera } = scene;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      if (probes.n < ROUNDS) age.warm(scene, quiet ? ROUNDS : 3);
      const f = facts(scene);
      const eye = camera ?? stand(view);
      const shift = moved(f, eye, view);
      for (let i = 0; i < passes; i++) {
        stage.strip(cut, raw.w, raw.h);
        stage.fill(
          lens,
          {
            ...f,
            ...eye,
            probes: probes.a.tex,
            seed: seed++ % 9973,
            win: [view.W, view.H],
            size: [raw.w, raw.h],
          },
          raw,
        );
        [now, before] = [before, now];
        laid = scene.jump && !i ? 1 : laid + 1;
        const keep = 1 - 1 / laid;
        stage.strip(cut, raw.w, raw.h);
        stage.fill(
          lay,
          {
            now: raw.tex,
            before: before.tex,
            size: [raw.w, raw.h],
            shift: i ? shift.map(() => 0) : shift,
            keep,
            still: quiet ? 1 : 0,
          },
          now,
        );
      }
      gl.disable(gl.SCISSOR_TEST);
      stage.mips(now.tex);
      stage.strip(cut, raw.w, raw.h);
      stage.fill(
        film,
        { pic: now.tex, time: t, bright: scene.bright ?? BRIGHT, size: [raw.w, raw.h] },
        shown,
      );
      gl.disable(gl.SCISSOR_TEST);
      return { tex: shown.tex, tube: 'clear', flip: true };
    },
  };
  return age;
}
