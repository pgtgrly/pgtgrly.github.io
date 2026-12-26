/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot at his typewriter, and the dog who comes to wherever your pointer is.
import { GOLD, MAIN, SHELL, TEAL } from './sheet.js';

const TYPING = [
  ['     !        ', '   [o o]   __ ', '  /|___|\\_|::|', '    | |  /====\\'],
  ['     !        ', '   [o o]   __ ', '  /|___|-_|::|', '    | |  /====\\'],
];
const SITTING = ['      !', ' __ [ o]', '(__\\|_|', ' || ||'];
const BLINK = ['      !', ' __ [ -]', '(__\\|_|', ' || ||'];
const RUNNING = [
  ['       !', '\\____[ o]', ' |___|  ', ' /  \\ \\'],
  ['       !', '/____[ o]', ' |___|  ', '  \\\\ //'],
];
const TURNED = { '/': '\\', '\\': '/', '(': ')', ')': '(', '[': ']', ']': '[' };
const WIDE = 9;
const QUICK = 34; // signs a second
const HOP = 0.7;

const mirrored = (lines) =>
  lines.map((line) =>
    [...line.padEnd(WIDE)]
      .reverse()
      .map((sign) => TURNED[sign] ?? sign)
      .join(''),
  );
const eyes = (ink) => (sign) => (sign === 'o' || sign === '!' ? GOLD : ink);

export class Pair {
  at = 30;
  want = 30;
  way = 1;
  hopped = -9;
  // where a pointer is, in signs
  come(x, cols) {
    this.want = Math.max(1, Math.min(cols - WIDE - 3, x - WIDE / 2));
  }
  hop(t) {
    this.hopped = t;
  }
  tick(dt) {
    const far = this.want - this.at;
    this.goes = Math.abs(far) > 1.5;
    if (!this.goes) return;
    this.way = Math.sign(far);
    this.at += this.way * Math.min(Math.abs(far), dt * QUICK);
  }
  // where the robot has his desk
  yard(sheet) {
    const from = Math.round(sheet.cols * 0.62);
    return [from - 2, from + TYPING[0][0].length + 1];
  }
  draw(sheet, t) {
    const desk = this.yard(sheet)[0] + 2;
    const foot = Math.min(sheet.ground(desk + 5), sheet.ground(desk + 11)) + 1;
    const lines = TYPING[Math.floor(t * 5) % 2];
    sheet.wipe(desk, foot - lines.length - 1, lines[0].length, lines.length);
    lines.forEach((line, j) =>
      sheet.stamp(desk, foot - lines.length + j, [line], (sign, i) => (i > 8 ? MAIN : eyes(SHELL)(sign))),
    );
    const since = t - this.hopped;
    const up = since < HOP ? Math.round(Math.sin((since / HOP) * Math.PI) * 4) : 0;
    const x = Math.round(this.at);
    const y = Math.max(sheet.ground(x + 2), sheet.ground(x + 6)) + 1 - up;
    let dog = this.goes ? RUNNING[Math.floor(t * 8) % 2] : Math.sin(t * 0.9) > 0.93 ? BLINK : SITTING;
    if (this.way < 0) dog = mirrored(dog);
    sheet.wipe(x - 1, y - dog.length, WIDE + 2, dog.length - 1);
    sheet.stamp(x, y - dog.length, dog, eyes(TEAL));
    if (since < 1.4) sheet.stamp(x + 3, y - dog.length - 1, ['wuf'], SHELL);
  }
}
