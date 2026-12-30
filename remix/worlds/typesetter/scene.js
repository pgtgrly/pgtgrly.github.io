/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{stage}from'./stage.js';
import{loaded}from'/remix/parts/faces.js';
import{apps}from'/remix/parts/apps.js';

const set=loaded.then(stage);

window.loading?.wait(
set.then((press)=>press?.all()).finally(()=>document.documentElement.classList.remove('developing')),
);
const press=await set;
if(press){
apps.onFrame(({app,d})=>press.act(()=>press.change(app,d)));
if(apps.app)press.change(apps.app,0);

document
.querySelectorAll('[data-tap]')
.forEach((button)=>
button.addEventListener('click',()=>press.act(()=>press.tapped(button.closest('.stop')))),
);
document.querySelector('.line a[href="#top"]')?.addEventListener('click',(e)=>{
e.preventDefault();
press.again();
scrollTo({top:0,behavior:press.calm?'instant':'smooth'});
document.querySelector('.skip')?.focus({preventScroll:true});
});
}
