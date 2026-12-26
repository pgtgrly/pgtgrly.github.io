/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{state}from'./state.js';
import{apps}from'/remix/parts/apps.js';
import{clamp}from'/remix/parts/kit/shape.js';
import{XE}from'./light.js';
import{draw}from'/remix/parts/marks.js';
import{Pic}from'./pics.js';
import{still}from'./main.js';
import{P,ans,flock}from'./room.js';

const LONG=1.9;
const FIELDS=['#8c2a1c','#1f5c4c','#274f7d','#9a5a17','#5b2a4e'];
const VELLUM='#efd3a0';
const studio=P.pics[2],
{b:disc}=studio.where;

function board(app,i){
const pic=new Pic(2,studio.on,studio.x,studio.y,studio.w,studio.h,studio.k).paint((g)=>{
const round=(r,ink)=>{
g.fillStyle=ink;
g.beginPath();
g.arc(disc.x,disc.y,r,0,7);
g.fill();
};
round(disc.s*0.5,VELLUM);
round(disc.s*0.452,FIELDS[(i-1)%FIELDS.length]);
round(disc.s*0.41,'#120d0c');
g.fillStyle='#fff1cf';

g.save();
g.translate(disc.x,disc.y);
g.scale(1,-1);
draw(g,app,0,0,disc.s*0.56);
g.restore();
});
return Object.assign(pic,{key:`2.${i}`,slots:studio.slots,at:studio.at,wave:studio.wave});
}
const kept=[studio],
of=(i)=>(kept[i]??=board(apps.list[i],i));


const how=(d)=>({
g:[XE-4.6,5.6,0.3+disc.x],
s:[1.8,2.4,2.6],
v:[0,5*d,12*d],
a:d,
b:-d,
});
export const turn={leg:null,p:0,want:0,d:1};
const begin=()=>{
const to=of(turn.want);
if(to===P.pics[2])return;
turn.leg=flock.leg(P.pics[2],to,how(turn.d));
turn.p=0;
};
const end=()=>{
P.pics[2]=turn.leg.b;
turn.leg=null;
};
apps.on(({d})=>{
turn.want=apps.at;
turn.d=d;
state.dirty=true;
});

export function shuffle(dt){
if(!state.ready)return false;
const here=Math.abs(state.u-2)<0.06&&!ans.busy;
if(!turn.leg&&of(turn.want)!==P.pics[2]){
if(here&&!still)begin();
else P.pics[2]=of(turn.want);
}
if(!turn.leg)return false;

turn.p=Math.min(1,turn.p+(dt/LONG)*(of(turn.want)===turn.leg.b?1:2.4));
if(turn.p>=1||!here){
end();
return false;
}
flock.u.uP.value=clamp(turn.p*turn.p*(3-2*turn.p));
return true;
}
