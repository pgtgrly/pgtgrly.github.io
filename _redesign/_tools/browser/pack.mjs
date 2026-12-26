/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Packs a JPEG again until it fits: node pack.mjs '{"path": "/…/og.jpg", "most": 300000}'
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import { browser } from './open.mjs';

const { path, most } = JSON.parse(process.argv[2]);
const b = await browser();
const page = await b.newPage();
const jpg = await page.evaluate(
  async ({ data, most }) => {
    const picture = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + data)).blob());
    const c = new OffscreenCanvas(picture.width, picture.height);
    c.getContext('2d').drawImage(picture, 0, 0);
    let blob;
    for (let quality = 0.9; quality > 0.5; quality -= 0.04) {
      blob = await c.convertToBlob({ type: 'image/jpeg', quality });
      if (blob.size <= most) break;
    }
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let text = '';
    for (const x of bytes) text += String.fromCharCode(x);
    return btoa(text);
  },
  { data: readFileSync(path).toString('base64'), most },
);
writeFileSync(path, Buffer.from(jpg, 'base64'));
await b.close();
