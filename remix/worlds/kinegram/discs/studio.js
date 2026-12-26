/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{at,ball,join,paint}from'/remix/parts/kit/geo.js';
import{TAU}from'/remix/parts/kit/shape.js';
import{BRAND}from'/remix/parts/kit/studio.js';
import words from'/remix/parts/words.js';
import{botch}from'../cast/botch.js';
import{fetch}from'../cast/fetch.js';
import{PLASTER,drum,put}from'../parts.js';
import{studioSign}from'../signs.js';
import{HIGH}from'../turntable.js';

const K=8,
RUN=3.42,
AHEAD=0.8/RUN,
BEHIND=-0.64/RUN,
FINE=0.036;
const STEP=0.98,
ROLL=1.86,
STARS=2;

const place=(list,turn)=>list.map((g)=>put(g,Math.sin(turn)*RUN,HIGH,Math.cos(turn)*RUN,turn));


function dust(ph,x,z){
const age=(((ph%1)+1)%1)/0.7;
if(age>1)return[];
const r=0.035+0.05*Math.sin(Math.PI*Math.min(1,age*0.8+0.2));
return[0,1,2].map((i)=>
paint(
at(
ball(r*(1-i*0.2),12,8),
x-age*0.24-i*0.075,
r*0.7+age*(0.05+0.06*(i%2)),
z+0.05*(i-1),
),
PLASTER,
0.85,
),
);
}


const wheel=()=>
paint(
join(
[0,1,2].map((i)=>at(new T.CapsuleGeometry(0.062,0.36,4,10),0,0,0,0,0,(i*Math.PI)/3)),
),
PLASTER,
0.55,
);

export default{
k:K,
m:1,
F:12,
voice:'hello',
back:'#b9f58f',
top:['#8fd2ff','#bfe8ff'],
n:24,
side:'#17307a',
rim:[BRAND.ivory,BRAND.ink],
text:words.studio?.name||'',
table:BRAND.ivory,
edge:BRAND.ink,
base:()=>[...drum(2.32,HIGH,STEP,['#ff5a1f','#ffc21f'],24,'#17307a')],
lean:[RUN,HIGH],
still:()=>studioSign(STEP),
*slots(use,sculpt,fine){
for(let f=0;f<K;f++){
const ph=f/K,
b=botch(yield sculpt('botch',[ph,FINE*fine]),ph),
d=fetch(yield sculpt('fetch',[ph,FINE*fine]),ph),
stars=[];
for(let i=0;i<STARS;i++){
const g=wheel().rotateZ((-f/K)*((TAU/6)*2));
stars.push(put(at(g,0,STEP+0.24,0),0,0,ROLL).rotateY((i/STARS)*(TAU/K)));
}
use(
f,
[
...place([...b.body,...dust(ph-0.3,-0.3,0.115),...dust(ph-0.8,-0.3,-0.115)],AHEAD),
...place([...d.body,...dust(ph-0.3,-0.55,0.12),...dust(ph-0.75,-0.1,0)],BEHIND),
...stars,
],
Object.fromEntries(
Object.keys(b.eyes).map((name)=>[
name,
join([...place([b.eyes[name]],AHEAD),...place([d.eyes[name]],BEHIND)]),
]),
),
);
}
},
};
