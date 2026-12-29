/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch at work: he fetches a light for the bomb, thinks better of it, and afterwards brings back what he finds.
import { TALL } from '../cast/fetch.js';
import { spark } from './common.js';

const PACE = 5.2, // units a second, flat out
  WAITS = 4.6, // seconds he can sit still before he has an idea
  LEAP = 0.95, // seconds in the air
  NEAR = 0.12;

export class Errand {
  constructor(fetch) {
    this.fetch = fetch;
    this.does = 'home';
    this.air = -1; // how long he has been in the air, or -1
  }
  /** places: { home, hides, left, right } across the stage. */
  lay(places, floor) {
    this.at = places;
    this.ground = floor + (TALL / 100) * this.fetch.scale;
  }
  turnTo(does, carry = null) {
    this.does = does;
    this.fetch.carry(carry);
  }
  /** The visitor has called him: he goes at once. */
  called() {
    if (this.does === 'home') this.turnTo('out');
  }
  /** bomb: null while another app has the stage. look: how far up he looks. */
  step(w, dt, bomb, look = 0) {
    const F = this.fetch,
      k = F.scale;
    if (!bomb) {
      if (this.does !== 'home') this.turnTo('home');
    } else if (bomb.does !== 'dance' && ['home', 'out', 'back'].includes(this.does)) this.turnTo('hide');
    let to = this.at.home,
      sit = 1;
    const q = bomb?.since(w) ?? 0,
      star = bomb?.fuse;
    switch (this.does) {
      case 'home':
        if (bomb?.does === 'dance' && q > WAITS) this.turnTo('out');
        break;
      case 'out':
        to = this.at.left;
        if (this.there(to)) {
          this.turnTo('back', 'torch');
          w.say('torch', F.x);
        }
        break;
      case 'back':
        to = star[0] - 1.75 * k;
        if (this.there(to, 0.35)) {
          this.does = 'leap';
          this.air = 0;
        }
        break;
      case 'leap':
        to = star[0] - 1.75 * k;
        break;
      case 'hide':
        to = this.at.hides;
        if (bomb.does === 'gone' && q > 1) this.turnTo('search');
        else if (bomb.does === 'dance' && q > 0.5) this.turnTo('home');
        break;
      case 'search':
        to = this.at.right;
        if (this.there(to)) this.turnTo('bring', 'shoe');
        break;
      case 'bring':
        to = this.at.home;
        if (bomb.does === 'dance' || q > 5) {
          this.turnTo('home');
          F.glee = 1;
        }
        break;
    }
    let up = 0;
    if (this.does === 'leap' && !F.held) {
      const was = this.air;
      this.air += dt / LEAP;
      up = 4 * this.air * (1 - this.air) * Math.max(0.6, star[1] - 1.15 * k - this.ground);
      if (was < 0.5 && this.air >= 0.5) {
        const [x, y] = F.mouth;
        spark(w, x, y, 26, 2.4);
        bomb.light(w);
      }
      if (this.air >= 1) this.turnTo('hide');
    }
    if (w.placing && !F.held) {
      F.x = to;
      F.y = this.ground + up;
    } else if (!F.held) {
      const reach = PACE * Math.max(0.55, k) * dt;
      F.x += Math.max(-reach, Math.min(reach, to - F.x));
      F.y += (this.ground + up - F.y) * Math.min(1, dt * (up ? 30 : 12));
    }
    if (this.does === 'back' || this.does === 'leap') {
      const [x, y] = F.mouth;
      spark(w, x, y, 1, 0.7, { up: 0.8, life: 0.45, size: 0.07, g: -1 });
    }
    const flying = this.does === 'leap' ? Math.min(1, up) : 0;
    if (this.does === 'home' && this.there(to) && !F.held) F.turnTo = 0;
    F.live(dt, w.t, { sit, air: flying, look, wag: this.does === 'hide' ? 0.2 : 1 });
  }
  there(x, slack = NEAR) {
    return Math.abs(this.fetch.x - x) < slack;
  }
}
