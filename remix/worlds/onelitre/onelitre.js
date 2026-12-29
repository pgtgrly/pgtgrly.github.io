/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



export{root,canvas,$,q,pin,still,inner,acts,world,sum};

const root=document.documentElement,
canvas=document.querySelector('.wall'),
$=(s,e=document)=>[...e.querySelectorAll(s)],
q=new URLSearchParams(location.search),
reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
pin=q.has('u'),
still=reduced||q.has('still'),
inner=canvas.dataset.word!==undefined,
acts=inner?[canvas]:$('[data-place]'),
world=(window.world={});
const sum=(a)=>a[0]+a[1]+a[2];

const begin=()=>(["/remix/worlds/onelitre/scene.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/worlds/onelitre/state.js","/remix/parts/kit/shape.js","/remix/worlds/onelitre/stage.js","/remix/parts/surface.js","/remix/parts/speller.js","/remix/worlds/onelitre/gpu.js","/remix/worlds/onelitre/plaster.js","/remix/parts/marks.js","/remix/parts/kit/strokes.js","/remix/worlds/onelitre/light.js","/remix/worlds/onelitre/pigment.js","/remix/worlds/onelitre/ledger.js","/remix/worlds/onelitre/places.js","/remix/worlds/onelitre/crew.js","/remix/worlds/onelitre/measure.js","/remix/worlds/onelitre/step.js","/remix/worlds/onelitre/doings.js","/remix/worlds/onelitre/draw.js","/remix/worlds/onelitre/pace.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));

const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
begin().catch((e)=>{
console.info(
'The wall could not be built, so the page is showing its words alone.',
String(e?.stack||e).slice(0,2400),
);
root.classList.remove('js','lit');
});
};
go();
