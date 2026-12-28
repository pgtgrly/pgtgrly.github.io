/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{before,after,tiles}from'/remix/parts/speller.js';

const FULL=(27/180)*Math.PI,
ROOM=(150/180)*Math.PI;
const STEP=Math.min(FULL,ROOM/Math.max(1,after.length));
export const SIZE=STEP/FULL,

SHIFT=(STEP*(after.length-before.length))/2,
RADIUS=3.16;

export const bearing=(i)=>Math.PI/2+STEP*((after.length-1)/2-i);

export const gap=tiles.some((t)=>t.late)
?[bearing(after.length-1)-STEP/2-SHIFT,bearing(before.length)+STEP/2-SHIFT]
:null;
