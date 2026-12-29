/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamp, the figures and the mechanisms on the table respond to a tap.
import { apps } from './apps.js';
import { find, wood } from './things.js';

const CONTROL = 'a, button, input, select, textarea, summary, .card';
export class Controls {
  constructor(o) {
    Object.assign(this, o);
    this.view = null;
    document.querySelector('.strike')?.addEventListener(
      'click',
      () => {
        this.machine.hit();
        this.redraw();
      },
      { signal: o.signal },
    );
    addEventListener(
      'click',
      (e) => {
        if (!this.view || e.target.closest?.(CONTROL)) return;
        const tap = [e.clientX / innerWidth, e.clientY / innerHeight];
        const gaze = wood(this.view, ...tap, 1);
        if (gaze) {
          this.machine.pair.look = gaze;
          this.machine.pair.watching = 1.6;
        }
        if (Math.abs(this.ride.stay(1) - 0.5) < 0.56) {
          const p = wood(this.view, ...tap);
          if (p) this.machine.search.lead(p[0], p[2]);
        }
        const thing = find(this.view, ...tap);
        if (thing) this.press(thing);
        else this.redraw();
      },
      { signal: o.signal },
    );
  }
  look(view) {
    this.view = view;
  }
  press({ what, i }) {
    const { machine, play } = this;
    const { show, pair } = machine;
    if (what === 'bomb') machine.hit();
    else if (what === 'lantern') return apps.next();
    else if (what === 'pair') {
      pair.poke(i);
      play(['beep', 'bark', 'peep'][i]);
    } else if (what === 'bumper') {
      show.pop(i);
      machine.rings[i] = 1;
      play('pop');
    } else if (what === 'bat') {
      machine.bats[i].up = 0.14;
      play('bat');
    } else if (what === 'ramp') {
      const k = machine.talks.findIndex((t) => t.ramp === i);
      if (k >= 0) machine.chosen = k;
      play('ramp');
    } else if (what === 'target') play('fall');
    else if (what === 'drums') {
      machine.drum = machine.drum.map((_, k) => (k * 5 + 3) % 26);
      play('spin');
    } else play('click');
    this.redraw();
  }
}
