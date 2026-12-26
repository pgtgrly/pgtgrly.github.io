/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';
import{calm,now,state,still,time}from'./now.js';
import{faces}from'./room.js';
import{isWrong}from'./falling.js';

let shut=0,
next=2.5,
stirred=-9;
export const stir=()=>(stirred=time.value);

export function minds(dt,seen){
state.glad=Math.max(0,(state.glad||0)-dt);
state.happy=Math.max(0,(state.happy||0)-dt);
state.no=Math.max(0,state.no-dt*1.2);
next-=dt;
shut-=dt;
if(next<0){
shut=0.24;
next=2.2+Math.random()*3.2;
}

const quiet=time.value-stirred>5,
d=state.dog,
to=quiet?[clamp((d.x+10)/45,-1,1),0.5]:seen,
k=1-Math.exp(-dt*5);
if(!still)for(const n of[0,1])state.look[n]+=(clamp(to[n],-1,1)-state.look[n])*k;
const open=shut>0?0.08:1;
faces.uBotch.value.set(state.look[0],state.look[1],open,state.glad>0||state.jump>0.1?1:0);
faces.uFetch.value.set(
d.hy?clamp(state.look[0],-1,1):0,
state.look[1],
open,
state.happy>0||d.wag>0.8?1:0,
);
}

const mood=()=>{
if(state.lit)return'alarm';
if(now.fall)return now.fall.t<2.6?'out':'open';
if(now.trip&&isWrong())return'work';
if(state.no>0)return'shut';
if(state.jump>0.05||state.glad>0)return'glad';
return shut>0&&!calm?'shut':'open';
};

export function face(x,y){
const m=mood(),
[lx,ly]=state.look,
cx=17.5+Math.round(lx*2.4),
cy=6.5+Math.round(ly*1.4),
a=Math.abs(x-cx)-7,
b=y-cy,
on={
open:()=>Math.abs(a)<1.6&&Math.abs(b)<3.6&&Math.abs(a)+Math.abs(b)<4.6,
shut:()=>Math.abs(a)<2.6&&Math.abs(b)<0.6,
glad:()=>Math.abs(a)<3.6&&Math.abs(b+1.6-Math.abs(a)*1.1)<1.1,
alarm:()=>Math.hypot(a,b)<3.9&&Math.hypot(a,b)>1.4,
out:()=>Math.abs(Math.abs(a)-Math.abs(b))<0.8&&Math.abs(a)<3.6,

work:()=>{
const s=Math.floor(time.value*2.2)%4,
e=Math.abs(x-17.5-[-3,0,3,0][s])-7;
return Math.abs(e)<1.6&&Math.abs(y-6.5-[0,-1,0,1][s])<3.6;
},
}[m](),
u=Math.abs(x-17.5-Math.round(lx*1.4)),
v=y-13,
say=
m==='alarm'||m==='out'
?u<1.6&&Math.abs(v)<1.1&&!(u<0.6&&v===0)
:m==='glad'
?(u<3.6&&v===1)||(u>2.6&&u<4.6&&v===0)||(u<4.6&&v===-1)
:m==='work'
?u<1.6&&v===0
:(u<1.6&&v===0)||(u>1.6&&u<2.6&&v===-1);
return on||say?0:1;
}
