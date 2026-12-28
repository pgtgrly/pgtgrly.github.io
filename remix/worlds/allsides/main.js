/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(await surface(document.querySelector('canvas.view')))
(["/remix/worlds/allsides/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/worlds/allsides/room/mobile.js","/remix/parts/marks.js","/remix/worlds/allsides/room/thing.js","/remix/parts/kit/shape.js","/remix/worlds/allsides/room/paint.js","/remix/worlds/allsides/room/gl.js","/remix/parts/kit/strokes.js","/remix/worlds/allsides/room/cut.js","/remix/worlds/allsides/room/things.js","/remix/worlds/allsides/room/instruments.js","/remix/worlds/allsides/room/objects.js","/remix/worlds/allsides/room/studio.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
