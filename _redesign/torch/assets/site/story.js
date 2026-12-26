/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other story. The page never mentions it, nothing points at it, and it makes no sound that gives it away.
//
// A man was buried here before his walls were finished: no face on his coffin, no name in the band, and the people who should
// walk beside him only sketched in red. He finishes it himself, in the dark. Light stops him. Whoever goes missing from the
// shadows is on the wall afterwards, properly painted, with what they carried, and the paint is still wet.
//
// This file knows how far things have gone. The rooms ask it, and show only what a torch would show.
const KEY = 'torch-seen'; // for this visit only
export const PEOPLE = ['pack', 'staff', 'scarf', 'hat']; // in the order in which he paints them
const DRAUGHT = 12; // seconds between two dips of the flame
const DIP = 1.5; // how long one lasts
const HOLD = 1.1; // how long the light must stay on him before he turns

export class Story {
  constructor({ calm = false } = {}) {
    this.calm = calm; // reduced motion: everything is as it stands, nothing comes or goes
    this.deepest = 0; // the farthest room anybody has been in
    this.room = 0;
    this.caught = false;
    this.look = 0; // how long the light has been on him, seconds
    this.time = 0;
    this.since = 0;
    try {
      this.caught = sessionStorage.getItem(KEY) === 'caught';
    } catch {
      /* no storage: the visit still works */
    }
  }
  enter(room) {
    if (room !== this.room) this.since = this.turn;
    this.room = room;
    this.deepest = Math.max(this.deepest, room);
  }
  step(dt) {
    this.time += dt;
  }
  /* the coffin by the first door is empty as soon as nobody is in that room */
  get risen() {
    return this.deepest >= 1;
  }
  /* who still throws a shadow. In the toy room there are two again: the hat, and somebody a head taller */
  here(name, room = this.room) {
    if (name === 'him') return room === 4 && !this.caught;
    return room < 5 && (name === 'hat' ? this.deepest < 5 : PEOPLE.indexOf(name) >= this.deepest);
  }
  /* who is on the wall by now */
  painted(name) {
    return this.deepest > PEOPLE.indexOf(name) + 1;
  }
  /* lamps go out behind you, two rooms later, the farthest first */
  out(room) {
    return this.deepest >= room + 2 && room !== 5;
  }
  /* a draught in the corridor: 0 most of the time, 1 while the flame is down. Always slow */
  get draught() {
    if (this.calm) return 0;
    const t = (this.time + 5) % DRAUGHT;
    return t > DIP ? 0 : Math.sin((t / DIP) * Math.PI) ** 2;
  }
  get turn() {
    return Math.floor((this.time + 5) / DRAUGHT); // how many draughts there have been
  }
  /* and how many since you came into this room */
  get pulls() {
    return this.turn - this.since;
  }
  /* the last room: is the light on him? */
  watch(on, dt) {
    if (this.caught) return true;
    this.look = on ? this.look + dt : Math.max(0, this.look - dt * 2);
    if (this.look > HOLD) {
      this.caught = true;
      try {
        sessionStorage.setItem(KEY, 'caught');
      } catch {
        /* no storage */
      }
      document.documentElement.classList.add('caught'); // the page ends on another line
    }
    return this.caught;
  }
}
