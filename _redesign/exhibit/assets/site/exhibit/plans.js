// Who stands where, hall by hall, and what each of them does when you move, and when you do not.
import { Q } from './players.js';
import { flat, hold, point, easy } from './company.js';
import { clamp, mix, smooth } from './clay.js';
const X = Q.xyz, BORED = { sexton: 13, vane: 17, wick: 21, loden: 25, onion: 30, pip: 36, moss: 45 };
export const ORDER = ['pip', 'loden', 'onion', 'vane', 'moss', 'sexton', 'wick'];

// the great hall. `c` is the company: c.t the time, c.you where you are, c.keen how much you have been moving
const NEAR = {
  moss: () => ({ at: [-1.36, -.12, -1.0], yaw: .50, lean: .16, head: [.02, .06, .05], arms: [null, flat(-.84, 1.315, .16)] }),
  onion: () => ({ at: [-.56, .0, -.52], yaw: .20, lean: .08, head: [.02, .02, .12], arms: [null, point([-.80, 1.42, -.17], X(.75, .25, .12))] }),
  loden: () => ({ at: [-.10, .06, -1.12], yaw: .0, lean: .22, tilt: -.05, head: [-.06, 0, .08] }),
  pip: c => { const x = c.pipX ?? 0, k = c.pressed ?? 1; return { at: [.12 + x, .75, -.43 + .052 * k], yaw: -.02 - x * .2, lean: .035 * k, head: [-.02, -.1 * x, .05 + x * .1], arms: [flat(.355 + x * .9, 1.60, -.24), c.reply > 0 ? { to: [-.095 + x * .9, 1.60, -.05 - .06 * Math.abs(Math.sin(c.reply * 9))], q: X(-.2, 0, .2), pole: [.6, -1, -.2], curl: [.9, 1.3, 1.4, 1.4], splay: 0 } : flat(-.095 + x * .9, 1.615, .22)], turn: .1 }; },
  vane: () => ({ at: [.72, -.24, -.95], yaw: -.30, lean: .16, neck: [.42, 0, .06], head: [-.50, .06, .12], ears: .42, arms: [easy([.84, 1.58, -.36], X(.25, -.5, -.25), [.7, -1, -.1]), null] }),
  sexton: c => ({ at: [1.50, -.06, -1.34], yaw: -.46, lean: .05, head: [.02, .06, .06], arms: [hold([1.30, 1.40, -.66], X(.2, -.9, .5), 1.1), hold([1.13, 2.02, -1.22], X(.1, .5, 0), 1.1)] }),
  wick: () => ({ at: [1.06, .40, -1.62], yaw: -.25, lean: .03, hop: .16, head: [.05, 0, 0] }),
};
const phone = { pip: c => { const p = NEAR.pip(c), d = -.12; p.at[0] += d; for (const a of p.arms) a.to[0] += d; return p; }, onion: () => ({ ...NEAR.onion(), at: [-.40, -.10, -.86], yaw: .30, arms: null }), loden: () => ({ ...NEAR.loden(), at: [-.10, .16, -.93] }), vane: () => ({ ...NEAR.vane(), at: [.56, .06, -1.32], neck: [.36, 0, 0], ears: .5, arms: null }) };
const LEAVE = { moss: [-3.4, -7.5], onion: [-2.4, -9], loden: [-1.2, -11], pip: [-1.7, -8.6], vane: [2.6, -9.5], sexton: [3.6, -7], wick: [1.6, -13] };
function restless(name, idle, g, s, c) { // interest goes in steps: a look aside, a step back, gone
  const t = BORED[name] ?? 20; if (idle < t) return g; if (idle < t + 4) { const by = c.all[(c.all.indexOf(s) + 1) % c.all.length]; return { ...g, at: [g.at[0] * 1.06, name === 'pip' ? .55 : g.at[1], g.at[2] - .30], yaw: (g.yaw || 0) * .4 + (g.at[0] < 0 ? -.5 : .5), lean: .02, neck: [.1, 0, 0], head: [0, 0, 0], arms: null, mind: by?.name, lids: .85 }; }
  const [x, z] = LEAVE[name] || [0, -9], back = idle > t + 9 ? 0 : 1; return { at: [x, 0, z], yaw: back ? Math.PI * (x < 0 ? -.86 : .86) : x < 0 ? -1.2 : 1.2, lean: .03, arms: null, gaze: [x * 1.6, 1.4, z - 2], stare: true, slow: 1.5 };
}
function nave(name, idle, s, c) {
  const small = c.phone, f = small && phone[name] || NEAR[name]; if (!f) return null; if (small && (name === 'moss' || name === 'sexton' || name === 'wick')) return { at: [name === 'moss' ? -3 : 3, 0, -9], yaw: 1 };
  let g = f(c); const y = c.you, k = c.keen; g.at = [g.at[0] + y[0] * (name === 'pip' ? 0 : .10), g.at[1], g.at[2] + (name === 'pip' ? 0 : .10 * (k - .55))]; g.lean = (g.lean || 0) + .07 * (k - .55);
  // two of them have something to say to each other, every so often
  const w = (c.t + 9) % 23; if (w < 4.4 && idle < 12 && !c.fixed) { if (name === 'vane') g = { ...g, at: [g.at[0] - .06, g.at[1], g.at[2]], mind: 'loden', neck: [.40, 0, .22], head: [-.45, -.45, .22], arms: [null, easy([.33, 1.86, -.62], X(.1, .9, .4), [-.6, -1, 0])] }; if (name === 'loden') g = { ...g, mind: w > .6 ? 'vane' : null, head: [-.02, .28, -.10], nod: w > 2.2 ? 1 : 0 }; }
  if (name === 'sexton') { s.tap = [clamp(mix(1.05, y[0], .55), .55, 1.1), clamp(mix(1.9, y[1], .4), 1.72, 2.1), -.012 - .05 * Math.max(0, Math.sin(c.t * 7) * Math.sin(c.t * .8))]; s.sign = [.10 + .10 * Math.sin(c.t * .7), .05 + .05 * Math.sin(c.t * .9 + 1)]; }
  if (name === 'moss' && k > .8 && Math.sin(c.t * .5) > .3) g.arms = [null, flat(-.84, 1.315 + .03 * Math.sin(c.t * 9), .16 + .22 * Math.sin(c.t * 9), -.06)]; // a wave
  return c.fixed ? g : restless(name, idle, g, s, c);
}
// the small one follows you along the glass, a hop at a time, and leaves a mark each time
export function press(c, dt, mark) { const want = c.phone ? clamp(c.you[0] * .25, -.08, .08) : clamp(c.you[0] * .42, -.34, .30); c.pipX ??= 0; c.pressed ??= 1; c.hold ??= 0; c.hold -= dt; if (c.pressed && Math.abs(want - c.pipX) > .11 && c.hold < 0) { c.pressed = 0; c.hold = .42; mark(); } else if (!c.pressed) { if (c.hold < .30) c.pipX = c.pipX + (want - c.pipX) * (1 - Math.exp(-dt * 12)); if (c.hold < 0) { c.pressed = 1; c.hold = .9; } } }

// a room where each of them has one place. Some have a second one to go to when you do not move
const stand = (spots, small) => (name, idle, s, c) => { const f = (c.phone && small || spots)[name]; if (!f) return null; let g = f(c, s); if (c.fixed || idle < (BORED[name] ?? 20)) return g; const t = idle - (BORED[name] ?? 20), side = g.at[0] < .7 ? -.4 : .5; return t < 5 ? { ...g, mind: c.all[(c.all.indexOf(s) + 2) % c.all.length]?.name, yaw: (g.yaw || 0) + side * .5, lean: 0 } : { ...g, at: [g.at[0] * 1.15 + side * .2, g.at[1], g.at[2] - .7], yaw: (g.yaw || 0) + side * 4, arms: null, gaze: [side * 4, 1.5, -5], stare: true, slow: 1.4 }; };
const lift = (g, x, y = 0, z = 0) => ({ ...g, at: [g.at[0] + x, g.at[1] + y, g.at[2] + z] });
// iron and glass: the guide explains the bones, a big one lifts a small one, somebody takes notes
const iron = {
  sexton: (c, s) => { s.tap = [.62 + .12 * Math.sin(c.t * .9), 3.3 + .08 * Math.sin(c.t * 2.2), -2.9]; s.sign = null; return { at: [1.52, -.20, -1.52], yaw: -.55, lean: -.02, head: [-.05, .10, .05], arms: [null, hold([1.02, 2.30, -1.30], X(.2, -.9, .5), 1.1)] }; },
  loden: (c, s) => { const w = Math.sin(c.t * .55) > .1; return { at: [.20, -.62, -1.30], yaw: .22, lean: .06, head: w ? [.22, .05, .04] : [.02, .05, .08], arms: [hold([.36, 1.17, -.80], X(-.35, -.2, .25), .7), easy([.13, 1.20 + (w ? .012 * Math.sin(c.t * 14) : 0), -.74], X(-.2, .4, .9), [-.6, -1, .1])], gaze: w ? [.36, 1.36, -.70] : null, notes: true }; },
  moss: () => ({ at: [.86, -.60, -1.22], yaw: -.08, lean: .03, arms: [easy([1.06, 1.06, -.72], X(.2, -.4, .7)), easy([.60, 1.06, -.72], X(.2, .4, -.7))] }),
  pip: c => ({ at: [.83, .52 + .02 * Math.sin(c.t * 3), -.84], yaw: -.10, lean: .06, head: [.02, 0, .06], arms: [easy([1.06, 1.66 + .03 * Math.sin(c.t * 7), -.60], X(-.1, 0, -.5)), null], ears: .1 }),
};
// the green room: they came for the moths, and then they saw you
const green = {
  onion: () => ({ at: [.66, -.40, -1.10], yaw: -.05, lean: .05, head: [.02, 0, .06], arms: [null, easy([.42, 1.36, -.72], X(.3, .3, .2))] }),
  vane: c => ({ at: [1.62, -.62, -1.50], yaw: -.95, lean: .05, neck: [.30, .15, .12], head: [-.28, .22, .04] }),
  wick: () => ({ at: [.02, -.42, -1.95], yaw: .30, lean: .02, head: [.02, .06, .04] }),
};
// the round room: the small one is on the wrong side of the rope
const round = {
  pip: (c, s) => { const near = Math.sin(c.t * .6) > -.2; return { at: [.28, 0, -2.75], yaw: near ? .9 : .35, lean: .05, head: near ? [-.25, .35, 0] : [0, -.1, .05], arms: [easy([.66, 1.30, -2.9], X(-.4, .8, -.6)), null], gaze: near ? [1.55, 2.86, -4.2] : null }; },
  sexton: (c, s) => { s.tap = [1.02, 2.12, -1.25]; return { at: [1.58, -.90, -1.35], yaw: -.75, lean: .06, head: [.02, -.25, -.06], arms: [null, null], gaze: Math.sin(c.t * .5) > .2 ? null : [.28, 1.2, -2.7] }; },
  wick: () => ({ at: [.86, -.93, -1.3], yaw: -.10, lean: .04, head: [0, 0, .05], hop: .10 }),
};
// the storeroom: the last look in, through what is left of the opening
const last = {
  loden: c => { const g = c.gap.slot, y = 1.62 + ((g[0] + g[1]) / 2 - 1.62) * 1.40; return { at: [c.half[0] * .66, y - 2.50, -.62], yaw: -.10, head: [.04, 0, .03], turn: .1 }; },
  pip: c => { const g = c.gap.slot, y = 1.62 + ((g[0] + g[1]) / 2 - 1.62) * 1.32; return { at: [c.half[0] * .16, y - 1.085, -.46], yaw: .06, head: [.02, 0, .06], turn: .1 }; },
  onion: c => { const h = c.gap.hole; return { at: [h[0] * 1.30, 1.62 + (h[1] - 1.62) * 1.30 - 1.755, -.44 - .12], head: [0, 0, 0], turn: 0, lids: 1.2, stare: true }; },
  moss: () => ({ at: [-3, 0, -6], yaw: .4 }),
};
const shutBy = c => c.at > 3.74, store = { sexton: (c, s) => { s.tap = null; return { at: [1.35, -.35, -1.5], yaw: -.5, head: [.05, 0, 0] }; }, pip: () => ({ at: [.62, .30, -.95], yaw: -.05, lean: .04, arms: [easy([.86, 1.45, -.66], X(-.1, 0, -.5)), null] }), onion: () => ({ at: [.98, -.35, -1.45], yaw: -.15 }), loden: () => ({ at: [.30, -.45, -1.6], yaw: .1 }) };
const small = {
  iron: { loden: (c, s) => lift(iron.loden(c, s), -.60, .50, -.1), moss: () => ({ ...lift(iron.moss(), -.60, .66, -.1), arms: [easy([.46, 1.72, -.82], X(.2, -.4, .7)), easy([.02, 1.72, -.82], X(.2, .4, -.7))] }), pip: c => ({ ...lift(iron.pip(c), -.59, .66, -.1), arms: [easy([.47, 2.32 + .03 * Math.sin(c.t * 7), -.70], X(-.1, 0, -.5)), null] }) },
  green: { onion: () => ({ ...lift(green.onion(), -.72, .80), arms: null }), vane: c => lift(green.vane(c), -1.06, .80) },
  round: { pip: (c, s) => lift(round.pip(c, s), -.66, 1.25), wick: () => ({ at: [.28, -.12, -1.2], yaw: -.10, lean: .04, hop: .1 }) } };
const inside = stand(last), before = stand(store);
export const PLANS = [nave, stand(iron, small.iron), stand(green, small.green), stand(round, small.round), (n, idle, s, c) => shutBy(c) ? inside(n, 0, s, c) : before(n, idle, s, c)];
