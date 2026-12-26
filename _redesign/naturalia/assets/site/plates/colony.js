/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The job: a sheet folded in four, as long as the animal on it. A light runs down the colony, and one bell answers.
import { Body } from '../folio/body.js';
import { colony } from '../folio/colony.js';
import { clamp, smooth } from '../folio/sums.js';

const FOLDS = 4;
const RUN = 3.4; // seconds for the light, from the float to the last of them
const REST = [7, 15]; // seconds between two of them

export default function (press) {
  let [making, body] = [];
  let light = -1;
  let wait = 2;
  let bell = null;
  let last = null;
  return {
    parts: FOLDS,
    needs: [
      ({ rect: [, , w, h] }) => {
        const tall = clamp(h / w, 2.2, 4.4);
        making ??= colony({ tall, groups: Math.round(tall * 9) });
        const { done, value } = making.next();
        if (!done) return 'more';
        body = new Body(press.gl, value);
      },
    ],
    lay(w, h) {
      const s = Math.min((h * 0.955) / (body.tall + 0.12), w * 1.02);
      return [
        {
          name: 'colony',
          body,
          put: [w * 0.5, h * 0.022 + s * 0.115, s, 0.4],
          box: [0, 0, w, h],
          room: 0,
          way: [0.12, -1],
          cutting: 4.2,
          gold: [0.62, 0.93, 0.86],
          note: 2,
          pace: 1.3,
          long: 3,
          touched: () => (light = 0),
        },
      ];
    },
    // only the stretch that the light is on
    area: (sheet) => {
      const [, , w, h] = sheet.rect;
      const g = sheet.items[0].glow ?? last;
      last = sheet.items[0].glow;
      return g ? [0, (g[0] - 0.12) * h, w, h * 0.24] : [0, 0, 1, 1];
    },
    tick(dt, sheet) {
      const it = sheet.items[0];
      if (!sheet.done) return false;
      if (light < 0) {
        wait -= dt;
        if (wait > 0) {
          if (!bell) return false;
        } else {
          light = 0;
          wait = REST[0] + Math.random() * (REST[1] - REST[0]);
          bell = { bell: 4 + Math.floor(Math.random() * 10), much: 0, at: 0 };
        }
      }
      if (light >= 0) {
        light += dt / RUN;
        it.glow = [light * 1.12 - 0.06, 0.035, smooth(0, 0.05, light) * smooth(1, 0.93, light), 0];
        if (light > 1) light = -1;
      }
      // it answers when the light has got to the end
      if (bell && light < 0) {
        bell.at += dt;
        bell.much = Math.sin(Math.min(1, bell.at / 1.1) * Math.PI);
        it.glow = [0.055 + (bell.bell / 17) * 0.245, 0.008, bell.much, 0];
        if (bell.at > 1.1) {
          bell = null;
          it.glow = null;
        }
      }
      it.more = bell;
      return true;
    },
  };
}
