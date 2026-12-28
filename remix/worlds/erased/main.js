/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(await surface(document.querySelector('canvas.view'),{colour:false}))
(["/remix/worlds/erased/scene.js","/remix/worlds/erased/coal/gl.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/erased/coal/sheet.js","/remix/worlds/erased/coal/marks.js","/remix/worlds/erased/coal/figures.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/erased/coal/pastel.js","/remix/parts/marks.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
