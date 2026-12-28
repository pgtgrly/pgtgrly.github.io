/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const none=(e)=>{
if(e)console.warn(e);
document.documentElement.classList.remove('deep','lit');
document.body.style.setProperty('--band','4.5rem');
};
if(await surface(document.querySelector('canvas.view')))import('./scene.js').catch(none);
else none();
