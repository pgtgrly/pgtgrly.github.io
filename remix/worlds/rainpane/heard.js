/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';

const sound=new Sound(plan);
let at=-1;
export const say=(name,how)=>sound.play(name,how);
export const mood=(stop)=>{
if(stop!==at)sound.mood((at=stop));
};
