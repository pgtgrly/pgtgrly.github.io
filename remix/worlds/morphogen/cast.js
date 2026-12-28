/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{compileScene}from'/remix/parts/linking.js';
import{whenIdle}from'/remix/parts/visible.js';
import*as T from'/remix/parts/kit/three.min.js';
import{studio,V3}from'./coat.js';
import{dial}from'./dial.js';
import words from'/remix/parts/words.js';
import{PLACES}from'./places.js';
import{$$,S,r,cam,scene,pin,still,held}from'./set.js';
import{lay}from'./layout.js';


export const acts=$$('[data-cast]').flatMap((el)=>
el.dataset.cast
.split(' ')
.filter((k)=>PLACES[k].here??true)
.map((k)=>({el,k,...PLACES[k],ready:0,seen:false,a:null,look:V3(),hot:false,make:{}})),
);
export const who=Object.fromEntries(acts.map((c)=>[c.k,c]));
for(const c of acts)c.back=who[c.on]??c;

const lights=new Map();
export const colourOf=(c)=>c.el.dataset.wall||getComputedStyle(c.el).getPropertyValue('--c').trim();

export function relight(c,colour){
if(!lights.has(colour))lights.set(colour,studio(r,colour));
c.env=lights.get(colour).texture;

for(const[key,target]of lights){
if(acts.some((a)=>a.env===target.texture))continue;
lights.delete(key);
target.dispose();
}
c.a.group.traverse((o)=>{
if(o.material&&'envMap'in o.material)o.material.envMap=c.env;
});
}
function arrive(c,body){
c.a=new c.of(body);
relight(c,colourOf(c));
if(c.cut)c.plane=new T.Plane(V3(0,1,0),0);
c.a.group.traverse((o)=>{
if(!o.material||!('envMap'in o.material))return;
o.material.envMapIntensity=0.78;
if(c.plane)o.material.clippingPlanes=[c.plane];
});
c.hairs=c.a.b.fur?.geometry.instanceCount;
scene.add(c.a.group);

c.prepared=true;
if(r.getContext().getExtension('KHR_parallel_shader_compile')){
c.prepared=false;
compileScene(r,c.a.group,cam,scene)
.catch(()=>{})
.then(()=>{
c.prepared=true;
if(c.fresh!=null)c.ready=2;
S.dirty=true;
});
}

c.ready=1;
c.arrived?.(c);
lay();
if(c.want&&c!==acts[0])c.w.postMessage({t:'grow'});
S.dirty=true;
next();
}
function dress(c,{a,h}){
c.a.b.skin(a,h);


c.w.postMessage({t:'reuse',a,h},h?[a.buffer,h.buffer]:[a.buffer]);
if(c.fresh==null&&c===acts[0]&&!held)c.w.postMessage({t:'resume',still:false});
if(c.prepared)c.ready=2;
c.fresh=performance.now();
S.dirty=true;
if(still)for(let i=0;i<40;i++)move(c,0.05);
}
export function hire(c){
if(c.w)return;
c.w=new Worker('/remix/worlds/morphogen/grow.js',{type:'module'});
c.w.onmessage=({data:m})=>(m.t==='body'?arrive(c,m):dress(c,m));
c.w.onerror=(e)=>console.info('grow',e.message);
c.w.postMessage({
t:'make',
name:c.of.form,
letters:c.of.letters,
say:(words.name||'').toUpperCase(),

still:held||c===acts[0],
quality:S.small?0.62:1,
mode:{...dial(c.v),small:S.small},
...c.make,
});
}

function next(){
if(pin!=null)return;
const c=acts.find((o)=>!o.w&&o.top<scrollY+S.H*2.6&&o.top+o.high>scrollY-S.H);
if(c)whenIdle(()=>hire(c),{timeout:1500});
}

export function move(c,dt){
if(!c.a)return;
if(c.step)c.step(c,dt);
else c.a.update(dt,c.look,c.hot);
}


export const wash=(c)=>c.w?.postMessage({t:'wash'});
export function regrow(c,v){
c.v=v;
if(c.a?.U.uRose)c.a.U.uRose.value=v<0.32?1:0;
c.w?.postMessage({t:'mode',mode:dial(v),wash:true});
}

export const near=(c)=>acts.filter((o)=>c.el.contains(o.el));
