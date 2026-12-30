/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{lowPower,painted}from'/remix/parts/surface.js';
import{load}from'./load.js';
import{kindle,leave}from'./kindle.js';
kindle(0.12);
if(lowPower){
await painted();
await (["/remix/worlds/ruins/prints.js","/remix/worlds/ruins/pace.js","/remix/parts/kit/shape.js","/remix/worlds/ruins/place.js","/remix/parts/visible.js","/remix/worlds/ruins/fetch.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./prints.js')).catch((error)=>{
console.info('The walk could not be shown. The words are still here, in front of the gate.',error);
leave();
});
}else{

load('gate').then(()=>{
kindle(0.3);
load('street');
});
const walk=Promise.all([
(["/remix/worlds/ruins/walk.js","/remix/parts/sound/button.js","/remix/parts/visible.js","/remix/parts/sound/page.js","/remix/parts/kit/three.min.js","/remix/parts/kit/world.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/parts/kit/geo.js","/remix/parts/kit/nature.js","/remix/worlds/ruins/place.js","/remix/worlds/ruins/stone.js","/remix/worlds/ruins/tiles.js","/remix/worlds/ruins/sight.js","/remix/worlds/ruins/lean.js","/remix/worlds/ruins/stones.js","/remix/worlds/ruins/plain.js","/remix/worlds/ruins/green.js","/remix/worlds/ruins/star.js","/remix/worlds/ruins/alive.js","/remix/parts/kit/life.js","/remix/parts/kit/studio.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/ruins/font.js","/remix/worlds/ruins/shapes.js","/remix/parts/speller.js","/remix/worlds/ruins/casting.js","/remix/parts/marks.js","/remix/worlds/ruins/guide.js","/remix/worlds/ruins/pace.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./walk.js')),
(["/remix/parts/kit/look.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/parts/kit/look.js')),
(["/remix/parts/kit/life.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/parts/kit/life.js')),
(["/remix/parts/kit/studio.js","/remix/parts/kit/three.min.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/parts/kit/studio.js')),
(["/remix/parts/kit/mascot.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js","/remix/parts/kit/mascot-flat.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/parts/kit/mascot.js')),
(["/remix/worlds/ruins/shapes.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/geo.js","/remix/worlds/ruins/lean.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./shapes.js')),
(["/remix/worlds/ruins/casting.js","/remix/parts/kit/three.min.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/parts/marks.js","/remix/worlds/ruins/shapes.js","/remix/worlds/ruins/lean.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./casting.js')),
]);
walk.then(()=>kindle(0.24)).catch(()=>{});
await import('/remix/worlds/ruins/start-kit.js');
if(!document.documentElement.classList.contains('js'))leave();

if(new URLSearchParams(location.search).has('u'))document.documentElement.classList.add('drawn');
}
