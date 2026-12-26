/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stop: Botch and Fetch, the letters of the word game, and the bomb that comes with them.
//
// CHANGE FIRST: what the two of them look like here and what they do. shapes('robot', 'mug', time) in kit/mascot-flat.js
// gives you their parts as outlines, to draw your own way. They should be busy with something, and look up when pressed.
import { draw } from './kit/mascot-flat.js';
import { tiles } from './words.js';
import { COLOUR } from './colours.js';

const FUSE = 1.1, // seconds until the bang
  SHOW = 5; // seconds until all is as it was

export class Crew {
  time = 0;
  since = Infinity; // seconds since somebody lit the fuse
  out = tiles.map((tile) => (tile.late ? 0 : 1)); // how far each letter has come out

  bang() {
    if (this.since > SHOW) this.since = 0;
  }
  // another app is shown: a short cheer for it
  greet() {
    if (this.since > SHOW) this.since = SHOW - 1;
  }
  tick(dt) {
    this.time += dt;
    this.since += dt;
    this.glad = this.since > FUSE && this.since < SHOW;
    this.out = this.out.map(
      (o, i) => o + ((this.glad || !tiles[i].late ? 1 : 0) - o) * (1 - Math.exp(-dt * 8)),
    );
  }
  draw(c, box) {
    const h = Math.min(box.h * 0.5, box.w * 0.46), // how tall Botch is
      x = box.x + box.w / 2 + h * 0.2,
      floor = box.y + box.h * 0.66;
    draw(c, 'robot', {
      x: x - h * 0.42,
      y: floor,
      height: h,
      pose: this.glad ? 'cheer' : 'wave',
      time: this.time,
    });
    draw(c, 'fetch', {
      x: x + h * 0.45,
      y: floor,
      height: h * 0.62,
      pose: this.glad ? 'bow' : 'sit',
      time: this.time,
    });
    this.bomb(c, x - h * 1.05, floor - h * 0.14, h * 0.17);
    this.letters(c, x - h * 0.1, floor + h * 0.28, h);
  }
  bomb(c, x, y, r) {
    if (this.glad) return;
    const lit = this.since < FUSE,
      size = r * (lit ? 1 + 0.1 * Math.sin(this.since * 30) : 1);
    c.fillStyle = c.strokeStyle = COLOUR.dark;
    c.lineWidth = r * 0.16;
    c.beginPath();
    c.arc(x, y, size, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(x + r * 1.1, y - r * 0.9, r * 0.6, 3.2, 5);
    c.stroke();
    if (!lit) return;
    c.fillStyle = COLOUR.red;
    c.beginPath();
    c.arc(x + r * 1.3, y - r * 1.5, r * (0.2 + 0.1 * Math.sin(this.since * 50)), 0, 7);
    c.fill();
  }
  // The letters come from words.js, never from here: next year it may be another game, or none.
  letters(c, x, y, h) {
    const many = this.out.reduce((a, b) => a + b, 0),
      size = Math.min(h * 0.27, (h * 1.9) / (many * 1.12)), // a long word gets smaller letters
      wide = many * size * 1.12;
    let left = x - wide / 2;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    tiles.forEach(({ letter, i }) => {
      const s = size * this.out[i];
      if (s < 1) return;
      const jump = this.glad
        ? Math.max(0, Math.sin((this.since - FUSE) * 4 - i * 0.4)) *
          size *
          0.5 *
          Math.exp(-(this.since - FUSE))
        : 0;
      c.fillStyle = COLOUR.paper;
      c.fillRect(left, y - s / 2 - jump, s, s);
      c.fillStyle = COLOUR.dark;
      c.font = `700 ${s * 0.66}px 'Schibsted Grotesk', sans-serif`;
      c.fillText(letter, left + s / 2, y + s * 0.04 - jump);
      left += s * 1.12;
    });
  }
}
