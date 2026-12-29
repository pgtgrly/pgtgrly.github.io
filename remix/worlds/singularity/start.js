/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import{surface}from'/remix/parts/surface.js';
import{apps}from'/remix/parts/apps.js';
import{speller}from'/remix/parts/words.js';
import{draw}from'/remix/parts/marks.js';



const sign=document.querySelector('.studio .gleam');
const ink=sign?.getContext('2d');
function reflection({app}){
const print=sign.parentElement.classList.contains('apps');
const show=!!app&&(print||app!==speller);
sign.parentElement.classList.toggle('reflecting',show);
if(!show)return;
ink.clearRect(0,0,144,144);
const light=ink.createLinearGradient(0,8,52,139);
light.addColorStop(0,'#ffefd0');
light.addColorStop(0.48,'#fffdf5');
light.addColorStop(1,{attract:'#ff8c55',orbit:'#bb94fa',pour:'#70f4ff'}[app.motion]??'#ffc375');
if(print){
ink.strokeStyle=light;
for(const r of[60,65]){
ink.lineWidth=r===60?3:1;
ink.beginPath();
ink.arc(72,72,r,-1.7,4.13);
ink.stroke();
}
ink.fillStyle='#ff9754';
ink.beginPath();
ink.arc(52,13,5,0,Math.PI*2);
ink.fill();
}
ink.fillStyle=light;
draw(ink,app,72,72,print?108:149);
}
if(ink){
apps.onFrame(reflection);
reflection(apps);
}

const preserveDrawingBuffer=new URLSearchParams(location.search).has('u');
if(await surface(document.querySelector('.space'),{depth:true,colour:'half',preserveDrawingBuffer})){
(["/remix/worlds/singularity/fall.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/kit/shape.js","/remix/worlds/singularity/page.js","/remix/worlds/singularity/scene.js","/remix/worlds/singularity/crew/crew.js","/remix/worlds/singularity/space/gl.js","/remix/worlds/singularity/glsl/head.js","/remix/worlds/singularity/glsl/figures.js","/remix/worlds/singularity/glsl/scene.js","/remix/worlds/singularity/glsl/things.js","/remix/worlds/singularity/space/letters.js","/remix/parts/kit/strokes.js","/remix/parts/speller.js","/remix/worlds/singularity/space/light.js","/remix/worlds/singularity/space/measure.js","/remix/worlds/singularity/glsl/gas.js","/remix/worlds/singularity/glsl/ice.js","/remix/worlds/singularity/glsl/ray.js","/remix/worlds/singularity/glsl/sky.js","/remix/worlds/singularity/show/show.js","/remix/worlds/singularity/crew/botch.js","/remix/worlds/singularity/space/vec.js","/remix/worlds/singularity/crew/pose.js","/remix/worlds/singularity/show/tiles.js","/remix/worlds/singularity/space/sight.js","/remix/worlds/singularity/crew/fetch.js","/remix/worlds/singularity/show/bomb.js","/remix/worlds/singularity/show/gasmark.js","/remix/worlds/singularity/space/film.js","/remix/worlds/singularity/glsl/lens.js","/remix/worlds/singularity/space/stand.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/singularity/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./fall.js'));
}else{
document.documentElement.classList.remove('js','lit');
const shelf=sign?.closest('.studio')?.querySelector('.apps');
if(shelf&&ink){
sign.parentElement.classList.remove('reflecting');
shelf.prepend(sign);
reflection(apps);
}
}
