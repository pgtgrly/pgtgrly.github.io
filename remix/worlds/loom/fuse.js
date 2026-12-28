/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp,TAU}from'/remix/parts/kit/shape.js';
import{label}from'./cloths/medallions.js';
import{after}from'/remix/parts/speller.js';

const STRIKE=0.5,
BURN=3,
STUNNED=0.9,
PATIENCE=9;

const SLIPS=[
[7,11],
[4,-23],
[13,6],
];

export class Fuse{
constructor(w){
this.w=w;
this.dye=0;
this.button=document.querySelector('[data-do="fuse"]');
this.caption();
this.t=-1;
this.burn=0;
this.flash=0;
this.ember={x:0,y:0,k:0};
this.times=0;
this.waited=0;
}
get card(){
const{app}=this.w.apps;
return app&&!app.spell?.length?{app,dye:this.dye}:{times:this.times};
}
caption(){
if(this.button)this.button.textContent=label(this.card);
}
change(d){
const{w,cloth:e}=this;
if(!e)return;
this.stop();
const seen=!w.calm&&w.crew.seen;
if(seen)w.crew.change(d);
e.card=this.card;
e.weave(e.top,e.rows[1],e.card);
const end=seen?e.rows[0]:e.rows[1];
w.figures.send(0,e.y0+e.top,w.D.nx,end-e.top);
w.sound.play('change',{pan:d*0.4});
w.redraw();
}
get cloth(){
return this.w.parts.find((p)=>p.kind==='studio');
}
get lit(){
return this.t>=0;
}

get ready(){
const{w,cloth:e}=this;
return!!e?.weave&&w.weaving.fell>(e.y0+e.rows[1])*w.pitch-4;
}

get seen(){
const{w,cloth:e}=this;
return this.ready&&w.Y<(e.y0+e.art.y)*w.pitch+8&&w.Y+w.H>(e.y0+e.rows[1])*w.pitch;
}
light(){
const{w,cloth:e}=this;
if(!e?.weave||!w.apps.app)return false;
if(this.card.app){
this.dye=(this.dye+1)%3;
this.caption();
this.change(1);
return true;
}
if(this.lit||w.mend.torn||(!w.calm&&!this.ready))return false;

if(w.mend.on)w.mend.end();
if(!this.seen&&!w.pinned)
scrollTo({
top:(e.y0+(w.phone?e.art.y:0))*w.pitch-24,
behavior:w.calm?'instant':'smooth',
});
if(w.calm){
this.times++;
this.#letters();
w.figures.send(0,e.y0+e.rows[0],w.D.nx,e.rows[1]-e.rows[0]);
this.#tell();
return true;
}
this.t=0;
this.waited=1e3;
w.crew.light();
w.sound.play('match',{pan:-0.2});
return true;
}

stop(){
this.t=-1;
this.flash=this.burn=this.ember.k=0;
this.w.mend.end();
}
#letters(){
const e=this.cloth;
e.card=this.card;
e.weave(...e.rows,e.card);
}
step(dt){
this.flash=Math.max(0,this.flash-dt*2.6);
if(!this.lit){
const{w}=this;
if(
w.pinned||
w.calm||
this.waited>PATIENCE||
!this.seen||
w.mend.on||
!w.apps.app?.spell?.length
)
return;
this.waited+=dt;
if(this.waited>PATIENCE)this.light();
return;
}
const was=this.t;
this.t+=dt;
const gone=clamp((this.t-STRIKE)/BURN);
if(gone>0&&gone<1)this.#along(gone,dt);
if(was<STRIKE&&this.t>=STRIKE)this.w.sound.play('fuse',{long:BURN});
if(was<STRIKE+BURN&&this.t>=STRIKE+BURN)this.#bang();
if(this.t>=STRIKE+BURN+STUNNED){
this.t=-1;
this.w.crew.mend();
}
}

#along(gone,dt){
const{w,ember,cloth:e}=this,
{air,spinner,pitch}=w,
{r}=air,
p=e.fuse[Math.round((1-gone)*(e.fuse.length-1))];
ember.x=p[0]*pitch;
ember.y=(p[1]+e.y0)*pitch;
ember.k=1;
if(gone-this.burn>0.004){
this.burn=gone;
spinner.dirty.push([ember.x-40,ember.y-40,ember.x+40,ember.y+40]);
}
if(r()<dt*40)
air.bit(
ember.x,
ember.y-w.Y,
(r()-0.5)*170,
-50-r()*150,
2+r()*5,
[3,1.2+r(),0.3],
0.3+r()*0.5,
1,
);
}
#bang(){
const{w,ember,cloth:e}=this,
{air,pitch}=w,
[x,y,s]=e.heart,
[step,shift]=SLIPS[this.times%SLIPS.length];
ember.x=x*pitch;
ember.y=(y+e.y0)*pitch;
ember.k=0;
this.burn=1;
this.flash=1;
w.mend.begin({
from:e.y0+e.top,
to:e.y0+e.rows[1],
high:Math.ceil((e.rows[1]-e.top)/7),
pace:w.D.nx/0.52,
dir:-1,
torn:{x,y:y+e.y0,wide:s,step,shift},
});
this.times++;
this.#letters();
w.figures.send(0,e.y0+e.top,w.D.nx,e.rows[1]-e.top);
air.push(ember.x,ember.y-w.Y,90,150);
air.wind=1.6;
air.burst(ember.x,ember.y-w.Y,110,[
[0.95,0.32,0.1],
[0.1,0.1,0.12],
[0.92,0.88,0.8],
]);
for(let i=0;i<14;i++){
const a=(i/14)*TAU;
air.bit(ember.x,ember.y-w.Y,Math.cos(a)*520,Math.sin(a)*520,5,[3,1.6,0.4],0.5,1);
}
w.sound.play('bang');
w.crew.bang();
this.#tell();
}

#tell(){
const fresh=this.times===1&&after&&this.w.apps.app?.spell?.length;
document.querySelector('.told').textContent=fresh?`Bang. ${after}.`:'Bang.';
}

whole(){
this.burn=0;
const e=this.cloth;
this.w.figures.send(0,e.y0+e.top,this.w.D.nx,e.rows[1]-e.top);
}
}
