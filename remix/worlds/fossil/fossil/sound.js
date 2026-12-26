/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'../tune.js';

export const sound=new Sound(plan);

const play=(name,o)=>sound.play(name,o);
const levels={};

const level=(name,v)=>{
const k=Math.round(v*20)/20;
if(!sound.on||levels[name]===k)return;
levels[name]=k;
sound.steady?.[name]?.level(k);
};

export const say={

brush:(v)=>level('sweep',Math.min(1,v*0.0009)),
blow:(on)=>level('breath',on?1:0),
dig:()=>play('dig',{gap:0.09}),
step:(gain)=>play('step',{gain}),
rattle:()=>play('rattle',{gap:0.4}),
fuse:()=>play('fuse'),
boom:()=>play('boom'),
knock:(i=0)=>play('knock',{pitch:1+i*0.16}),
tap:(gain=1)=>play('tap',{gain,gap:0.1}),
win:()=>play('win',{gap:1}),
hello:()=>play('hello',{gap:0.6}),
bark:()=>play('bark',{gap:0.4}),
hush:()=>{
level('sweep',0);
level('breath',0);
},
};
export const mood=(stop)=>{
if(sound.at===stop)return;
sound.mood(stop);
levels.sweep=levels.breath=0;
};
