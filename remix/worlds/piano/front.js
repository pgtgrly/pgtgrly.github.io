/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp,mix}from'/remix/parts/kit/shape.js';
import{$,paper,pinned,roll,spare}from'./page.js';
import{World}from'./world.js';
import{Way,Places}from'./way.js';
import{Stage}from'./stage.js';
import{Duo}from'./duo.js';
import{Tiles}from'./tiles.js';
import{Run}from'./run.js';
import{Bang}from'./bang.js';
import{Hands}from'./hands.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{plan,tuneUp}from'./tune.js';
import{apps}from'/remix/parts/apps.js';
import{OFF,TAIL}from'./roll.js';

const OPENING=2.7;
const REST=1.2;
const EASY=0.8;

export class Front extends World{
constructor(card){
super(card);

this.sound=new Sound({...plan,music:null});
this.from=scrollY;
this.lead=0;
this.far=0;
this.stood=0;
this.tiles=new Tiles(this);
this.bang=new Bang(this);
this.run=new Run(this);
this.duo=new Duo(this);
this.stage=new Stage(this,$('[data-cut="stage"]'));
}

open(){
if(!this.fit())return false;
this.duo.listen();
this.tiles.spell(apps.app);
if(this.bang.tune)this.bang.change(apps.app,1);

let reel,end;
apps.words=(from,to,d)=>{
clearTimeout(end);
reel?.cancel();
from.removeAttribute('data-going');
if(this.calm)return;
reel=to.animate([{transform:'translateY('+d*0.55+'em)'},{transform:'none'}],{
duration:280,
easing:'cubic-bezier(.18,.8,.24,1)',
});

end=setTimeout(()=>{
reel.cancel();
reel=null;
},440);
};
this.signal.addEventListener(
'abort',
()=>{
clearTimeout(end);
reel?.cancel();
apps.words=null;
},
{once:true},
);
this.places=new Places(this);
this.hands=new Hands(this);
this.from=scrollY;
this.pos=this.last=this.way.along(this.from).pos;
return true;
}
fit(){
return super.fit(()=>this.lay());
}

lay(){
const{p}=this,
{style}=document.body;

roll.style.transform=roll.style.opacity='';
if(this.places)this.places.was='';
this.roll.fill();
this.bar.which.fill(-1);
if(this.way)this.way.measure();
else this.way=new Way(this);
this.bang.measure();
this.stage.fit(this.roll.at(this.stage.el),p.pit);
const order=$('.say');
const sheet=order&&this.roll.at(order);
if(sheet){
this.tiles.from=Math.min(sheet.y,this.stage.top);
this.tiles.end=Math.max(sheet.y+sheet.h,this.stage.end);
}
this.high=paper.offsetHeight;
style.height=`${Math.ceil(this.way.end+p.H+p.deep)}px`;
}


wind(){
if(this.calm||pinned||scrollY>5)return;
const{p}=this,
bio=$('.bio'),
line=parseFloat(getComputedStyle(bio).lineHeight)||26,
foot=p.yr-p.base+this.roll.at(bio).y-OFF+line;
this.far=clamp(p.by-26-foot,0,this.roll.speed*2.6);
this.lead=-this.far;
this.at=scrollY;
}

#yield(){
this.stood=this.far=0;
if(!this.lead)return;
this.lead=0;
if(this.tape.state==='idle')this.tape.state='home';
}
#itself(){
if(this.calm||pinned)return;
const{way,p,roll}=this,
now=performance.now(),
dt=Math.min(0.5,(now-(this.clock??now))/1000);
this.clock=now;
if(scrollY!==this.at||this.tape.state!=='idle'){
this.at=scrollY;
return this.#yield();
}
this.stood+=dt;
if(this.far){
const k=Math.min(1,this.stood/OPENING);
this.lead=-this.far*(1-k*(1.5-0.5*k*k));
if(k===1)this.lead=this.far=0;
}else if(!spare&&this.stood>REST&&scrollY>way.end+p.deep*0.7){
this.lead+=roll.speed*EASY*Math.min(1,this.stood-REST)*dt;
if(this.lead>roll.long+TAIL-way.pos[2]-(p.by-p.yr))this.#yield();
}
}

jump(){
this.advance(0,true);
}
advance(dt,jump=false){
this.#itself();
this.#scroll(dt,jump);
const{way,tape,bang,p}=this;
this.places.show();
tape.advance(dt);
this.last=this.pos;
this.pos=this.calm?this.want:jump?tape.goal:this.pos+tape.follow(dt);
if(Math.abs(tape.goal-this.pos)<0.02)this.pos=tape.goal;
const moved=Math.abs(this.pos-this.last),
fast=jump?0:moved/Math.max(dt,0.001);
this.pace+=(clamp(fast/200)-this.pace)*Math.min(1,dt*6);
this.pull=mix(this.pull,clamp((this.pos-this.last)/40,-1,1),Math.min(1,dt*8));
if(moved>0.01)this.fresh.paper=true;
this.bar.read(this.last,this.pos);
this.duo.advance(dt);
this.run.advance(dt);
this.tiles.advance(dt);
bang.advance(dt);
this.stage.advance(dt);
way.look(dt);
super.advance(dt);
this.shift=bang.slip*p.pit;
paper.style.transform=`translate3d(${this.shift.toFixed(2)}px,${(p.yr-roll.offsetTop-this.pos).toFixed(2)}px,0)`;
this.#listen(fast);
}
#scroll(dt,jump){
const{way,p}=this;
this.from=this.calm||jump?scrollY:mix(this.from,scrollY,Math.min(1,dt*18));
if(Math.abs(this.from-scrollY)<0.05)this.from=scrollY;
Object.assign(way.view,way.along(this.from));
this.want=way.view.pos+this.lead;
this.see();
if(!p.deep||Math.abs(way.view.pan-this.pan)<0.1)return;
this.pan=way.view.pan;
document.documentElement.style.setProperty('--pan',`${-this.pan.toFixed(1)}px`);
}

#listen(fast){
const{sound}=this;
if(!sound.on||!sound.desk)return;
if(!this.tuned)tuneUp(sound.desk.ctx);
this.tuned=true;
if(this.t-(this.heard??0)<0.12)return;
this.heard=this.t;
sound.steady.paper?.level(clamp(fast/1600,0,1),undefined,0.2);
}

photograph(u,warm){
const{stops}=this.way,
i=Math.min(stops.length-2,Math.floor(u));
scrollTo({top:mix(stops[i],stops[i+1],clamp(u-i)),behavior:'instant'});
this.jump();
this.steps(Math.max(4,warm));
}
steps(n){
for(let i=0;i<n;i++){
this.advance(0.05);
if(i>n-3)this.render();
}
}
}
