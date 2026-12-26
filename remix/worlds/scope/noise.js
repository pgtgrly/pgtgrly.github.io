/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';

export const sound=new Sound(plan);

export const volume=(v)=>{
plan.level=v*1.6;
if(sound.on)sound.desk.out.gain.setTargetAtTime(plan.level,sound.desk.ctx.currentTime,0.05);
};
