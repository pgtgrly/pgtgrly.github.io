/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{whenVisible,whileVisible}from'/remix/parts/visible.js';
import{prepared}from'/remix/parts/linking.js';
import{mix}from'/remix/parts/kit/shape.js';
import{after,before}from'/remix/parts/speller.js';
import{apps}from'/remix/parts/apps.js';
import{pageTurns}from'/remix/parts/page-turns.js';
import{asked,band,above,calm,canvas,pinned,scroll,still,lowPower,TOOL_SPACE,$}from'./page.js';
import{plate}from'./plate/plate.js';
import{lay,change}from'./plate/lay.js';
import{fewer}from'./plate/life.js';
import{dog,bring,live as dogLives}from'./plate/dog.js';
import{live as robotLives}from'./plate/robot.js';
import{fall}from'./plate/drops.js';
import{give,listen}from'./plate/hands.js';
import{table,fit,move,beats,crawl,flood,go,lose,settled,show}from'./plate/table.js';
import{tuck}from'./tools.js';

const FIRST=9;

let walk=null,
owed=0,
slow=0,
last=0,
light=false,
here=0;

const tilt=()=>(walk?walk.dive(scroll()):0),
past=()=>(walk?walk.over(scroll()):0),
walking=()=>(tilt()>0.6?walk:null),
clear=()=>tuck(tilt(),!!walk&&walk.where()>walk.FOREST),
sizes=()=>
walk?.size(plate.W,plate.H,Math.round(plate.W*table.dpr),Math.round(plate.H*table.dpr));

const both=(dt)=>{
const v=past();
if(v<1)show(dt,tilt());
if(walk&&tilt()>0)walk.show(scroll(),v,table.dpr,dt);
};

let coming=null,
fetchWalk;
const setOut=()=>
(coming??=fetchWalk().then(async(w)=>{
if(document.hidden)await whenVisible();
w.open(table.gpu.gl,table.gpu.soft);
await prepared(table.gpu.gl);
walk=w;
sizes();
}));

const tick=(dt)=>{
plate.t+=dt;
fall(dt);
if(band)return;
const stop=scroll()>plate.H*0.5?1:0,
seen=stop&&tilt()<0.05;
dogLives(dt,stop);
robotLives(dt,seen);
here=seen&&plate.word?here+dt:0;
if(here>FIRST&&dog.mode==='home'&&!still&&!tick.done){
tick.done=true;
bring();
}
};
const again=()=>{
const anew=fit();
sizes();
if(anew){
beats(settled());
lose();
flood();
}
if(!calm)return;
if(!band)clear();
crawl(lowPower?24:60);
if(past()>0)walk.settle(scroll(),60);
both(0);
};

let replanted=false;
const redo=()=>{
const v=past();
tick(0.4);
if(v<1){
const jump=move();


const swap=replanted&&!jump;
beats(swap?6:24);
if(jump)flood();
crawl(jump?(lowPower?24:60):swap?6:14,swap?0.835:undefined);
}
replanted=false;
if(v>0)walk.settle(scroll(),40);
clear();
both(0);
};

let queued=0;
const soon=()=>{
if(queued)return;
queued=requestAnimationFrame(()=>{
queued=0;
redo();
});
};
const stopped=async()=>{
flood();


crawl(lowPower?36:130);
show(0);
if(!band)await setOut();
redo();
addEventListener('scroll',soon,{passive:true});


listen(walking,soon);
if(asked.has('still'))document.title+=' ready';
};

export const photograph=(u,warm=0)=>{
if(band){
flood();
crawl(lowPower?36:130);
show(0);
return;
}
if(!walk)return setOut().then(()=>photograph(u,warm));
const top=(e)=>e.getBoundingClientRect().top+scrollY;
const stops=[0,top($('.pause')),...walk.stops()],
i=Math.min(Math.floor(u),stops.length-1),
end=document.documentElement.scrollHeight-plate.H;
scrollTo(0,i+1<stops.length?mix(stops[i],Math.min(stops[i+1],end),u-i):stops[i]);
if(past()<1){
move();
beats(110);
flood();
for(let k=0;k<30;k++){
tick(0.1);
if(k%5===0)beats(1);
crawl(4+warm/15);
}
}
if(past()>0){
walk.settle(scroll(),90);
for(let k=0;k<Math.min(30,4+warm/2);k++)walk.tick(scroll(),0.06);
if(walk.where()>walk.END-60)for(let k=0;k<45;k++)walk.drift(0.06);
}
clear();
both(0);
};

const run=(n)=>{
for(let i=0;i<n;i++){
const v=past();
tick(0.05);
if(v<1)go(0.05,table.gpu.soft?2:3);
if(v>0)walk.tick(scroll(),0.05);
}
both(0.05);
};

const ease=(gap)=>{
slow=gap>(band?45:27)?slow+1:Math.max(0,slow-0.5);
if(slow<14)return;
slow=0;
if(table.scale>0.55){
table.scale*=0.8;
fit();
sizes();
}else{
if(table.most>0.4)table.most*=0.75;
light=true;
}
};
const frame=(gap)=>{
const dt=Math.min(gap/1000,0.05),
real=Math.min(gap/1000,0.4);
ease(gap);
tick(dt);
if(!band&&!walk&&scroll()>plate.H*0.4)setOut();
const v=past();
if(walk&&v<=0){
if(scroll()<plate.H*0.3)walk.again();
if(scroll()<walk.from())walk.warm();
}
if(v>0)walk.tick(scroll(),dt,real,light||table.gpu.soft);
clear();
if(v<1){
owed=Math.min(owed+dt*60,2.6);
let n=Math.floor(owed);
if(!n&&above()!==plate.top)n=1;
owed=Math.max(0,owed-n);
go(real,table.gpu.soft?Math.min(n,1):n);
}
both(dt);
};
const roll=()=>{
const next=(now)=>{
const gap=Math.max(0,now-last);
if(gap>1500)last=now;
else if(!band||gap>=30){
last=now;
frame(gap);
}
};
whileVisible(next,{
resume(time){
last=time;
},
target:canvas,
});
};
export const begin=async(load)=>{
fetchWalk=load;
await prepared(table.gpu.gl);
fit();
beats(calm?70:10,calm?0.1:0.08);
const turns=band
?null
:pageTurns('.first, .pause, .talks, .posts-map, .last',{
reveal(_,pause,control){
const studio=$('.studio',pause);
const bottom=control.getBoundingClientRect().bottom-studio.getBoundingClientRect().top;
let over=Math.max(0,bottom+TOOL_SPACE-innerHeight);
if(over&&getComputedStyle(studio).position==='sticky')
over+=pause.offsetHeight-studio.offsetHeight;
scrollTo({top:pause.getBoundingClientRect().top+scrollY+over,behavior:'instant'});
},
});
let q=0;
addEventListener('resize',()=>{


turns?.fit();
clearTimeout(q);
q=setTimeout(again,120);
});
apps.onFrame(({app})=>{
here=0;
tick.done=false;
change(app);
if(still){
replanted=true;
soon();
}
});
Object.assign(window,{
photograph,
world:{
give,
run,
bring,
fewer:()=>fewer(before.length),
after,
plate,
beats,
table,
get walk(){
return walk;
},
},
});
if(pinned)return band?undefined:setOut();
if(still)return stopped();
go(0.016,1);
show(0);
listen(walking);
if(!band){


if(scroll()>plate.H)setOut();
else if(!lowPower)setTimeout(()=>whenVisible().then(setOut),900);

document.fonts.ready.then(()=>{
turns?.fit();
lay();
sizes();
});
}
roll();
};
