/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the map stands on: the canvas, its programs, and where everything on it has got to.
import { prepared } from './linking.js';
import { make } from './atlas/gl.js';
import { HEIGHT, PRINT, PAPER } from './atlas/print.js';
import { LINE_V, LINE_F } from './atlas/pen.js';
import { CALM_V, CALM_F } from './atlas/calm.js';
import { stamps, letterSoft, STAMP_V, STAMP_F } from './atlas/stamps.js';
import { tiles as LETTERS } from './speller.js';

export const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  ask = new URLSearchParams(location.search),
  calm = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = ask.has('u') ? +ask.get('u') : null,
  title = document.title;
export const cv = $('.world'),
  map = $('.map'),
  table = $('.table'),
  g = make(cv),
  { gl } = g,
  FLAT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
export const pHeight = g.program(FLAT, HEIGHT),
  pPrint = g.program(FLAT, PRINT),
  pPaper = g.program(FLAT, PAPER),
  pLine = g.program(LINE_V, LINE_F, ['a', 'n', 'q', 'c']),
  pStamp = g.program(STAMP_V, STAMP_F),
  pCalm = g.program(CALM_V, CALM_F, ['a', 'b', 'c']),
  art = g.picture(stamps()),
  soft5 = g.picture(letterSoft());
await prepared(
  gl,
  [pHeight, pPrint, pPaper, pLine, pStamp, pCalm].map((program) => program.p),
);
export const s = {
  t: 0,
  x: 0,
  z: 1,
  cx: 0,
  cy: 0,
  fly: null,
  sun: 0,
  sunTo: 0,
  lean: 0,
  leanTo: 0,
  sea: 0,
  seaTo: 0,
  rain: 0,
  rainTo: 0,
  ice: 0,
  iceTo: 0,
  inv: 0,
  invTo: 0,
  slip: 0,
  slipTo: 0,
  slide: 0,
  crawl: 0,
  dense: 5.4,
  flash: 0,
  ring: [0, 0, 0, 0],
  burn: 0,
  broke: 0,
  brokeTo: 0,
  heal: 0,
  booms: 0,
  up: LETTERS.map((l) => +!l.late), // which letter islands are out of the water
  upTo: LETTERS.map((l) => +!l.late),
  tiles: null,
  spell: 0,
  rising: 0,
  whole: 0,
  wholeTo: 0,
  word: '',
  last: 0,
  shake: 0,
  ran: 0,
  slid: 0,
  glee: 0,
  dip: -1,
  wait: [],
};
export const at = { x: 0, y: 0, z: 0, w: 0, h: 0 }; // what the picture of the land was last made for
