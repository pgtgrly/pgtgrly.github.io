/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{plan}from'./tune.js';
import{Sound}from'/remix/parts/sound/sound.js';

export const sound=new Sound(plan);
let beat=0,
tock=false;

export const tick=(t,gain)=>{
if(t-beat<0.5&&t>=beat)return;
beat=t;
tock=!tock;
sound.play('tick',{gain,pitch:tock?1:0.82});
};

let air=0;
export const wings=(k)=>{
if(!sound.on||Math.abs(k-air)<0.02)return;
air=k;
sound.steady?.wings.level(k,undefined,0.4);
};
