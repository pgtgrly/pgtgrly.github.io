/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{Look}from'/remix/parts/kit/look.js';

import'/remix/parts/words.js';
import'./hall.js';
import'./furniture.js';
import'./pics.js';
import'./stack.js';
import'./flock.js';
import'./light.js';
import'./life.js';
import'./search.js';
export{$,$$,root,cv,qs,pin,still,held,V,rad,look};

const $=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)],
root=document.documentElement,
cv=$('.hall'),
qs=new URLSearchParams(location.search),
pin=qs.has('u')?+qs.get('u'):null,
calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
still=qs.has('still')||calm,
held=still||pin!=null,
V=(x,y,z)=>new T.Vector3(x,y,z),
rad=Math.PI/180;
let look=null;
try{
if(!document.createElement('canvas').getContext('webgl2'))throw 0;
look=new Look(cv,{still});
}catch(e){
root.classList.remove('js');
console.info('No WebGL here, so the shelves stay flat.');
}

const begin=()=>(["/remix/worlds/library/scene.js","/remix/worlds/library/state.js","/remix/worlds/library/noises.js","/remix/worlds/library/tune.js","/remix/parts/sound/score.js","/remix/parts/sound/theory.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/worlds/library/room.js","/remix/worlds/library/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/library/stand.js","/remix/worlds/library/pointing.js","/remix/worlds/library/crossing.js","/remix/worlds/library/boards.js","/remix/parts/marks.js","/remix/worlds/library/panels.js","/remix/worlds/library/bomb.js","/remix/worlds/library/company.js","/remix/worlds/library/round.js","/remix/worlds/library/weather.js","/remix/worlds/library/asking.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));

if(look)begin();
