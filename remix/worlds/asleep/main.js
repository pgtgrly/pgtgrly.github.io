/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(await surface(document.querySelector('canvas.view')))
(["/remix/worlds/asleep/scene.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/reader.js","/remix/worlds/asleep/fur/gl.js","/remix/worlds/asleep/fur/light.js","/remix/worlds/asleep/fur/coat.js","/remix/worlds/asleep/fur/place.js","/remix/worlds/asleep/fur/beast.js","/remix/parts/kit/shape.js","/remix/worlds/asleep/fur/blocks.js","/remix/parts/kit/strokes.js","/remix/worlds/asleep/fur/heap.js","/remix/worlds/asleep/fur/toys.js","/remix/parts/marks.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
