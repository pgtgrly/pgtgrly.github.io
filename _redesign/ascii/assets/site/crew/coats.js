/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two characters in ink: the kit's puppets, with every painted part turned into an ink of this place.
import * as T from '../kit/three.min.js';
import { fetch, robot } from '../kit/mascot.js';
import { INK } from '../inks.js';
import { KIND as K } from '../letters/kinds.js';
import { Mould } from '../place/mould.js';

const ink = (name, tone = 0.8) => ({ ink: INK[name], tone, kind: K.figure, flat: 0 });
const SCREEN = ink('dark', 0.9);
const LIT = ink('glow', 1);

const ROBOT = {
  shell: ink('shell'),
  dark: ink('red', 0.6),
  light: ink('ivory'),
  belly: ink('ivory'),
  steel: ink('pale'),
  screen: SCREEN,
  glow: LIT,
  lamp: LIT,
  sole: ink('main', 0.5),
  mug: ink('ivory'),
  coffee: ink('red', 0.3),
};
const DOG = {
  shell: ink('ivory'),
  body: ink('ivory', 0.7),
  light: ink('ivory'),
  ear: ink('teal'),
  collar: ink('shell'),
  joint: ink('pale'),
  screen: SCREEN,
  nose: SCREEN,
  glow: LIT,
  tail: ink('teal'),
  tip: ink('shell'),
  paw: ink('teal'),
};

// The kit paints with colours. Each part gets a colour that is only a number, and here the number is read back.
const dressed = (inks, make) => {
  const names = Object.keys(inks);
  const skin = Object.fromEntries(names.map((name, i) => [name, new T.Color((i + 1) / 64, 0, 0)]));
  let part = 0;
  const dress = (g, name, role) => {
    const flat = g.index ? g.toNonIndexed() : g;
    const which = flat.attributes.color;
    const m = new Mould();
    const own = 60 + (part++ % 40) * 3;
    if (role === 'glow') flat.scale(1.35, name === 'open' ? 1.1 : 1.45, 1);
    const count = flat.attributes.position.count;
    for (let from = 0; from < count;) {
      const n = Math.round(which.getX(from) * 64) - 1;
      let to = from;
      while (to < count && Math.round(which.getX(to) * 64) - 1 === n) to += 3;
      const piece = new T.BufferGeometry();
      for (const key of ['position', 'normal'])
        piece.setAttribute(key, new T.BufferAttribute(flat.attributes[key].array.slice(from * 3, to * 3), 3));
      m.put(piece, null, { ...inks[names[n]], id: own + n });
      from = to;
    }
    return m.mesh(dressed.material);
  };
  return make({ skin, dress });
};

export function characters(material) {
  dressed.material = material;
  const bot = dressed(ROBOT, robot);
  const dog = dressed(DOG, fetch);
  bot.group.rotation.order = dog.group.rotation.order = 'YXZ';
  return { bot, dog };
}
