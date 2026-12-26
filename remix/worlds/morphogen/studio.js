/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{apps}from'/remix/parts/apps.js';
import{loops}from'/remix/parts/marks.js';
import{before,after}from'/remix/parts/words.js';
import{V3}from'./coat.js';
import{FLAT}from'./forms/index.js';
import{$,S,still,held,pin}from'./set.js';
import{acts,who,move,regrow,wash}from'./cast.js';
import{stars}from'./burst.js';
import{turnTo,KINDS}from'./knob.js';
import{sound}from'./noises.js';

const{puffer,boxfish,flounder,botch,fetch}=who,
out=$('.after'),
fuse=$('.fuse'),
say=(t)=>{
if(out)out.textContent=t;
},
wick=V3();
const WAIT=8;
let whole=false,
watched=0,
touched=false,
burning=-1;


export function light(){
if(!puffer?.a)return;
touched=true;
if(still)return bang();
if(burning>=0||botch?.a?.goal)return;
if(botch?.a)botch.a.light(wick,caught);
else caught();
}
function caught(){
if(!puffer.a.tap())return;
burning=0;
say('Lit.');
sound.play('fuse');
}
export function bang(){
burning=-1;
S.shake=held?0:1;
sound.play('burst');
const at=puffer.a.group.position;
stars.go(at.x,at.y,puffer.at.s);
for(const c of acts){
if(c===puffer)continue;
const other=KINDS.filter((v)=>Math.abs(v-c.v)>0.2);
regrow(c,other[(Math.random()*other.length)|0]);
}
for(const c of[botch,fetch])
if(c?.a){
c.a.fear=0.5;
c.a.glad=3.2;
}
document.documentElement.classList.add('banged');
setTimeout(()=>document.documentElement.classList.remove('banged'),900);
if(!boxfish||apps.at)return say('Every other coat on this page changed.');
whole=!whole;
boxfish.a?.tap();
settle(boxfish);
say(
whole
?`${before} is ${after} now. Every other coat on this page changed too.`
:`Back to ${before}. Every coat on this page changed.`,
);
}


const picture=(app)=>({loops:loops(app,2.5),...FLAT.mark});
let shown=apps.app,
flat=!boxfish;
if(flounder)flounder.make={picture:shown&&picture(shown)};
if(!flat&&flounder)flounder.asleep=true;
apps.on(({app})=>{
shown=app;
flat=!boxfish||apps.at>0;
sound.play('dab');
if(flat&&flounder){
flounder.asleep=false;
flounder.make={picture:picture(app)};
flounder.w?.postMessage({t:'picture',picture:picture(app)});
}
settle(boxfish);
settle(flounder);
});

function settle(c){
S.dirty=true;
if(still&&c?.a)for(let i=0;i<60;i++)move(c,0.05);
}


if(boxfish)
boxfish.step=(c,dt)=>c.a.update(dt,c.look,c.hot,{more:whole?1:0,off:flat?1:0});
if(flounder)
flounder.step=(c,dt)=>{
c.a.want=flat&&c.ready>1?1:0;
c.a.update(dt,c.look,c.hot);
};
if(puffer){
puffer.arrived=()=>(stars.mesh.material.envMap=puffer.env);
puffer.step=(c,dt)=>{
if(c.close&&!touched&&pin==null&&!apps.at&&(watched+=dt)>WAIT)light();
if(burning>=0)burning+=dt;
if(burning>1.3)for(const o of[botch,fetch])if(o?.a)o.a.fear=0.35;
if(c.a.update(dt,c.look,c.hot))bang();
c.a.star.getWorldPosition(wick);
};
}


export const taps={
puffer:light,
boxfish:(c)=>{
c.a.tap();
sound.play('bubble');
},
flounder:()=>{
wash(flounder);
sound.play('water');
},

botch:(c)=>{
const at=KINDS.findIndex((v)=>Math.abs(v-S.now.v)<0.17),
v=KINDS[(at+1)%KINDS.length];
c.a.glad=1.4;
sound.play('hello');
turnTo(v);
for(const o of[puffer,boxfish,botch,fetch])if(o)regrow(o,v);
},

fetch:(c)=>{
sound.play('bark');
if(still)return wash(c);
c.a.tap(()=>{
wash(c);
sound.play('water');
});
},
};
fuse?.addEventListener('click',light);
export const state=()=>({whole,flat,shown,burning});
