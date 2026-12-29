/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{mix}from'/remix/parts/kit/shape.js';
import{$,pinned,still}from'./page.js';
import{apps}from'/remix/parts/apps.js';
import{draw}from'/remix/parts/marks.js';
import{cast,spelling}from'/remix/parts/words.js';

const FUSE=2.6,
BREAK=1.15,
LOST=45,
INK=96;

const RUN=[
[0.43,-0.474],
[0.316,-0.5],
[0.224,-0.402],
[0.13,-0.28],
];
const FLOW={attract:1,orbit:2,pour:3,pop:4};
const inks=new Map();
const ink=(app)=>{
if(!inks.has(app.slug)){
const c=Object.assign(document.createElement('canvas'),{width:INK,height:INK}),
x=c.getContext('2d',{willReadFrequently:true});
draw(x,app,INK/2,INK/2,INK);

const pixels=x.getImageData(0,0,INK,INK).data;
const mask=new Uint8Array(INK*INK);
for(let i=0;i<mask.length;i++)mask[i]=pixels[i*4+3];
if(inks.size>=5)inks.delete(inks.keys().next().value);
inks.set(app.slug,mask);
}
return inks.get(app.slug);
};

export class Studio{
constructor(w){
this.w=w;
this.spot=w.place.spots.find((g)=>g.key==='studio');
this.app=apps.app;
this.burst=false;
this.fuse=this.later=this.crack=this.mend=0;
this.next=null;
this.itself=5;
this.said=$('.said');
this.button=$('[data-do="fuse"]');
apps.onFrame(({app,d})=>this.#change(app,d));
}

get says(){
return this.#scene(this.app,this.burst);
}
get letters(){
return!!this.app?.spell?.length;
}

get mark(){
const a=this.spot.aspect;
return this.app?[a/2,0.262,Math.min(0.198,a*0.22)]:[a/2,0.29,Math.min(0.24,a*0.27)];
}
#scene(app,burst){
const g=this.spot,
a=g.aspect,
{mark}=this;
if(!app)return{g,key:'mark',what:{mark}};
const{before,after}=spelling(app);
if(!after)
return{
g,
key:`app ${app.slug}`,
what:{emblem:{ink:ink(app),side:INK},emblemAt:[a/2,0.6,Math.min(0.37,a*0.39)]},
};
return{
g,
key:`${app.slug} ${burst?'after':'before'}`,
what:{
mark,
word:burst?after:before,
wordAt:[0,0.585,a,0.415,0.05],
split:before.length,
},
};
}

wish(){
if(!this.spot)return;
const list=apps.list;
if(!list.length)return void this.w.wordOf(this.says);
const at=list.indexOf(this.app);
const order=[0,1,-1,2,-2].slice(0,list.length);
for(const d of order){
const app=list[(at+d+list.length)%list.length];
this.w.wordOf(this.#scene(app,false));
if(app.spell?.length)this.w.wordOf(this.#scene(app,true));
}
}

light(){
this.itself=0;
if(!this.letters||this.fuse>0||this.later>0||this.app!==apps.app)return;
if(still){
this.burst=!this.burst;
this.#tell();
return this.w.redraw();
}
this.burst=false;
this.fuse=FUSE;
this.w.sound.play('fuse',{len:FUSE});
}
boom(){
const{w}=this;
Object.assign(this,{fuse:0,later:BREAK,crack:1,itself:0,mend:12});
this.next=()=>(this.burst=true);
w.flash=w.hurt=1;
w.lost=LOST;
w.glasses.crack(w.glasses.get('tumbler'),true);
w.duo?.bang(BREAK);
w.sound.play('bang');
w.misspell();
}

#change(app,d){
const{w}=this;
this.fuse=this.later=this.itself=this.crack=0;
this.next=null;
this.burst=false;
this.app=app;
if(this.said)this.said.textContent='';
if(this.button)this.button.disabled=false;
w.stage.old=true;
if(still||!this.near)return w.redraw();
if(w.to?.g===this.spot){
const start=w.from?.g===this.spot&&w.s<0.5?w.from:w.to;
w.to=this.says;
w.from=start;
w.s=start.key===w.to.key?1:0.035;
}
w.sound.play('slosh');
w.duo.leap(d);
}
#tell(){
if(!this.said)return;
const{before,after}=spelling(this.app);
this.said.textContent=this.burst&&after!==before?`${cast.dog} brought it back as ${after}.`:'';
}

get near(){
const{spot,w}=this;
return!!spot&&spot.y-w.sy<w.place.H-60&&spot.y+spot.h-w.sy>60;
}
advance(dt){
const{w}=this,
here=w.to?.g===this.spot;
if(this.itself>0&&here&&w.s>=1&&!still&&!pinned&&this.letters){
this.itself-=dt;
if(this.itself<=0)this.light();
}
if(this.fuse>0&&(this.fuse-=dt)<=0)this.boom();
if(this.later>0&&(this.later-=dt)<=0){
this.later=0;
this.next();
this.#tell();
}

if(!this.later&&w.s>=1)this.crack=0;
if(this.mend>0&&(this.mend-=dt)<=0)w.glasses.crack(w.glasses.get('tumbler'),false);
if(this.button)this.button.disabled=this.fuse>0||this.later>0;
}

get more(){
const{w}=this,
inside=w.from?.g===this.spot&&w.to?.g===this.spot,
driven=inside&&w.s<1?(w.duo?.way??0):0,
shiver=!this.crack&&this.later>0?0.12:0;
return{
uCrack:Math.max(shiver,this.crack*mix(1,0.8,this.later/BREAK)),
uHerd:driven,
uKeep:+(inside&&this.letters&&!driven),
uFlow:driven?(FLOW[apps.app?.motion]??0):0,
};
}

get spark(){
if(this.fuse<=0)return null;
const[cx,cy,r]=this.mark,
k=(1-this.fuse/FUSE)*(RUN.length-1),
i=Math.min(RUN.length-2,Math.floor(k)),
at=RUN[i].map((v,j)=>mix(v,RUN[i+1][j],k-i));
return[cx+at[0]*r,cy+at[1]*r];
}

touched(x,y){
const{w,spot}=this;
if(w.to?.g!==spot||this.fuse>0||this.burst)return;
const[cx,cy,r]=this.mark,
px=spot.x+(cx+RUN[0][0]*r)*spot.h,
py=spot.y-w.sy+(cy+RUN[0][1]*r)*spot.h;
if(Math.hypot(x-px,y-py)<spot.h*0.08)this.light();
}
}
