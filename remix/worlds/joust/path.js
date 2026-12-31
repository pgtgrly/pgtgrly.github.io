/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */





import{clip,ease,mix,sin,cos,PI}from'/remix/parts/paintbox.js';

const between=(a,b,u)=>ease((u-a)/(b-a)),
line=(a,b,u)=>clip((u-a)/(b-a)),
hill=(a,b,c,d,u)=>between(a,b,u)*(1-between(c,d,u));

export function track(keys){
return(u)=>{
let i=0;
while(i<keys.length-2&&u>keys[i+1][0])i++;
const[a,p]=keys[i],
[b,q]=keys[i+1],
k=ease((u-a)/(b-a));
return Array.isArray(p)?p.map((v,j)=>mix(v,q[j],k)):mix(p,q,k);
};
}
export const BANG=0.6,
LAST=3.5,
WIPE=1.3,
DARK=3.62;
const START=46;



const near=(from,to,k)=>(k<=0?from:to+(from-to)*(1-ease(k*0.5)*0.4-k*0.8)**1.45),
you=(u)=>(u<BANG?near(46,0.9,line(0.17,BANG,u)):0.9-33*(1-(1-line(BANG,1.04,u))**2)),
out1=track([[1.3,86.6],[2.3,86.6],[2.5,82],[2.78,56],[3.02,43],[3.1,42]]),
you2=(u)=>(u<3.1?out1(u):u<LAST?near(42,0.6,line(3.1,LAST,u)):0.6-60*(u-LAST));


function cheek(wide,s,y,seen,high){
const t=s/wide,
l=Math.hypot(sin(t),wide*cos(t)),
n=[-sin(t)/l,0,(wide*cos(t))/l],
d=seen/(2*high);
return{at:[wide*sin(t)+n[0]*d,y,-cos(t)+n[2]*d],turn:Math.atan2(-n[0],n[2])};
}

export function place(u,{wide,tall,inside,t}){
const o={u};

const high=0.9,
near=[0,0.625,-0.76],

seen1=tall?1.3:1.5,
side=cheek(wide,tall?0.98:0.86*wide,0.92-seen1/2-inside*seen1,seen1,high),
front=[0,0,0.39];
const at1=track([[0,front],[0.24,near],[0.68,near],[0.98,side.at],[1.02,side.at],[1.2,[0,0.62,-0.2]],[1.46,[0,0.6,-0.1]],[1.6,front],[2.2,front],[2.42,front],[2.58,front],[2.82,near],[3.52,near],[3.6,front],[3.66,front],[3.8,[0,0.3,2.2]],[4,[0,0,0]]]);
const turn1=track([
[0.7,0],
[0.98,side.turn],
[1.02,side.turn],
[1.2,0],
]);
o.helm={at:at1(u),turn:turn1(u),lift:0,high,roll:0};

o.off=u<2?between(1.52,1.8,u):1-between(2.24,2.42,u);
o.steel=o.off<0.995&&u<3.93;

o.calm=hill(0.7,0.95,1.05,1.25,u);

const run=
u<1.3
?hill(0.2,0.32,0.86,0.98,u)
:hill(3.1,3.22,LAST,3.56,u)+0.3*hill(2.48,2.56,2.9,3,u);
o.run=run;
const z=u<WIPE?you(u):you2(u),
his=-z-0.2;

const beat=(START-z)/3.4;
o.beat=beat;
const jump=sin(beat*2*PI+0.4);
const calm=1-run;
o.eye={
at:[mix(0.1,u>1.3&&u<2.4?0.35:0.1,1),2.62+run*0.13*jump,z],
turn:0.012*sin(t*0.31)*calm+run*0.012*sin(beat*PI),
lift:run*0.02*sin(beat*2*PI+1.6)+0.006*sin(t*0.43)*calm,
roll:run*0.018*sin(beat*PI+0.6),
high:0.5,
};
const e=o.eye;
o.steelRide=u<WIPE||u>2.9;
if(!tall)e.turn-=0.16*hill(1.55,1.75,2.2,2.4,u);

e.turn+=hill(0.72,0.98,1.04,1.18,u)*0.75;

const off=-z*2-0.2,
way=off<-0.5?Math.atan2(2.45,-off):PI/2;
if(o.steelRide)e.turn-=Math.min(tall?0.95:0.7,way*0.82)*line(0.2,0.3,u>2?u-2.9:u)*(u>2?1-line(LAST,LAST+0.04,u):1-ease((u-BANG)/0.1));

const sat=hill(WIPE,WIPE+0.01,2.36,2.5,u);
e.at[1]=mix(e.at[1],1.55,sat);
e.lift=mix(e.lift,-0.06,sat);
e.high=mix(e.high,tall?0.72:0.5,sat);

const last=u>2.6;
const strike=last?LAST:BANG;
o.foe={
show:u<1.25||(u>2.45&&u<DARK),
at:[-2.4,0,his],
yaw:0,
run:last?hill(3.1,3.22,3.7,3.8,u):hill(0.2,0.32,0.86,0.98,u),
beat:(his+START)/3.4+0.35,
lower:between(strike-0.26,strike-0.12,u)*(1-between(strike+0.03,strike+0.14,u)),
struck:hill(strike-0.01,strike+0.02,strike+0.04,strike+0.2,u),
paw:last?0:1-between(0.16,0.2,u),
broken:u>strike,
};

const hit=strike;
o.bang=u>hit?(u-hit)*(last?9:7.5):-1;

const after=Math.max(0,u-hit),
knock=u>hit?Math.exp(-after*26)*cos(after*150):0;
e.roll+=knock*0.09;
o.helm.at[0]+=knock*0.05;
o.helm.at[1]+=knock*0.035+run*0.013*sin(beat*2*PI+2.4);
o.helm.roll=knock*0.07+(last?between(LAST+0.01,DARK,u)*1.1:0);

const blows=[1.36,1.405,1.45],
out2=blows.reduce((n,b)=>n+between(b-0.004,b+0.004,u)/3,0);
o.dent=u<2?between(BANG-0.003,BANG+0.003,u)*(1-out2):0;
o.blow=blows.reduce((n,b)=>n+(u>b?Math.exp(-(u-b)*90):0),0);
o.swing=blows.reduce((n,b)=>Math.max(n,1-Math.min(1,Math.abs(u-b+0.002)/0.022)),0);

o.wipe=line(WIPE-0.075,WIPE+0.075,u);
o.face=hill(1.12,1.2,1.47,1.53,u);
o.tent=u>WIPE&&u<2.78;
o.night=u>DARK;
o.trumpet=hill(2.56,2.66,3.05,3.15,u);
o.through=between(1.9,2.2,u);

o.black=hill(LAST+0.02,DARK-0.01,DARK+0.01,3.72,u);
if(o.night)night(o,u,{tall,t});
return o;
}


function night(o,u,{tall,t}){
const k=between(3.68,4,u);
o.steel=u<3.78;
o.lit=between(3.66,3.76,u);

const far=tall?8.6:8.2;
o.eye={
at:[
mix(0,tall?0.35:0.9,k),
mix(0.1,tall?2.5:2.6,k)+0.02*sin(t*0.4),
mix(0.45,far,k),
],
turn:mix(0,tall?-0.03:-0.06,k),
lift:mix(0.02,tall?-0.13:-0.06,k),
roll:(1-between(DARK,3.74,u))*0.25,
high:mix(0.9,tall?0.66:0.5,k),
};
o.back=k;
}
