/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens in the workshop. Botch shows everyone the mask he made of himself, Fetch puts up with being dressed for battle,
// the crests change places when another app is shown, and the fuse on the studio's sign does what fuses do.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { speller, after, before } from '../speller.js';
import { FLOOR, PIN, workshop } from './workshop.js';
import { Spring } from './spring.js';

const LIFT = 420; // how far the rail goes up when its letters are not needed
const FUSE = { reach: 0.7, burn: 1.5, dark: 1.05 }; // seconds: the flame goes to the spark, the spark burns, then nobody can see anything
const GIVEN = 11; // seconds Fetch wears the mask before he takes it back
const HOLD = { study: [0.42, 0.1, 0.05], show: [-0.12, 0.1, 0.08], wear: [0, 0, 0] }; // how he tilts it

export async function studio(flame, x, apps, { calm, air, leaf, play }) {
  const w = await workshop(flame, x, apps),
    { bot, pup, self, hat } = w;
  const up = new Spring({ stiff: 24, loss: 9 }),
    rock = new Spring({ stiff: 60, loss: 3.2 }),
    sway = new Spring({ stiff: 24, loss: 1.6 });
  const jaw = new Spring({ stiff: 90, loss: 10 }),
    later = [],
    here = V(),
    there = new T.Quaternion(),
    local = new T.Matrix4(),
    size = V();
  let holder = 'hands',
    wearing = 0,
    mood = 3,
    act = 'study',
    fuse = -1,
    grown = false,
    shown = 0,
    other = !!apps.length && apps[0] !== speller,
    spread = true,
    hook = 0;
  const soon = (s, f) => later.push([s, f]);
  w.sign.visible = w.rail.visible = !other;
  up.to = other ? 1 : 0;
  up.snap();
  bot.pose('study', { snap: true });
  pup.pose('sit', { snap: true });

  // the mask: between his hands, on his face, or on somebody who did not ask for it
  const grip = V(),
    hand = V();
  function held() {
    if (holder === 'hands') {
      grip.set(0, 0, 0);
      for (const k of ['foreL', 'foreR']) grip.add(bot.joints[k].localToWorld(hand.set(0, -0.3, 0.02)));
      const tilt = HOLD[act] ?? HOLD.study,
        turn = bot.group.rotation.y;
      return {
        at: grip.multiplyScalar(0.5).add(hand.set(Math.sin(turn) * 34, 34, Math.cos(turn) * 34)),
        turn: new T.Quaternion().setFromEuler(new T.Euler(tilt[0], turn + tilt[1], tilt[2], 'YXZ')),
        size: 0.8,
      };
    }
    const on =
        holder === 'bot'
          ? { of: bot, at: [0, 0.6, 0.55], size: 1.06 }
          : { of: pup, at: [0, 0.38, 0.47], size: 0.66 },
      head = on.of.joints.head;
    local.copy(head.matrixWorld).decompose(here, there, size);
    return { at: head.localToWorld(hand.set(...on.at)).clone(), turn: there.clone(), size: on.size };
  }
  const goes = { t: 1, from: V(), turn: new T.Quaternion(), size: 0.8, high: 0 };
  function pass(to, high = 60) {
    if (holder === to) return;
    goes.from.copy(self.group.position);
    goes.turn.copy(self.group.quaternion);
    goes.size = self.group.scale.x;
    goes.t = calm ? 1 : 0;
    goes.high = high;
    holder = to;
  }
  function carry(dt) {
    goes.t = Math.min(1, goes.t + dt / 0.62);
    const to = held(),
      k = smooth(0, 1, goes.t);
    to.at.sub(w.group.position);
    self.group.position
      .lerpVectors(goes.from, to.at, k)
      .add(hand.set(0, Math.sin(k * Math.PI) * goes.high, Math.sin(k * Math.PI) * 90));
    self.group.quaternion.slerpQuaternions(goes.turn, to.turn, k);
    self.group.scale.setScalar(mix(goes.size, to.size, k));
  }

  function wear() {
    if (fuse >= 0) return;
    if (holder === 'bot') {
      pass('hands');
      act = 'show';
      mood = 4;
    } else {
      act = 'wear';
      pass('bot');
      wearing = 5.5;
    }
    play('hello', { pan: -0.2 });
    jaw.to = 6;
    soon(0.5, () => (jaw.to = 0));
  }
  function bark() {
    if (fuse >= 0) return;
    pup.pose('bow').feel('happy');
    play('bark', { pan: 0.3 });
    soon(1.5, () => pup.pose('sit').feel(null));
  }

  const spell = (n, late) => {
    w.place(n);
    w.hung.forEach((t) => {
      if (!t.late) return;
      soon(late ? 0.12 + (t.i - before.length) * 0.16 : 0, () => {
        if (late) t.place.snap();
        t.drop.to = late ? 0 : 1;
        if (late) {
          t.swing.kick(3.4 - t.i * 0.4);
          play('tag', { pitch: 1 + t.i * 0.09, pan: 0.3 });
        }
      });
    });
    grown = late;
  };
  function finish() {
    if (w.hung.length) spell(after.length, true);
    pass('dog', 170);
    act = 'show';
    bot.pose('cheer');
    pup.feel('shut');
    soon(1.9, () => pup.feel(null));
    soon(2.6, () => bot.pose('wave'));
    soon(4.4, () => fuse < 0 && (bot.pose('stand'), (mood = 3)));
    soon(GIVEN, () => holder === 'dog' && fuse < 0 && (pass('hands', 90), (act = 'show')));
  }
  function turn() {
    if (!other || !w.fan) return;
    spread = !spread;
    up.to = spread ? 1 : 0;
    if (calm) up.snap();
    else rock.kick(2.8);
    play(spread ? 'hook' : 'unhook', { pan: 0.2 });
  }
  function light() {
    if (other) return turn();
    if (fuse >= 0) return;
    if (grown) spell(before.length, false);
    if (calm) return finish();
    fuse = 0;
    act = 'study';
    if (holder !== 'hands') pass('hands');
    bot.pose('point');
    pup.pose('stand');
    play('fuse', { wait: FUSE.reach, pan: -0.35 });
  }

  // another app: its crest comes off its peg, the old one goes back on its own
  function change(app) {
    const next = Math.max(
      0,
      w.crests.findIndex((c) => c.app.slug === app?.slug),
    );
    if (next === shown) return;
    shown = next;
    other = app !== speller;
    // Interrupt the fuse at once, even during its blackout. No pending drop of a
    // letter, chime or change in costume can outlive its own app.
    later.length = 0;
    hook = 0;
    fuse = -1;
    jaw.to = 0;
    spread = true;
    if (grown) spell(before.length, false);
    bot.feel(null);
    pup.pose('sit').feel(null);
    w.sign.visible = w.rail.visible = !other;
    if (holder === 'dog') pass('hands', 90);
    act = 'show';
    w.crests.forEach((c, i) => (c.on.to = i === next ? 1 : 0));
    up.to = other ? 1 : 0;
    if (calm) {
      w.crests.forEach((c) => c.on.snap());
      up.snap();
    } else {
      play('unhook', { pan: 0.1 });
      hook = 0.52; // when it reaches the helmet
    }
  }

  const tip = w.tip.clone().add(w.group.position),
    pin = V(),
    arc = V();
  return {
    ...w,
    wear,
    bark,
    light,
    change,
    tip,
    // 0 when the flame is its own master; otherwise where it has to be, and how bright (1 is as usual)
    get lead() {
      if (fuse < 0) return null;
      const lit = fuse - FUSE.reach - FUSE.burn;
      return {
        at: fuse < FUSE.reach + FUSE.burn ? tip : null,
        bright:
          lit < 0
            ? 1
            : lit < 0.1
              ? 1 + lit * 30
              : lit < FUSE.dark
                ? 0
                : smooth(FUSE.dark, FUSE.dark + 0.5, lit),
      };
    },
    points: [
      {
        radius: 150,
        where: () => bot.group.localToWorld(V(0, 1.15, 0.2)),
        hit: wear,
        near: (on) => bot.feel(on ? 'happy' : null),
      },
      {
        radius: 125,
        where: () => pup.group.localToWorld(V(0, 0.9, 0.3)),
        hit: bark,
        near: (on) => holder !== 'dog' && pup.feel(on ? 'happy' : null),
      },
      {
        radius: 105,
        where: () =>
          other ? w.crests[shown].mesh.localToWorld(V(0, 92, 0)) : w.sign.localToWorld(V(0, 105, 0)),
        hit: light,
        near: (on) => on && sway.kick(0.4),
      },
      ...w.hung.map((t) => ({
        active: () => !other && t.group.visible,
        radius: 52,
        where: () => t.group.localToWorld(V(0, -155, 0)),
        hit: () => (t.swing.kick(5), play('tag', { pitch: 1 + (t.i ?? 7) * 0.09 })),
        near: (on) => on && t.swing.kick(1.4),
      })),
    ],
    say(on) {
      jaw.to = on ? 4 : 0;
    },
    tick(dt, t, eye) {
      for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) <= 0) later.splice(i, 1)[0][1]();
      if (hook > 0 && (hook -= dt) <= 0) {
        rock.kick(1.8);
        play('hook', { pan: 0.1 });
        pup.feel('happy');
        soon(0.98, () => pup.feel(null));
      }
      if (fuse >= 0) {
        const was = fuse;
        fuse += dt;
        const bang = FUSE.reach + FUSE.burn;
        if (fuse > FUSE.reach && fuse < bang && Math.random() < dt * 40)
          air.puff(tip, V(0, 60, 30), { size: 22, much: 1.6, spread: 60 });
        if (was < bang && fuse >= bang) {
          leaf.burst(tip.clone().add(V(0, 0, 30)));
          for (let i = 0; i < 16; i++)
            air.puff(tip, V((Math.random() - 0.5) * 420, (Math.random() - 0.3) * 300, 160), {
              size: 170,
              much: 1.2,
            });
          play('bang', { pan: -0.2 });
          sway.kick(7);
          rock.kick(2.4);
          w.hung.forEach((g) => g.swing.kick(2 + Math.random() * 3));
          pup.pose('bow').feel('shut');
          bot.feel('shut');
        }
        if (was < bang + FUSE.dark && fuse >= bang + FUSE.dark) {
          bot.feel(null);
          finish();
          soon(0.4, () => pup.pose('sit'));
        }
        if (fuse > bang + FUSE.dark + 0.7) fuse = -1;
      } else {
        // he can't leave it alone: a look at it, then a look at you
        wearing -= dt;
        mood -= dt;
        if (holder === 'bot' && wearing < 0) {
          pass('hands');
          act = 'show';
          mood = 3.5;
        } else if (holder === 'hands' && mood < 0) {
          act = act === 'study' ? 'show' : 'study';
          mood = act === 'study' ? 5 : 3.4;
        }
        if (holder !== 'dog') bot.pose(act);
      }
      const side = (p) => clamp((eye.x - p.group.position.x - x) / 700, -0.8, 0.8);
      bot.look(
        act === 'study' && holder === 'hands' ? 0 : side(bot),
        clamp((eye.y - FLOOR - 250) / 900, -0.3, 0.4),
      );
      pup.look(clamp(side(pup) + 0.55, -0.8, 0.9), 0.1);
      bot.tick(dt);
      pup.tick(dt);
      bot.group.updateMatrixWorld(true);
      pup.group.updateMatrixWorld(true);
      carry(dt);
      self.open(Math.max(0, jaw.tick(dt)));
      // what hangs, hangs
      w.sign.rotation.z = sway.tick(dt) * 0.12 + Math.sin(t * 0.6) * 0.004;
      w.star.scale.setScalar(1);
      const open = clamp(up.tick(dt));
      if (w.fan) {
        w.fan.visible = other && open > 0.01;
        w.fan.scale.set(open, Math.sqrt(open), 1);
      }
      for (const g of w.hung) {
        const high = g.drop.tick(dt);
        g.group.position.x = g.place.tick(dt);
        g.group.position.y = w.railAt + high * LIFT;
        g.group.visible = high < 0.98;
        g.group.rotation.set(
          Math.sin(t * 0.9 + g.group.position.x) * 0.012,
          0,
          g.swing.tick(dt) * 0.09 + Math.sin(t * 0.7 + g.group.position.x * 0.01) * 0.008,
        );
      }
      hat.rotation.set(rock.tick(dt) * 0.06, 0.03, rock.at * 0.05);
      hat.updateMatrixWorld(true);
      hat
        .localToWorld(pin.set(PIN.x - hat.position.x, PIN.y - hat.position.y, PIN.z - hat.position.z))
        .sub(w.group.position);
      for (const c of w.crests) {
        const active = c === w.crests[shown];
        const k = clamp(c.on.tick(dt), 0, 1.04),
          out = Math.sin(clamp(k) * Math.PI);
        // Put the other emblems back on their pegs. Retire the word
        // game's letter along with its tags when another app is selected.
        c.mesh.visible = active || (c.app !== speller && k < 0.45);
        if (!c.mesh.visible) continue;
        arc.lerpVectors(c.home, pin, k);
        const swing = calm || !active ? 0 : Math.sin(t * 1.36),
          tilt = c.app.motion === 'orbit' ? 0.105 : c.app.motion === 'attract' ? 0.026 : 0.055;
        // from the peg it comes forward first and then down onto the helmet
        c.mesh.position.set(arc.x, arc.y + out * 96 - (1 - k) * 88, arc.z + out * 120);
        c.mesh.rotation.set(
          -out * 0.5 + (k > 0.5 ? hat.rotation.x : 0) - 0.05,
          out * 0.7 + swing * tilt,
          hat.rotation.z * k + swing * tilt * 0.45 + (1 - k) * Math.sin(t * 0.5 + c.home.x) * 0.02,
        );
        c.mesh.scale.setScalar(mix(0.52, other ? 1.47 : 1.14, k));
      }
    },
  };
}
