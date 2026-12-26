/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';
import{clamp}from'/remix/parts/kit/shape.js';
import{band}from'./page.js';

export const sound=band?null:new Sound(plan);
export const ear={x:0,w:24};


export const hear=(name,at=ear.x,{gain=1,pitch=1,wild=0.1,...rest}={})=>{
if(!sound?.on)return;
const side=(at-ear.x)/(ear.w/2);
if(Math.abs(side)>1.3)return;
sound.play(name,{
gain:gain*(0.85+Math.random()*0.15),
pan:clamp(side,-1,1)*0.6,
pitch:pitch*(1+(Math.random()-0.5)*wild),
...rest,
});
};
