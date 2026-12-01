import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const source = await fs.readFile(new URL('../dist/color-engine.js',import.meta.url),'utf8');
const color = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
assert.equal(color.normalizeHex(' #abc '),'#AABBCC');
assert.equal(color.normalizeHex('abc123'),'#ABC123');
for(const bad of ['#GG0000','#12345','red','','#12345678',null]) assert.equal(color.normalizeHex(bad),null);
assert.deepEqual(color.hexToRgb('#00FF80'),{r:0,g:255,b:128});
assert.deepEqual(color.hexToHsl('#FF0000'),{h:0,s:100,l:50});
assert.equal(color.rgbToHex(0,255,128),'#00FF80');
assert.equal(color.hslToHex(360,100,50),'#FF0000');
assert.equal(color.hslToHex(-120,100,50),'#0000FF');
assert.equal(color.contrast('#000','#FFF'),21);
assert.equal(color.contrast('#836F91','#836F91'),1);
assert.equal(color.readableText('#FFF'),'#000000');
assert.equal(color.readableText('#000'),'#FFFFFF');
assert.equal(color.colorInfo('#000').cmyk,'0, 0, 0, 100%');
for(let i=0;i<400;i++) {
  const hex=color.rgbToHex((i*67)%256,(i*137)%256,(i*229)%256);
  assert.equal(color.hslToHex(color.hexToHsl(hex)),hex,`RGB/HSL roundtrip ${hex}`);
}
for(const seed of ['#000000','#FFFFFF','#808080','#FFE3A7','#A7B892','#D8B4B6','#375C63','#FF0000']) {
  for(const mode of ['analogous','complementary','split','triadic','monochromatic']) {
    for(const count of [2,5,8,12]) {
      const palette=color.generateHarmony(seed,mode,count);
      assert.equal(palette.length,count);
      assert.equal(new Set(palette).size,count,`${seed} ${mode} distinct colors`);
      assert.equal(palette[0],seed);
      palette.forEach(hex=>assert.match(hex,/^#[0-9A-F]{6}$/));
    }
  }
}
// Simulate three known color regions and transparency without a browser dependency.
const pixels = new Uint8ClampedArray([
  ...Array.from({length:50},()=>[220,160,170,255]).flat(),
  ...Array.from({length:30},()=>[50,90,70,255]).flat(),
  ...Array.from({length:20},()=>[240,230,200,255]).flat(),
  ...Array.from({length:20},()=>[0,0,0,0]).flat()
]);
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:pixels})})})};
const extracted=color.extractPalette({naturalWidth:12,naturalHeight:10},3);
assert.deepEqual(extracted,['#DCA0AA','#325A46','#F0E6C8']);
assert.throws(()=>color.extractPalette({width:0,height:0}),/loading/);
delete globalThis.document;
console.log('Color engine checks passed: hex validation, conversions, contrast, 160 harmonies, image clustering.');
