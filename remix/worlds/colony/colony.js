/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');
import{surface}from'/remix/parts/surface.js';
import{fitLabels}from'/remix/parts/reader.js';

const sized=()=>
new Promise((go)=>{
const look=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',look);
go();
}
};
addEventListener('resize',look);
look();
});
await sized();


if(document.body.classList.contains('front')){
fitLabels(true);
document.fonts?.ready.then(()=>fitLabels(true));
}
if(await surface(document.querySelector('canvas.world'),{depth:true,colour:'half'})){
await (["/remix/worlds/colony/tour.js","/remix/parts/kit/three.min.js","/remix/worlds/colony/shape.js","/remix/parts/visible.js","/remix/worlds/colony/insects.js","/remix/worlds/colony/species.js","/remix/worlds/colony/body.js","/remix/worlds/colony/lighter.js","/remix/worlds/colony/look.js","/remix/parts/kit/warm.js","/remix/parts/linking.js","/remix/worlds/colony/land.js","/remix/worlds/colony/ants.js","/remix/worlds/colony/nest.js","/remix/worlds/colony/field.js","/remix/worlds/colony/toys.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/strokes.js","/remix/worlds/colony/sugar.js","/remix/parts/marks.js","/remix/worlds/colony/canopy.js","/remix/worlds/colony/raid.js","/remix/worlds/colony/flight.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./tour.js')).catch((e)=>{
console.warn('The colony could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
