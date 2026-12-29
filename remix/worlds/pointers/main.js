/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(await surface(document.querySelector('.view'),{colour:'half'}))
(["/remix/worlds/pointers/scene.js","/remix/parts/visible.js","/remix/parts/linking.js","/remix/worlds/pointers/wild/gl.js","/remix/worlds/pointers/wild/shore.js","/remix/worlds/pointers/wild/beasts.js","/remix/worlds/pointers/wild/flock.js","/remix/worlds/pointers/wild/day.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/parts/speller.js","/remix/parts/reader.js","/remix/parts/marks.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
document.documentElement.classList.remove('deep','lit');
reportError(e);
});
