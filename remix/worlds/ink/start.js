/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
import{loaded}from'/remix/parts/faces.js';
const root=document.documentElement,
plain=(e)=>{
console.info('The water could not be set up, so the page is showing its words on dry paper.',e||'');
root.classList.remove('js','lit');
};
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
(["/remix/worlds/ink/ink.js","/remix/worlds/ink/water.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/ink/glass.js","/remix/worlds/ink/paint.js","/remix/worlds/ink/brush.js","/remix/worlds/ink/page.js","/remix/worlds/ink/writing.js","/remix/worlds/ink/landscapes.js","/remix/worlds/ink/pictures.js","/remix/worlds/ink/crew.js","/remix/worlds/ink/pond.js","/remix/worlds/ink/studio.js","/remix/parts/speller.js","/remix/parts/marks.js","/remix/worlds/ink/hand.js","/remix/parts/reader.js","/remix/worlds/ink/paper.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./ink.js')).then((m)=>m.start(loaded)).catch(plain);
};
if(await surface(document.querySelector('.water'),{colour:'half'}))go();
else plain();
