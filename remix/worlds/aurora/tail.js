/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{BEND,PITCH,TAIL,TAILS,TAILYAW,YAW}from'./gait.js';

const STIFF=260,
LOOSE=15,
STEP=1/120;

export function tail({soft=0.62,hang=0.05,curve=0.03}={}){
const now=Array.from({length:TAILS},()=>[0,0]),
speed=Array.from({length:TAILS},()=>[0,0]);
let begun=false;
return{
now,
speed,

step(dt,pose,{drag=0,side=0}={}){
const root=[
-(pose[PITCH]-pose[BEND]*0.375)*0.55+pose[TAIL],
-pose[YAW]*0.375+pose[TAILYAW],
];
if(!begun){
begun=true;
now.forEach((a)=>((a[0]=root[0]),(a[1]=root[1])));
}
for(let left=Math.min(dt,0.1);left>1e-5;left-=STEP){
const h=Math.min(left,STEP);
for(let k=0;k<TAILS;k++){
const before=k?now[k-1]:root,
stiff=STIFF*soft**(k*0.5)*(k?1:2.4);
for(let i=0;i<2;i++){
const rest=before[i]+(i?side*0.12:curve-hang*Math.cos(now[k][0])*(k/TAILS));
const push=
stiff*(rest-now[k][i])-LOOSE*soft**(k*0.25)*speed[k][i]-drag*now[k][i];
speed[k][i]+=push*h;
now[k][i]+=speed[k][i]*h;
}
}
}
},
};
}
