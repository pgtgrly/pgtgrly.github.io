/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'./page.js';

const MOST=2;
const METRE=0.95;
export const pace={strides:0,speed:0};
let want=0;

export function carry(lamp,screens){
want+=Math.abs(lamp)*METRE+screens;
want=clamp(want,pace.strides-0.35,pace.strides+0.45);
}
export function run(dt){
const left=want-pace.strides;
const speed=clamp(left*7,-MOST,MOST);
pace.speed+=(speed-pace.speed)*Math.min(1,dt*14);
pace.strides+=pace.speed*dt;
if(Math.abs(left)>0.02)return;

const rest=Math.round(pace.strides*8)/8;
want+=(rest-want)*Math.min(1,dt*2);
}
