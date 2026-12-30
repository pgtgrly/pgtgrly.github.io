/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp,mix,smooth}from'/remix/parts/kit/shape.js';
import{V}from'/remix/parts/kit/geo.js';

const O={},
X=V();
export const PAGE=0.14;
const NEAR=0.08,
SWOOP=0.75,
AHEAD=1.5,
LEASH=[1.1,0.55];

const tallFov=(f,u)=>
Math.min(
72,
(2*Math.atan(Math.tan((f*Math.PI)/360)*mix(u<0.5?1:1.2,1.7,smooth(0.55,0.9,u)))*180)/
Math.PI,
);
export const legs=(M)=>{
const m=M.track.marks;
return[m.named-1.5,m.post,m.studio,m.job,m.writing,m.end];
};
const tauOf=(w,u)=>{
const L=(w.legs||=legs(w.M)),
i=clamp(Math.floor(u),0,4);
return mix(L[i],L[i+1],clamp(u-i));
};


function coast(w,goal,ride,dt){
const turned=Math.abs(goal-(w.goal??goal)),
lead=w.lead??0;
w.goal=goal;
w.lead=w.still?0:clamp(lead+dt*(1-lead/AHEAD)-turned*0.35,0,AHEAD*ride);
return goal+w.lead;
}

export function frameOf(w,k){
const M=w.M,
tall=w.W/w.H<0.9&&!w.band,
a=w.W/w.H,
f=tall?tallFov(30,k):30,
t=Math.tan((f*Math.PI)/360);
let c,half;
if(!k){
c=[M.left+M.W/2+(tall?0:-0.2),(M.H+M.bottom)/2+(tall?-4.6:-0.6)];
half=Math.max(M.W/2+(tall?2:2.6),((M.H*2+6)/2)*(tall?0:a)*1.02);
}else{
c=[0,M.C[k][1]+(tall?-5.4:k===4?0.6:0)];
half=tall?7.9:Math.max(14.4,8.7*a);


if(!tall&&k===2){


const rise=M.loop.y+3.9-(M.tiles.y-1.3);
half=Math.max(half,w.W<615?15.7:14.4,(w.W*rise)/(2*Math.max(165,w.H-121)));
c[0]=M.tiles.x-half*(w.W<615?0.54:0.49);
c[1]=Math.max(c[1],M.loop.y+3.9+((58-w.H/2)*2*half)/w.W);
}
if(tall&&k===2){


c[0]=M.tiles.x;
const room=w.H-(w.studioHeight||0)-147;
const pixels=clamp(room/16.9,w.W/35,w.W/15.8);
half=w.W/(2*pixels);
c[1]=M.loop.y+3.58+(71-w.H/2)/pixels;
}
if(tall&&k===5)c[1]-=2.2;

if(tall&&k===4)c[1]=M.bars[0].y+9.35-half/a;
}
const d=half/t/a;
return{x:c[0],y:c[1],d,ppu:(z)=>w.H/(2*t*(d-z)),t,tall};
}
export function shoot(w,P,A,u,dt){
if(w.band)return;
const M=w.M,
i=clamp(Math.floor(u),0,4),
f=clamp(u-i),
a=frameOf(w,i),
b=frameOf(w,i+1),
tall=a.tall;

const more=w.over?.[i]??0,
hold=more?NEAR+PAGE:NEAR;


const lift=i===2&&!tall;
w.lift=lift?more*clamp(f/PAGE):0;
a.y-=(w.lower?.[i]??0)+(lift?0:more*clamp(f/PAGE));
b.y-=w.lower?.[i+1]??0;
b.y-=u>5?(w.over?.[5]??0)*clamp((u-5)/PAGE):0;

const aim=w.aim??u,
part=aim-Math.floor(aim),
away=aim<5&&part>(w.over?.[Math.floor(aim)]?NEAR+PAGE:NEAR)&&part<1-NEAR?1:0;
w.aim=undefined;
w.parted=w.still||w.leap?away:clamp((w.parted??away)+(away?dt:-dt)/SWOOP);
const ride=smooth(0,1,w.parted),
tau=coast(w,tauOf(w,u),ride,dt);
M.track.at(tau,O);
const lag=(w.eye||=V(O.x,O.y,O.z));
X.set(O.x,O.y,O.z);
if(w.still||lag.distanceTo(X)>30)lag.copy(X);
else{
lag.lerp(X,1-Math.exp(-dt*12));
const d=lag.distanceTo(X),
leash=LEASH[+tall]*(1+clamp(((w.rate??1)-4)/4,0,4));
if(d>leash)lag.lerp(X,1-leash/d);
}
const g=smooth(hold,1-NEAR,f),
sx=mix(a.x,b.x,g),
sy=mix(a.y,b.y,g),
sd=mix(a.d,b.d,g),
D=tall?7.4:8.2,
near=V(lag.x+1.6,lag.y+1.4,Math.max(lag.z,0.4)+D);
P.set(sx+(tall?0:u<1?-3.6*(1-f):0),sy+(tall?0:u<1?-3*(1-f):0),sd).lerp(
near,
ride,
);
A.set(sx,sy,0).lerp(lag,ride);
w.focus=P.distanceTo(A)*mix(1,0.99,ride);
w.close=ride;
w.at=tau;
w.plan.sway=0.5*ride;
}
