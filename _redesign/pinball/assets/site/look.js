/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws one picture of the table: the light on the wood, the mirror in the varnish, what the ball sees, and then the scene itself.
import { bake, nearest } from './light.js';
import { build, sphere, strings } from './parts.js';
import { lamps, numbers, print } from './art.js';
import { lens } from './lens.js';
import { LAMPS } from './shade.js';
import { glass } from './glass.js';
import { parts, rest, setParts } from './pose.js';
import { prints, panel } from './prints.js';
import { picture, surround, upload } from './stock.js';
import { BALL_F, BALL_V, SEEN_F, SOLID_F, SOLID_V, WOOD_F, WOOD_V } from './stuff.js';
import { BALL, bumpers } from './table.js';
import { flipped } from './view.js';

// the colour of the plastic over each lamp
const TINT = {
  amber: [1, 0.36, 0.035],
  clear: [1, 0.66, 0.26],
  red: [1, 0.05, 0.018],
  green: [0.1, 0.75, 0.2],
};
const POP = { red: [1, 0.36, 0.2], orange: [1, 0.55, 0.2], teal: [0.75, 0.85, 0.6] };
// how much is spent on a large screen and on a small one
const FINE = { dots: 76, light: 25, seen: [512, 1058], side: 256 };
const LEAN = { dots: 43, light: 14, seen: [224, 464], side: 96 };
const SMALL = { dots: 52, light: 18, seen: [320, 662], side: 160 };

// what can change from one picture to the next
const fresh = () => ({
  ball: [0, BALL, 0, BALL],
  spin: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
  lit: lamps.map(() => 0),
  pops: [0.9, 0.9, 0.9],
  pose: rest(),
  crack: 0.5, // how hot the bomb is
  spark: 0.6,
  eyes2: 1,
  lanternLit: 1,
  cityLit: [1, 1, 1, 0, 0, 0, 0, 0],
  drum: [5, 11, 14, 22, 26, 26], // which letter is up
  drumsLit: 1,
  token: 0,
  glassLit: 1, // the lamps behind the painted glass
  disc: 0.5, // the lamps under the orange disc that the bomb stands on
  focusAt: 0, // for the signs: they are always sharp
  rampsAt: 0, // how far the light has run up the ramps
  beam: [0, 0, 1, 0], // a search light: x, z, how wide, how bright
  beamWay: [0, 1, 1, 0], // which way it falls, and how much longer than wide
  more: [
    [0, -40, 0, BALL],
    [0, -40, 0, BALL],
  ], // up to two more balls
  spins: [],
  strings: 1,
  domes: 1,
  dusk: 0.13,
});

// cities: names for the ramps; apps: for the lantern; sides: how many it has
export async function look(g, { fine = true, words = true, cities = [], apps = [], sides = 3 } = {}) {
  const { gl } = g;
  const much = g.basic ? LEAN : fine ? FINE : SMALL;
  const program = {
    solid: g.program('solid', SOLID_F, SOLID_V),
    ball: g.program('ball', BALL_F, BALL_V),
    wood: g.program('wood', WOOD_F, WOOD_V),
    seen: g.program('seen', SEEN_F),
  };
  const film = lens(g);
  // Send all shaders for linking before cutting out the parts.
  const solid = upload(gl, await build(sides, g.basic), true);
  const round = upload(gl, sphere(g.basic), false);
  const state = fresh();
  solid.parts = setParts(parts(), state.pose);
  const light = await bake(g, solid, much.light);
  const [inkA, inkB, inkC] = print(much.dots, words).map((c) => picture(g, c));
  const pictures = {
    inkA,
    inkB,
    inkC,
    lampIds: picture(g, numbers(20), { exact: true }),
    prints: picture(g, prints(cities, apps, sides)),
    backGlass: picture(g, glass()),
    ...light,
  };
  const seen = g.target(...much.seen, { levels: 9 });
  const around = surround(gl, much.side);
  const lamp = new Float32Array(LAMPS * 4);
  const lampTint = new Float32Array(LAMPS * 4);
  lamps.forEach((l, i) => lampTint.set([...TINT[l.tint], l.big], i * 4));
  const hung = apps.slice(0, sides);
  let spare;
  let main;
  let mirror;

  // everything the shaders ask for, whichever way they look
  const values = () => {
    lamps.forEach((l, i) => lamp.set([l.x, l.z, l.second, state.lit[i]], i * 4));
    const { pops, ball, pose, lit: _, ...plain } = state;
    setParts(solid.parts, pose);
    return {
      ...pictures,
      ...plain,
      floorSeen: seen.t,
      around: around.t,
      lamp,
      lampTint,
      pop: bumpers.flatMap((b, i) => [b.x, b.z, pops[i], 1]),
      popTint: bumpers.flatMap((b) => POP[b.tint]),
      popLevel: pops,
      more: state.more.flat(),
      near: nearest(ball[0], ball[2]),
      parts: solid.parts,
      ball,
    };
  };
  // the solid pieces into one target; with the ball, if it is not the ball that looks
  const pieces = (to, all, eyes, eye, { ball = true, focus = 0, signs = null } = {}) => {
    const far = focus ? 1 : 0;
    g.into(to);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    g.use(program.solid, { ...all, eyes, eye, far });
    solid.draw();
    if (signs?.any) {
      // a sign is always sharp, however close it stands
      g.use(program.solid, { parts: signs.parts, focusAt: focus });
      signs.mesh.draw();
    }
    if (!ball) return;
    g.use(program.ball, { ...all, eyes, eye, far });
    round.draw();
    state.more.forEach((b, i) => {
      if (b[1] < -9) return;
      g.use(program.ball, { ball: b, spin: state.spins[i] ?? state.spin });
      round.draw();
    });
  };

  return {
    state,
    hang(app, slot) {
      if (!app || hung[slot] === app) return;
      hung[slot] = app;
      spare = panel(gl, pictures.prints, slot, app, spare);
    },
    size: { solid: solid.triangles, ball: round.triangles, lamps: strings.length },
    fit(w, h, samples = 4) {
      if (main?.w === w && main.h === h) return;
      main?.drop();
      mirror?.drop();
      main = g.target(w, h, { samples, depth: true });
      mirror = g.target(w >> 1, h >> 1, { depth: true, levels: 2 });
      film.fit(w, h);
    },
    // view: from camera(); shot: focus and film; whole: every side of what the ball sees, not two
    draw({ matrix, eye }, shot, { whole = false, signs = null } = {}) {
      const all = values();
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      g.into(seen);
      g.use(program.seen, all);
      g.cover();
      seen.settle();
      gl.enable(gl.DEPTH_TEST);
      around.look(state.ball.slice(0, 3), whole, (to, view) =>
        pieces(to, all, view.matrix, view.eye, { ball: false }),
      );
      // the varnish sees everything upside down
      pieces(mirror, all, flipped(matrix), [eye[0], -eye[1], eye[2]]);
      mirror.settle();
      pieces(main, all, matrix, eye, { focus: shot.focus, signs });
      g.use(program.wood, { ...all, eyes: matrix, eye, mirror: mirror.t, screen: [main.w, main.h] });
      gl.bindVertexArray(g.empty);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.DEPTH_TEST);
      main.settle();
      film.develop(main.t, shot);
    },
  };
}
