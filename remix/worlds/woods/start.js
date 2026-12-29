/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{surface}from'/remix/parts/surface.js';

const powerPreference=document.documentElement.hasAttribute('data-low-power')
?'low-power'
:'high-performance';
if(await surface(document.querySelector('.view'),{depth:true,powerPreference}))(["/remix/worlds/woods/woods.js","/remix/parts/kit/shape.js","/remix/worlds/woods/plant.js","/remix/parts/kit/strokes.js","/remix/worlds/woods/solid.js","/remix/worlds/woods/see.js","/remix/worlds/woods/forms.js","/remix/worlds/woods/crew.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./woods.js'));
