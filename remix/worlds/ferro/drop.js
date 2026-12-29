/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



import words from'/remix/parts/words.js';
export{root,canvas,band,q,reduced,pin,still,acts,FORM,scenes,after,WIDE,TALL_,world};

const root=document.documentElement,
canvas=document.querySelector('.drop'),
band=canvas.dataset.drop==='band',
q=new URLSearchParams(location.search),
reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
pin=q.has('u'),
still=reduced||q.has('still');
const acts=[...document.querySelectorAll('.act')],
split=(s)=>
s
.replace(/[.,]/g,'')
.replace(/([a-z])([A-Z])/g,'$1 $2')
.toUpperCase()
.trim()
.split(/[\s|]+/)
.filter(Boolean);
const FORM={ball:0,bomb:1,cat:2,wave:3,nib:4,pool:5,lens:6,emblem:7},
scenes=band
?[{form:'ball',rows:canvas.dataset.wall?[canvas.dataset.wall]:[]}]
:acts.map((a)=>({
form:a.dataset.form,
rows:a.dataset.wall.includes('|')?a.dataset.wall.split('|'):split(a.dataset.wall),
})),
after=split(words.studio?.line?.[1]||'Bang');

const WIDE={
ball:{
rows:[
[-0.92,0.9,0.765,0.27],
[-0.92,0.3,0.14,-0.43],
],
drop:[0.66,-0.31,0.86,1.5],
pitch:50,
},
bomb:{
rows:[
[-0.92,0.24,0.84,0.4],
[-0.92,0.24,0.28,-0.18],
],
alt:[
[-0.92,0.24,0.84,0.46],
[-0.92,0.3,0.36,0.04],
],
drop:[0.62,0.02,0.86,1.7],
crew:[0.45,-0.72,0.74,-0.76,0.33],
pitch:48,
},
lens:{
rows:[
[-0.92,0.36,0.84,0.36],
[-0.92,0.52,0.24,-0.3],
],
drop:[0.34,0.2,0.84,1.0],
pitch:54,
},
wave:{rows:[[-0.92,0.3,0.82,0.06]],drop:[0.64,0.2,0.84,1.5],pitch:46},
nib:{rows:[[-0.92,0.42,0.82,0.16]],drop:[0.66,0.06,0.84,1.9],pitch:50},
pool:{
rows:[
[-0.92,-0.12,0.84,0.38],
[-0.92,0.22,0.26,-0.22],
],
drop:[0.63,0.1,0.84,0.55],
pitch:50,
},
};
const TALL_={
ball:{
rows:[
[-0.9,0.9,0.8,0.52],
[-0.9,0.9,0.42,0.12],
],
drop:[0.02,-0.21,0.96,0.62],
pitch:56,
},
bomb:{
rows:[
[-0.9,0.9,0.86,0.66],
[-0.9,0.9,0.58,0.36],
],
alt:[
[-0.9,0.9,0.86,0.7],
[-0.9,0.9,0.63,0.48],
],
drop:[-0.1,0.085,0.64,0.36],
crew:[0.49,-0.05,0.75,-0.07,0.155],
pitch:52,
},
lens:{
rows:[
[-0.9,0.9,0.84,0.46],
[-0.9,0.9,0.36,-0.1],
],
drop:[0.1,0.35,0.86,1.1],
pitch:58,
},
wave:{rows:[[-0.9,0.9,0.82,0.54]],drop:[0,0.22,0.8,1.3],pitch:52},
nib:{rows:[[-0.9,0.9,0.82,0.56]],drop:[0.16,0.2,0.78,1.6],pitch:52},
pool:{
rows:[
[-0.9,0.3,0.84,0.6],
[-0.9,0.9,0.52,0.26],
],
drop:[0,-0.06,0.84,0.4],
pitch:54,
},
};

const begin=()=>(["/remix/worlds/ferro/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/worlds/ferro/field.js","/remix/parts/marks.js","/remix/parts/speller.js","/remix/worlds/ferro/state.js","/remix/worlds/ferro/stage.js","/remix/parts/kit/shape.js","/remix/parts/kit/strokes.js","/remix/worlds/ferro/gpu.js","/remix/worlds/ferro/light.js","/remix/worlds/ferro/forms.js","/remix/worlds/ferro/crew.js","/remix/parts/kit/mascot-sdf.js","/remix/worlds/ferro/liquid.js","/remix/worlds/ferro/places.js","/remix/worlds/ferro/hands.js","/remix/parts/dwell.js","/remix/worlds/ferro/pace.js","/remix/worlds/ferro/step.js","/remix/worlds/ferro/draw.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));

const world=(window.world={});
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
begin().catch((e)=>{
console.info(
'The drop could not start, so the page is showing its words alone.',
String(e).slice(0,2400),
);
root.classList.remove('js','lit');
});
};
go();
