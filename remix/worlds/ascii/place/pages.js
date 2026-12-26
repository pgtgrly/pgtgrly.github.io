/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{PAGE,SLOTS}from'../letters/kinds.js';

export class Pages{
constructor(words){
this.list=[];
this.add(words.about);
this.add(words.sea);
this.add(words.sun);
this.add(words.sky);
this.add(words.about);
if(this.list.length!==PAGE.light+1)throw new Error('the first pages are out of order');
}

add(text,corners=null,node=null){
this.list.push({text:text||'.',corners,node});
return this.list.length-1;
}
get room(){
return SLOTS-this.list.length;
}
}
