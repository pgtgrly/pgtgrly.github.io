/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(await surface(document.querySelector('.view'),{depth:false,colour:'float'}))
(["/remix/worlds/air/scene.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/sound/page.js","/remix/parts/visible.js","/remix/worlds/air/air/gl.js","/remix/parts/linking.js","/remix/worlds/air/air/flow.js","/remix/worlds/air/air/lens.js","/remix/worlds/air/air/things.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/parts/kit/mascot-flat.js","/remix/parts/marks.js","/remix/parts/speller.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
document.documentElement.classList.remove('deep','lit');
reportError(e);
});
