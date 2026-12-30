/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */











export const FASTEST=1.05,
SLOWEST=2.9,
BOTH=2;
const REST=2.2,
RISE=0.2,
STAY=0.12,
FALL=0.66,
EARLY=0.03,
FORGET=3.4,
UNEVEN=1.55,
KEPT=5;
const{min,max}=Math;
const soft=(x)=>(x<=0?0:x>=1?1:x*x*(3-2*x));


const lasts=(every)=>stays(every)+fades(every);
const stays=(every)=>STAY+max(0,every-1.5)*0.55;
const fades=(every)=>min(FALL,every-RISE-stays(every)-0.05);

export function flash(x,every){
const t=(x+RISE/every)%1,
s=t*every,
stay=stays(every);
return soft(s/RISE)*(1-soft((s-RISE-stay)/fades(every)));
}

export function beat({every=REST,from=0}={}){
let taps=[],
next=null,
held=0;

const last=(t)=>(next?held:b.from+Math.floor((t-b.from+RISE)/b.every)*b.every);
const wait=(t,at,every)=>{
held=last(t);
next={at,every};
return at;
};
const b={
every,
from,
taught:0,
at(t){
if(next&&t>=next.at-RISE-EARLY){
b.from=next.at;
b.every=next.every;
next=null;
}
const x=(t-(next?held:b.from))/b.every;
if(next&&x>=0)return min(x,1-(RISE+EARLY)/b.every);
return((x%1)+1)%1;
},

get answers(){
return b.every>=BOTH;
},

strike(t){
const before=last(t),
soon=max(t+0.3,before+max(FASTEST+0.05,lasts(b.every)+RISE+0.1));
if(next)return next.at;
return soon>before+b.every-0.3?before+b.every:wait(t,soon,b.every);
},
tap(t){
if(taps.length&&t-taps.at(-1)>FORGET)taps=[];
taps.push(t);
taps=taps.slice(-KEPT);
if(taps.length<3)return false;
const gaps=taps.slice(1).map((v,i)=>v-taps[i]);
if(max(...gaps)>min(...gaps)*UNEVEN||min(...gaps)<0.09)return false;
const gap=(taps.at(-1)-taps[0])/gaps.length;
let long=gap;
while(long<FASTEST)long*=2;
while(long>SLOWEST)long/=2;
long=max(FASTEST,long);

const step=min(gap,long),
soon=max(t+RISE+EARLY,last(t)+max(FASTEST,lasts(b.every)+RISE+0.05,long-step/2));
wait(t,t+Math.ceil((soon-t)/step)*step,long);
b.taught++;
return true;
},
};
return b;
}
