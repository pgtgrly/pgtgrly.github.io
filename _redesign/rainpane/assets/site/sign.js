/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark as a neon sign across the street, and what happens when it shorts out: the light of the whole street sinks, and slowly comes back.
import { draw } from './marks.js';
import { smooth } from './kit/shape.js';
import { now, still } from './page.js';

const SIZE = 320,
  LONG = 7.5; // seconds until everything shines again

export class Sign {
  constructor(gx) {
    this.gx = gx;
    this.at = [0.3, 0.13, 0.19, 0.19]; // direction of sight and size, as the street's pictures want it
    this.gain = 0;
    this.moving = false;
    this.since = LONG;
    this.lamps = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });
    this.paint = this.lamps.getContext('2d');
    this.lit = null;
    this.kick = 0;
    const mark = new Image();
    mark.src = '/assets/site/studio-mark.svg';
    this.ready = mark.decode().then(
      () => {
        this.home = mark;
        if (!this.lit) this.show(null, true);
      },
      () => {},
    );
  }
  // Re-bend the neon on the same sheet of glass. A sleeve of coloured
  // light and a white core glow at different distances through the rain.
  show(app, force = false) {
    if (!force && app === this.lit) return;
    if (app !== this.lit) this.rose = this.repaint = false;
    this.lit = app;
    this.since = LONG;
    this.kick = 1;
    const p = this.paint,
      r = SIZE / 2;
    p.clearRect(0, 0, SIZE, SIZE);
    if (app) {
      const dyes = this.rose
        ? { attract: '#fe9a25', orbit: '#ffa1f5', pour: '#5bffac' }
        : { attract: '#ff453e', orbit: '#ffb329', pour: '#28cefa' };
      const ink = dyes[app.motion] ?? (this.rose ? '#fff56c' : '#f694ff');
      p.save();
      p.shadowColor = ink;
      p.shadowBlur = 17;
      p.fillStyle = ink;
      draw(p, app, r, r, 302);
      p.lineWidth = 5;
      p.strokeStyle = ink;
      const bars = this.rose ? 24 : 12;
      const angle = (Math.PI * 2) / bars;
      for (let i = 0; i < bars; i++) {
        p.beginPath();
        p.arc(r, r, r - 10, i * angle, (i + 0.59) * angle);
        p.stroke();
      }
      p.shadowBlur = 9;
      p.fillStyle = '#fff6d2';
      draw(p, app, r, r, 268);
      p.restore();
    } else if (this.home) p.drawImage(this.home, 8, 8, SIZE - 16, SIZE - 16);
    this.gx.put(this.gx.signT, this.lamps, true);
    this.gx.stale = true;
  }
  // where it hangs, seen through the pane: x, y and radius in pane heights
  place(x, y, r) {
    const [vx, vy, vw, vh] = this.gx.view;
    this.at = [((x / now.A) * 2 - 1) * vw + vx, (1 - y * 2) * vh + vy, r * 2 * vh, r * 2 * vh];
    this.spot = [x, y, r];
    this.gx.stale = true;
  }
  // A knock switches neon tubes, even on a still pane. Repaint only
  // the final state if several taps arrive between frames.
  touch() {
    this.rose = !this.rose;
    this.repaint = true;
  }
  short() {
    this.since = 0;
  }
  step(dt, near) {
    if (this.repaint) {
      this.repaint = false;
      this.show(this.lit, true);
    }
    this.since = Math.min(LONG, this.since + dt);
    this.kick = still ? 0 : this.kick * Math.exp(-dt * 6);
    const s = this.since,
      out = still ? 0 : smooth(0, 0.8, s) * (1 - smooth(2.4, LONG - 1.5, s)),
      own = still ? 1 : 1 - smooth(0.05, 0.6, s) + smooth(4, LONG, s), // its own light goes first and comes back last
      gain = near * own * (1 + this.kick * 0.54);
    now.dark = Math.round(out * 24) / 24; // the street is drawn again at every step of this, so there are not too many
    this.moving = Math.abs(gain - this.gain) > 0.01;
    if (this.moving) this.gain = gain;
  }
}
