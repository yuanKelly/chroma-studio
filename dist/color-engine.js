const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));
const wrapHue = h => ((Number(h) || 0) % 360 + 360) % 360;

/** Accept 3- or 6-digit CSS hex, with or without #. Invalid input returns null. */
export function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  let hex = value.trim().replace(/^#/, '');
  if (/^[\da-f]{3}$/i.test(hex)) hex = [...hex].map(c => c + c).join('');
  return /^[\da-f]{6}$/i.test(hex) ? '#' + hex.toUpperCase() : null;
}

function requireHex(value) {
  const hex = normalizeHex(value);
  if (!hex) throw new TypeError('Enter a valid 3- or 6-digit hex color.');
  return hex;
}

export function hexToRgb(value) {
  const hex = requireHex(value);
  return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}

export function rgbToHex(r, g, b) {
  if (Array.isArray(r)) [r, g, b] = r;
  else if (r && typeof r === 'object') ({ r, g, b } = r);
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Hue in degrees; saturation and lightness in percentages. */
export function hexToHsl(value) {
  let { r, g, b } = hexToRgb(value);
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = wrapHue(h * 60);
  }
  return { h, s: s * 100, l: l * 100 };
}

export function hslToHex(h, s, l) {
  if (h && typeof h === 'object') ({ h, s, l } = h);
  h = wrapHue(h); s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const channels = h < 60 ? [c,x,0] : h < 120 ? [x,c,0] : h < 180 ? [0,c,x] : h < 240 ? [0,x,c] : h < 300 ? [x,0,c] : [c,0,x];
  return rgbToHex(channels.map(v => (v + m) * 255));
}

function linear(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
function luminance(hex) { const { r,g,b } = hexToRgb(hex); return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b); }

/** WCAG relative luminance contrast ratio, in the inclusive range 1–21. */
export function contrast(first, second) {
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

export function readableText(background) {
  return contrast(background, '#FFFFFF') > contrast(background, '#000000') ? '#FFFFFF' : '#000000';
}

/** The seed is always first. Remaining colors follow the selected hue relationship. */
export function generateHarmony(value, mode = 'analogous', count = 5) {
  const seed = requireHex(value), {h,s,l} = hexToHsl(seed);
  count = Math.round(clamp(count, 1, 12));
  const offsets = {
    analogous: [0, -28, 28, -52, 52, -78, 78, -104, 104, -130, 130, 180],
    complementary: [0, 180, 0, 180, 0, 180, 0, 180, 0, 180, 0, 180],
    split: [0, 150, 210, 150, 210, 0, 150, 210, 0, 150, 210, 0],
    triadic: [0, 120, 240, 120, 240, 0, 120, 240, 0, 120, 240, 0]
  };
  const kind = mode in offsets || mode === 'monochromatic' ? mode : 'analogous';
  const result = [seed];
  // Spread monochrome shades over the available lightness range, including achromatic seeds.
  const lightnessStops = Array.from({length: count + 3}, (_, i) => 10 + i * 82 / (count + 2))
    .sort((a,b) => Math.abs(b-l) - Math.abs(a-l));
  const shifts = [0, 10, 29, -25, 48, -45, 18, -12, 38, -35, 58, -55];
  for (let i = 1; i < count; i++) {
    let shade;
    if (kind === 'monochromatic') {
      let target = lightnessStops.shift();
      while (lightnessStops.length && result.some(c => Math.abs(hexToHsl(c).l - target) < 4)) target = lightnessStops.shift();
      shade = hslToHex(h, s, target);
    } else {
      // Very dark/light and neutral seeds get useful companions instead of repeated black/white.
      const saturation = s < 7 ? 12 + i * 5 : clamp(s * (i % 3 === 0 ? .68 : .9), 12, 88);
      shade = hslToHex(h + offsets[kind][i], saturation, clamp(l + shifts[i], 12, 93));
    }
    // Quantization can merge colors at extreme values. Search lightness for a distinct stop.
    for (let attempt = 0; result.includes(shade) && attempt < 100; attempt++) {
      shade = hslToHex(h + (kind === 'monochromatic' ? 0 : offsets[kind][i]), s, 3 + ((i * 17 + attempt * 7) % 95));
    }
    result.push(shade);
  }
  return result;
}

export function colorInfo(value) {
  const hex = requireHex(value), {r,g,b} = hexToRgb(hex), {h,s,l} = hexToHsl(hex);
  const k = 1 - Math.max(r,g,b) / 255;
  const ink = v => k === 1 ? 0 : Math.round((1 - v / 255 - k) / (1-k) * 100);
  return { hex, rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`, cmyk: `${ink(r)}, ${ink(g)}, ${ink(b)}, ${Math.round(k * 100)}%` };
}

function oklab(r,g,b) {
  r = linear(r); g = linear(g); b = linear(b);
  const l = Math.cbrt(.4122214708*r + .5363325363*g + .0514459929*b);
  const m = Math.cbrt(.2119034982*r + .6806995451*g + .1073969566*b);
  const s = Math.cbrt(.0883024619*r + .2817188376*g + .6299787005*b);
  return [.2104542553*l + .793617785*m - .0040720468*s, 1.9779984951*l - 2.428592205*m + .4505937099*s, .0259040371*l + .7827717662*m - .808675766*s];
}
const distance = (a,b) => (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;

/** Extract actual image colors with weighted k-means in perceptual OKLab space. */
export function extractPalette(image, count = 5) {
  const width = image.naturalWidth || image.videoWidth || image.width;
  const height = image.naturalHeight || image.videoHeight || image.height;
  if (!width || !height) throw new Error('The image has not finished loading.');
  if (typeof document === 'undefined') throw new Error('Image extraction requires a browser canvas.');
  count = Math.round(clamp(count, 1, 12));
  const canvas = document.createElement('canvas'), scale = Math.min(1, 144 / Math.max(width,height));
  canvas.width = Math.max(1, Math.round(width*scale)); canvas.height = Math.max(1, Math.round(height*scale));
  const context = canvas.getContext('2d', {willReadFrequently: true});
  if (!context) throw new Error('Your browser could not open the image canvas.');
  context.drawImage(image,0,0,canvas.width,canvas.height);
  const pixels = context.getImageData(0,0,canvas.width,canvas.height).data, buckets = new Map();
  for (let i=0;i<pixels.length;i+=4) {
    if (pixels[i+3] < 128) continue;
    const [r,g,b] = [pixels[i],pixels[i+1],pixels[i+2]];
    const key = ((r>>3)<<10) | ((g>>3)<<5) | (b>>3);
    const existing = buckets.get(key);
    if (existing) { existing.r+=r; existing.g+=g; existing.b+=b; existing.n++; }
    else buckets.set(key,{r,g,b,n:1});
  }
  if (!buckets.size) throw new Error('This image is fully transparent. Choose another image.');
  const points = [...buckets.values()].map(p => ({...p,r:p.r/p.n,g:p.g/p.n,b:p.b/p.n}));
  points.forEach(p => p.lab = oklab(p.r,p.g,p.b));
  points.sort((a,b)=>b.n-a.n);
  count = Math.min(count,points.length);
  const centers = [points[0].lab.slice()];
  while (centers.length<count) {
    let best, score=-1;
    for (const p of points) {
      const candidate = Math.min(...centers.map(c=>distance(p.lab,c))) * Math.sqrt(p.n);
      if (candidate>score) {score=candidate;best=p;}
    }
    centers.push(best.lab.slice());
  }
  let groups;
  for (let iteration=0;iteration<18;iteration++) {
    groups = centers.map(()=>({n:0,r:0,g:0,b:0,lab:[0,0,0]}));
    for (const p of points) {
      let nearest=0, minimum=Infinity;
      centers.forEach((c,i)=>{const d=distance(p.lab,c);if(d<minimum){minimum=d;nearest=i;}});
      const group=groups[nearest]; group.n+=p.n; group.r+=p.r*p.n; group.g+=p.g*p.n; group.b+=p.b*p.n;
      group.lab=group.lab.map((v,i)=>v+p.lab[i]*p.n);
    }
    let motion=0;
    groups.forEach((g,i)=>{if(g.n){const updated=g.lab.map(v=>v/g.n);motion+=distance(centers[i],updated);centers[i]=updated;}});
    if(motion<.000001)break;
  }
  return [...new Set(groups.filter(g=>g.n).sort((a,b)=>b.n-a.n).map(g=>rgbToHex(g.r/g.n,g.g/g.n,g.b/g.n)))];
}
