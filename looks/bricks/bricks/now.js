/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const root=document.documentElement;
export const $=(s)=>document.querySelector(s);
export const $$=(s)=>[...document.querySelectorAll(s)];
export const query=new URLSearchParams(location.search);
export const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still=query.has('still')||calm;
export const pin=query.has('u')?+query.get('u'):null;
export const phone=Math.min(innerWidth,innerHeight)<560;
export const canvas=$('.stage');
export const acts=$$('.act');
export const leaves=$$('.leaf');
export const time={value:0};


export const[NAME,ROCKET,STAGE,WRITER,STUDIO,LAST]=[0,1,2,3,4,5];

export const now={
W:0,
H:0,
tall:false,
u:0,
live:!still,
moved:true,
fresh:true,
alt:null,
far:null,
farK:0,
trip:null,
fall:null,
held:null,
land:null,
hush:0,
launch:null,
turn:0,
};

export const state={
rise:0,
shake:0,
jump:0,
lit:0,
shock:0,
no:0,
wave:1,
look:[0,0],
head:null,
swap:false,
neck:null,
dog:{
x:0,
y:0,
z:0,
ry:0,
hx:0,
hy:0,
tilt:0,
step:0,
pace:0,
sit:0,
bow:0,
ear:0,
wag:0,
headAt:null,
},
key:new Float32Array(32),
board:'READY',
};

export const stop=()=>Math.round(now.u);
export const arrived=(slack=0.02)=>Math.abs(now.u-Math.round(now.u))<slack;

export const settled=()=>!now.fall&&!now.trip&&arrived()&&now.launch==null;
