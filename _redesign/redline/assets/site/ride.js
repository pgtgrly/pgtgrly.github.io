/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Between the page and the flight. However wildly somebody scrolls, we never fly faster than SPEED, it gets darker while we do, and the light comes back slowly: that is what keeps a fast scroll from being a row of flashes. Whoever jumps far is taken there in the dark.
const SPEED = 0.8; // stops a second, at most
const FOLLOWS = 7; // how closely the flight keeps to the page, a second
const FAR = 1.15; // stops: further than this is a jump
const DIMS = 0.6; // of the light goes at full speed
const FALLS = 0.45; // seconds until it is dark for a jump
const RISES = 1.5; // seconds the light takes to come back
const STEADY = 0.12; // stops a second: slower than this the page has come to rest

export class Ride {
  constructor(u = 0) {
    this.set(u);
  }

  /** Straight there. */
  set(u) {
    this.u = this.was = u;
    this.glow = 1; // how much of its light the picture has
    this.jumps = false;
  }

  /** goal: where the page is. */
  step(dt, goal) {
    const rests = Math.abs(goal - this.was) < STEADY * dt;
    this.was = goal;
    const left = goal - this.u;
    if (Math.abs(left) > FAR) this.jumps = true;
    if (this.jumps) {
      this.glow = Math.max(0, this.glow - dt / FALLS);
      if (this.glow > 0 || !rests) return;
      this.jumps = false;
      this.u = goal;
      return;
    }
    const most = SPEED * dt;
    const on = Math.max(-most, Math.min(most, left * (1 - Math.exp(-FOLLOWS * dt))));
    this.u += on;
    const to = 1 - DIMS * (Math.abs(on) / most);
    if (to < this.glow) this.glow += (to - this.glow) * (1 - Math.exp(-dt * 6));
    else this.glow = Math.min(to, this.glow + dt / RISES);
  }
}
