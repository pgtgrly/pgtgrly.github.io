/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import words from'/remix/parts/words.js';

const read=(id)=>{
try{
return JSON.parse(document.getElementById(id)?.textContent||'null');
}catch{
return null;
}
};
export const name=words.name;

export const worlds=(read('worlds')??[]).filter((w)=>w.name!=='globes');
export const links={
posts:[...document.querySelectorAll('.s-writing [data-post]')],
talks:[...document.querySelectorAll('.s-talks li a')],
};
export const posts=links.posts.map((a)=>a.textContent.trim());
export const count=+(document.querySelector('.s-writing')?.dataset.posts??posts.length);
export const places=[...document.querySelectorAll('.s-talks li')].map((li)=>li.dataset.place??'');

export const seen=()=>{
try{
return new Set(JSON.parse(localStorage.looks??'{}').seen??[]);
}catch{
return new Set();
}
};

export const noise=(name,nth)=>
document.dispatchEvent(new CustomEvent('noise',{detail:nth===undefined?name:[[name,{nth}]]}));
