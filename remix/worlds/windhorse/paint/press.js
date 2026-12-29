/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Printer}from'./printer.js';
let press;
self.onmessage=({data})=>{
if(data.plan)press=new Printer(data.plan);
const image=press.paint(data);
self.postMessage(image,[image.data.buffer]);
};
