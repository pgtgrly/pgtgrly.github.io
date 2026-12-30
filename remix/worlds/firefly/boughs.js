/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */








import{flash}from'./beat.js';
import{random,max,clip}from'/remix/parts/paintbox.js';

export function boughs({T,L,clock},seed=3){
const r=random(seed),
list=[];
let wild=1,
first=null;
const o={
list,
add(p){
list.push({late:0,bright:1,throws:3,phase:r(),pace:0.85+0.3*r(),flip:r()<0.5,...p});
},
clear(){
list.length=0;
},
get called(){
return first!==null;
},
get first(){
return first;
},
loose(){
wild=1;
first=null;
},
settle(){
wild=0;
first=-1e3;
},
call(t){
if(first===null)first=clock.strike(t);
},
step(dt,t){

if(first!==null&&t>first-0.6)wild=max(0,wild-dt*3.4);
for(const p of list)p.phase+=(dt*p.pace)/clock.every;
},
lit(p,t){
const own=wild?flash(p.phase%1,clock.every)*0.5*wild:0;
return first===null||t<first-0.24
?own
:max(own,flash(clock.at(t-p.late),clock.every)*p.bright);
},
draw(t,strong=1){
const e=T.e;
for(const p of list){
const d=e.z-p.z,
on=o.lit(p,t)*strong;
if(on<0.01||d<1)continue;
const x=p.x+(p.aside??0);
T.put(p.q,x,p.y,p.z,p.m,{
alpha:on,
glow:1,
haze:0,
flip:p.flip,
tall:p.tall,
turn:p.turn,
close:3,
big:p.big,
});
if(!p.throws)continue;
const k=e.F/d;
L.lamp(e.px(x,p.z),e.py(p.y,p.z),p.throws*k,on*(p.power??0.5)*T.fade*clip(d/5),T.far(d),false);
}
},
};
return o;
}
