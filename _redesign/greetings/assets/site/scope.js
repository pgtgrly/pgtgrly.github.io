/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The coin telescope on the lookout. It takes no coins. Drag, or use the arrow keys; Escape lets go.
// Each ticket it prints names something in the town. Hold that in the middle for a moment and the ticket is stamped.
import { V } from './kit/geo.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { height, PADS } from './town/land.js';
import { ISLE, SCOPE } from './town/plan.js';

const EYE = [SCOPE[0], PADS.lookout[3] + SCOPE[1] + 1.36 * SCOPE[3], SCOPE[2] - 0.9],
  noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name })),
  WIDE = 7.5, // degrees from top to bottom, through the glass
  up = (x, h, z) => [x, Math.max(0, height(x, z)) + h, z];
export const TICKETS = [
  ['the lighthouse', up(ISLE[0], 9, ISLE[1])],
  ['three scoops', up(-198.4, 8, 49.5)],
  ['the top of the steeple', up(PADS.church[0], 25, PADS.church[1] + 9)],
  ['the round roof on the pier', [-90, 7, 2]],
  ['a yellow canoe', [22, 0.6, 62]],
  ['the big white screen', up(PADS.drivein[0], 9, PADS.drivein[1] - 24)],
];

export class Scope {
  constructor({ button, panel, ticket }) {
    Object.assign(this, {
      button,
      panel,
      ticket,
      open: 0,
      want: 0,
      yaw: -0.2,
      pitch: -0.05,
      vy: 0,
      vp: 0,
      n: 0,
      held: 0,
      stamped: 0,
    });
    this.keys = new Set();
    button?.addEventListener('click', () => (this.want ? this.shut() : this.look()));
    panel?.querySelector('[data-shut]')?.addEventListener('click', () => this.shut());
    addEventListener('keydown', (e) => {
      if (!this.want) return;
      if (e.key === 'Escape') this.shut();
      else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        this.keys.add(e.key);
      }
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key));
    let from = null;
    addEventListener('pointerdown', (e) => {
      if (this.want && !e.target.closest('a, button')) from = [e.clientX, e.clientY];
    });
    addEventListener('pointermove', (e) => {
      if (!from || !this.want) return;
      const k = ((WIDE * Math.PI) / 180 / innerHeight) * 1.1;
      this.vy = (e.clientX - from[0]) * k * 24;
      this.vp = (e.clientY - from[1]) * k * 24;
      this.turn((e.clientX - from[0]) * k, (e.clientY - from[1]) * k);
      from = [e.clientX, e.clientY];
    });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (from = null));
  }
  look() {
    this.want = 1;
    document.documentElement.classList.add('scoped');
    if (this.panel) this.panel.hidden = false;
    this.write();
    this.button?.setAttribute('aria-expanded', 'true');
    this.panel?.querySelector('[data-shut]')?.focus({ preventScroll: true });
    noise('coin');
    noise('shutter');
  }
  shut() {
    if (!this.want) return;
    this.want = 0;
    document.documentElement.classList.remove('scoped');
    if (this.panel) this.panel.hidden = true;
    this.button?.setAttribute('aria-expanded', 'false');
    this.button?.focus({ preventScroll: true });
    noise('shutter');
  }
  write() {
    if (this.ticket) this.ticket.textContent = `Find ${TICKETS[this.n % TICKETS.length][0]}.`;
  }
  turn(a, b) {
    this.yaw = clamp(this.yaw - a, -1.35, 1.35);
    this.pitch = clamp(this.pitch + b, -0.34, 0.12);
  }
  // where the middle of the glass points: a unit vector
  get way() {
    return V(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    );
  }
  // how far from the middle something is, in radians
  off([x, y, z]) {
    return this.way.angleTo(V(x - EYE[0], y - EYE[1], z - EYE[2]).normalize());
  }
  tick(dt) {
    this.open = mix(this.open, this.want, 1 - Math.exp(-dt * 7));
    if (this.open < 0.003 && !this.want) this.open = 0;
    if (!this.want) return;
    const k = (n) => (this.keys.has(n) ? 1 : 0);
    this.vy += (k('ArrowLeft') - k('ArrowRight')) * dt * 0.7;
    this.vp += (k('ArrowUp') - k('ArrowDown')) * dt * 0.4;
    this.turn(this.vy * dt, this.vp * dt);
    const slow = Math.exp(-dt * 5);
    this.vy *= slow;
    this.vp *= slow;
    if (this.stamped > 0) {
      this.stamped -= dt;
      if (this.stamped <= 0) {
        this.n++;
        this.panel?.classList.remove('found');
        this.write();
      }
      return;
    }
    this.held = this.off(TICKETS[this.n % TICKETS.length][1]) < 0.024 ? this.held + dt : 0;
    if (this.held > 0.7) {
      this.held = 0;
      this.stamped = 2.2;
      this.panel?.classList.add('found');
      noise('stamp');
    }
  }
  // set a camera to the glass. Gives back the place on the ground it looks at
  aim(cam, upright) {
    const d = this.way;
    cam.clearViewOffset();
    cam.position.set(...EYE);
    cam.lookAt(EYE[0] + d.x, EYE[1] + d.y, EYE[2] + d.z);
    cam.fov = mix(upright ? 34 : 26, upright ? WIDE * 1.5 : WIDE, smooth(0, 1, this.open));
    cam.near = 2;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const p = V(...EYE);
    for (let i = 0; i < 90; i++) {
      p.addScaledVector(d, 4);
      if (p.y < Math.max(0, height(p.x, p.z)) + 3) break;
    }
    return p;
  }
}
