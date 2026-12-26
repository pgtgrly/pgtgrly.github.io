/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// When another app is asked for, Fetch jumps through the picture: the old one is swept away on the way up, and the new one stays behind on
// the way down. Asked again in between, the dog turns round in the air.
import { live } from '../live.js';
import { every } from '../stage.js';
import { bomb, pictureOf, sweep, pourSlice } from '../stops/picture.js';
import { sound } from '../voice.js';
import { crew, dust } from './crew.js';

const UP = 0.5, // seconds
  DOWN = 0.62;
const jump = { on: false, down: false, h: 0, way: 1, pic: null, app: null, at: 0 };
let seed = 1,
  landed = null;
export const leaping = () => jump.on;
const high = (h) => Math.sin((h * Math.PI) / 2);
// how far the dog's middle goes up, in dots, and how far above or below the middle of the picture it is then, in metres
function heights() {
  const { o, dk } = crew,
    foot = o.dog.z - 3.6 * dk,
    top = o.mark.z - o.mark.r * 0.42;
  return { foot, far: Math.max(1, foot - top) };
}
const where = () => {
  const { foot, far } = heights();
  return (foot - far * high(jump.h) - crew.o.mark.z) * live.U;
};
// done: called when the dog is back on its feet
export function jumpTo(app, way) {
  jump.app = app;
  jump.way = way < 0 ? -1 : 1;
  jump.down = false;
  jump.pic?.tex.dispose();
  jump.pic = null;
  if (!jump.on) {
    jump.on = true;
    jump.h = 0;
    jump.at = where();
    sound.play('bark', { gain: 0.7 });
  }
  sound.play('swish');
  return new Promise((done) => {
    landed?.();
    landed = done;
  });
}
// how the dog holds itself while it jumps. Gives back how far up and how far over it is (in dots), its turn, and which way it looks
export function leap(body, pose) {
  if (!jump.on) {
    body.pose(pose);
    return { up: 0, over: 0, turn: 0, way: 1 };
  }
  const h = high(jump.h);
  body.pose({
    ...pose,
    to: null,
    run: 1,
    step: jump.down ? 0.55 + jump.h * 0.2 : 0.05 + jump.h * 0.25,
    flop: jump.down ? 1 : 0.4,
    wag: jump.down ? 1.2 : -1,
    eyes: jump.down ? 'happy' : 'open',
  });
  return {
    up: heights().far * h,
    over: (Math.min(crew.o.mark.x, crew.o.yard.x1 - 6.8 * crew.dk) - crew.dogX) * h,
    turn: jump.way * (jump.down ? -0.3 : 0.45) * Math.sin(Math.min(1, h * 1.4) * Math.PI * 0.5),
    way: jump.way,
  };
}
every.push((dt) => {
  if (!jump.on) return;
  const R = bomb.r;
  if (!jump.down) {
    jump.h = Math.min(1, jump.h + dt / UP);
    const z = where();
    sweep(z, R);
    if (z < R) dust(bomb.x, bomb.z + z, R * 0.6, 26);
    if (jump.h >= 1) {
      sweep(-R, R);
      jump.down = true;
      jump.pic = jump.app && pictureOf(jump.app);
      jump.at = -R;
      landed?.();
      landed = null;
    }
    return;
  }
  jump.h = Math.max(0, jump.h - dt / DOWN);
  const z = Math.min(R, where());
  if (jump.pic && z > jump.at) for (let i = 0; i < 3; i++) pourSlice(jump.at, z, jump.pic, seed++);
  jump.at = z;
  if (jump.h <= 0) {
    jump.on = false;
    jump.pic?.tex.dispose();
    jump.pic = null;
  }
});
