/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the trout stands. Nearer on every card, and somewhere else when you go back to one. He is never seen to move:
// a place only changes while his picture is out of sight, or while the telescope is pointing the other way.
import { PADS } from './town/land.js';

const [DX, DZ] = PADS.drivein;
const HOME = [-14, -101, 1.3]; // on his plinth across the lake. Everywhere else he stands on the grass
const PLACES = {
  // across the lake, then on the lighthouse rock, then with his chin on the wall
  job: [HOME, [57, -35, 6], [7, 129.5, 0]],
  // over the roofs behind the bandstand, and each time a street nearer
  talks: [
    [-204, 0, 2.5],
    [-194, 20, 4],
    [-186, 22, 5],
  ],
  // among the trees on the hill beside the screen. After the bang he looks over the top of it
  studio: [
    [209, -116, 0],
    [DX + 6, DZ - 28, 7],
    [DX - 6, DZ - 28, 7],
  ],
  // a narrow window has no room for the hill, nor for the roofs beside the bandstand: there he looks over the top
  talksOver: [
    [-132, 14, 12.5],
    [-134, 24, 13],
  ],
  studioOver: [
    [DX + 6, DZ - 28, 7],
    [DX - 6, DZ - 28, 7],
    [DX + 1, DZ - 28, 7],
  ],
  // looking over the motel
  end: [
    [-218, -116, 0],
    [-214, -106, 0],
  ],
  // or beside its sign
  endOver: [
    [-186, -116, 0],
    [-190, -106, 0],
  ],
};
const NARROW = { studio: 1.5, talks: 1.5, end: 0.92 }; // below this shape of window
const SAME = { apps: 'studio' }; // two stops in front of one picture
// what the telescope finds, each time it looks away and back
const CLOSER = [HOME, [57, -35, 6], [-34, 92, -1.6], [7, 129.5, 0]];

export class Walk {
  constructor() {
    this.seen = {}; // how often each stop has been left
    this.at = null;
    this.found = 0;
    this.away = 0;
    this.aspect = 1.6; // the shape of the window
  }
  // the visitor is at this stop now
  stop(stop) {
    const name = SAME[stop] ?? stop;
    if (name === this.at) return;
    if (this.at) this.seen[this.at] = (this.seen[this.at] ?? 0) + 1;
    this.at = name;
  }
  spot(name = this.at) {
    const list = (this.aspect < NARROW[name] && PLACES[`${name}Over`]) || PLACES[name];
    if (!list) return HOME;
    if (name === 'job' && this.found) return CLOSER[Math.min(this.found, CLOSER.length - 1)];
    return list[Math.min(this.seen[name] ?? 0, list.length - 1)];
  }
  // while everybody looks at something else. Gives back where he was
  slip() {
    const was = this.spot();
    if (this.at === 'studio') this.seen.studio = (this.seen.studio ?? 0) + 1;
    return was;
  }
  // at the telescope: off is how far he is from the middle of the glass, in radians, wide is how far it sees
  glass(off, wide, dt) {
    if (off < wide * 0.75) this.met = true;
    this.away = off > wide * 1.5 ? this.away + dt : 0;
    if (this.met && this.away > 0.8) {
      this.met = false;
      this.found++;
      return true;
    }
    return false;
  }
}
