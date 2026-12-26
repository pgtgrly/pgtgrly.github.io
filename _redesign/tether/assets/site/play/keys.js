/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two hands on the keys, or a thumb on the glass, turned into what a body wants.
// Arrows and WASD both steer the same one, until two people press both at once: then each gets one of the two.
const SETS = {
  arrows: {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    Space: 'jump',
    Enter: 'swap',
    ShiftRight: 'swap',
  },
  letters: {
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
    KeyF: 'jump',
    KeyQ: 'swap',
    KeyE: 'swap',
  },
};
const LEAVES = 14; // seconds of quiet after which the second player has gone
const TYPES = 'input, textarea, select, .apps-nav'; // where arrow keys mean something else
const PRESSES = 'a, button, summary'; // where Enter and the space bar do
const WAKES = ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyQ', 'KeyE', 'Enter']; // the others go on scrolling the page until then
const DEAD = 0.28; // how far a stick must be pushed to count

const none = () => ({ left: false, right: false, up: false, down: false, jump: false, pull: false });

export class Keys {
  /** `wake()` is asked when somebody seems to want to play; false means not now. */
  constructor(wake, target = window) {
    this.wake = wake;
    this.asleep = true;
    this.held = { arrows: none(), letters: none() };
    this.last = { arrows: -99, letters: -99 };
    this.touch = { ...none(), x: 0 };
    this.pad = { ...none(), x: 0 };
    this.asks = { arrows: false, letters: false, touch: false }; // the key that asked for a jump since the last look, 'jump' or 'up'
    this.swaps = 0;
    this.two = false;
    const on = (e, down) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.(TYPES)) return;
      if (['Enter', 'Space'].includes(e.code) && e.target.closest?.(PRESSES)) return;
      if (this.asleep && (!down || !WAKES.includes(e.code) || !this.wake())) return;
      for (const [set, map] of Object.entries(SETS)) {
        const k = map[e.code];
        if (!k) continue;
        if (down) e.preventDefault();
        if (k === 'swap') {
          if (down && !e.repeat) this.swaps++;
        } else {
          if (down && !e.repeat && (k === 'jump' || (k === 'up' && !this.asks[set]))) this.asks[set] = k;
          this.held[set][k] = down;
        }
        if (down) {
          this.last[set] = performance.now() / 1000;
          const other = set === 'arrows' ? 'letters' : 'arrows';
          if (!this.two && Object.values(this.held[other]).some(Boolean) && !e.repeat && k !== 'swap')
            this.two = true;
        }
      }
    };
    target.addEventListener('keydown', (e) => on(e, true));
    target.addEventListener('keyup', (e) => on(e, false));
    target.addEventListener('blur', () => this.let());
  }

  let() {
    this.held = { arrows: none(), letters: none() };
    this.touch = { ...none(), x: 0 };
    this.pad = { ...none(), x: 0 };
  }

  /** Whether anything is being pressed. */
  get busy() {
    return [this.held.arrows, this.held.letters, this.touch, this.pad].some((h) =>
      Object.values(h).some(Boolean),
    );
  }

  /** A game pad says nothing by itself, so look at it now and then. */
  look() {
    const p = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
    if (!p) return;
    const on = (i) => !!p.buttons[i]?.pressed;
    const x = on(14) ? -1 : on(15) ? 1 : Math.abs(p.axes[0]) > DEAD ? p.axes[0] : 0;
    const now = {
      x,
      left: false,
      right: false,
      jump: on(0),
      up: on(12) || p.axes[1] < -0.6,
      down: on(13) || p.axes[1] > 0.6 || on(2),
      swap: on(3) || on(1),
    };
    if (this.asleep && !((x || now.jump || now.swap) && this.wake())) return;
    if (now.jump && !this.pad.jump) this.asks.arrows = 'jump';
    if (now.swap && !this.pad.swap) this.swaps++;
    this.pad = now;
  }

  /** What the one you steer wants, and what the second player's wants (or null). `hangs` says whose weight is on the lead. */
  read(pair) {
    const now = performance.now() / 1000;
    if (this.two && now - Math.min(this.last.arrows, this.last.letters) > LEAVES) this.two = false;
    const hangs = (name) => pair.taut && !pair[name].ground;
    const me = pair.steers;
    const first = this.two ? [this.held.arrows] : [this.held.arrows, this.held.letters];
    const asks = [this.asks.arrows, this.asks.touch, !this.two && this.asks.letters];
    const want = wish([...first, this.touch, this.pad], asks, hangs(me));
    want.swap = !this.two && this.swaps > 0;
    this.swaps = 0;
    const second = this.two ? wish([this.held.letters], [this.asks.letters], hangs(pair.other(me))) : null;
    this.asks = { arrows: false, letters: false, touch: false };
    return [want, second];
  }
}

/** Standing, down hauls the lead in. Hanging, up climbs it and down lets more of it out. A tap counts even when it was over before anybody looked. */
const wish = (sets, asks, hung) => {
  const any = (k) => sets.some((s) => s[k]);
  const x = sets.find((s) => s.x)?.x ?? 0;
  const press = asks.some((a) => a === 'jump' || (a === 'up' && !hung));
  const jump = press || any('jump') || (!hung && any('up'));
  return {
    move: x || (any('right') ? 1 : 0) - (any('left') ? 1 : 0),
    jump,
    press,
    pull: any('pull') || (hung ? any('up') : any('down')),
    down: hung && any('down'),
  };
};

const STICK = 46; // pixels from where the thumb came down to full speed
const TAP = 12; // pixels: a finger that moved less has tapped
/**
 * Slide on the left, tap on the right; a tap on the other one swaps. `hit(x, y)` says whose picture is under a finger.
 * Up and down belongs to the page: the browser scrolls it and takes the finger away, and `scrolled()` hears of it.
 */
export const touch = (keys, area, { hit, scrolled }) => {
  let stick = null;
  let thumb = null;
  let first = null; // the finger that may want to play
  const slide = (e) => {
    const k = Math.max(-1, Math.min(1, (e.clientX - stick.x) / STICK));
    keys.touch.x = Math.abs(k) < 0.22 ? 0 : k;
  };
  area.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return void hit(e.clientX, e.clientY);
    if (keys.asleep) {
      first = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    if (hit(e.clientX, e.clientY)) return void keys.swaps++;
    if (e.clientX < innerWidth * 0.5 && !stick) stick = { id: e.pointerId, x: e.clientX };
    else if (!thumb) {
      thumb = { id: e.pointerId };
      keys.touch.jump = true;
      keys.asks.touch = 'jump';
    }
  });
  addEventListener('pointermove', (e) => {
    if (stick?.id === e.pointerId) slide(e);
    if (first?.id !== e.pointerId || Math.abs(e.clientX - first.x) < TAP) return;
    if (keys.wake()) stick = { id: e.pointerId, x: first.x };
    first = null;
  });
  for (const end of ['pointerup', 'pointercancel'])
    addEventListener(end, (e) => {
      if (first?.id === e.pointerId) {
        if (end === 'pointerup') keys.wake();
        first = null;
      }
      const mine = stick?.id === e.pointerId || thumb?.id === e.pointerId;
      if (stick?.id === e.pointerId) {
        stick = null;
        keys.touch.x = 0;
      }
      if (thumb?.id === e.pointerId) {
        thumb = null;
        keys.touch.jump = false;
      }
      if (mine && end === 'pointercancel') scrolled();
    });
};

/** A button on the glass that is held down: `pull` or `down`. */
export const holding = (keys, button, what) => {
  button.addEventListener('pointerdown', (e) => {
    button.setPointerCapture(e.pointerId);
    keys.touch[what] = true;
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(end, () => (keys.touch[what] = false));
};
