/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the studio's two feel about what goes on around them, and where they look.
import { smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { state } from './state.js';
import { mouse } from './view.js';
import { FACE } from './robot.js';

const TEA = 11; // seconds from one sip to the next

export function mood(p, robo, hound) {
  p.each((f, dt) => {
    p.when += dt;
    const after = p.state === 'gone' ? p.when : 9,
      look = state.held ? [0, 0] : [mouse.sx, mouse.sy];
    robo.down = after < 1.9;
    hound.down = after < 1.75;
    hound.peek = after > 1.05 ? 0.38 : 0;
    for (const o of [robo, hound]) o.look = look;
    robo.face =
      p.state === 'lit' || after < 2.6
        ? FACE.ouch
        : p.wait > 0.6 || p.pull > 0.4 || apps.at || robo.glad > 0
          ? FACE.glad
          : FACE.calm;
    robo.glad = Math.max(0, (robo.glad ?? 0) - dt);
    // a sip of tea now and then
    const sip =
      p.state === 'whole' && p.pull < 0.1
        ? smooth(0.72, 0.8, (p.t / TEA) % 1) * (1 - smooth(0.92, 0.99, (p.t / TEA) % 1))
        : 0;
    robo.sip += (sip - robo.sip) * Math.min(1, dt * 9);
    // he tugs while the strip is moving, and now and then to show that it does
    const pulls = p.goals.wait != null || (p.tugs ?? 0) > 0;
    p.tugs = Math.max(0, (p.tugs ?? 0) - dt);
    const hint = !p.used && !p.waited ? Math.max(0, Math.sin(p.t * 1.9)) ** 4 * 0.6 : 0;
    hound.tug += (Math.max(pulls ? 1 : 0, hint) - hound.tug) * Math.min(1, dt * 10);
  });
  for (const o of [robo, hound]) p.each((f, dt) => o.step(f, dt));
}
