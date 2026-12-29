/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Candle}from'./candle.js';
import{Figure}from'./figure.js';
import{Fall,Lake}from'./spill.js';

const KINDS={candle:Candle,lake:Lake,fall:Fall,figure:Figure};




export function mould(spec){
let form;
return{
at(burnt){
form??=new KINDS[spec.kind](spec);
const cast=form.at(burnt);
if(spec.kind==='figure')form=null;
return cast;
},
};
}
