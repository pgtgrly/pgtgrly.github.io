/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'../tune.js';
import{band}from'./page.js';
import{clamp}from'/remix/parts/kit/shape.js';

const sound=band?null:new Sound(plan);
export const play=(what,o)=>sound?.play(what,o);
export const mood=(stop)=>sound?.mood(stop);

export const playAt=(what,x,o={})=>play(what,{pan:clamp(x/9,-0.7,0.7),...o});
