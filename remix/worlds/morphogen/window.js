/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const lowPower=document.documentElement.hasAttribute('data-low-power');
export const options={
antialias:!lowPower,
alpha:true,
depth:true,
powerPreference:lowPower?'low-power':'high-performance',
};
