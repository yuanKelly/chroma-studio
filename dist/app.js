import { normalizeHex, hexToRgb, hexToHsl, hslToHex, contrast, readableText, generateHarmony, extractPalette, colorInfo } from './color-engine.js';
import { PALETTES, CATEGORIES } from './palettes.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  shuffle:'<path d="m3 5 3 0c5 0 7 14 12 14h3M3 19h3c2 0 4-3 6-7s4-7 6-7h3"/><path d="m18 2 3 3-3 3m0 8 3 3-3 3"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-7 5 8"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  pointer:'<path d="m5 3 3 17 4-6 7-2z"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0"/>',
  check:'<path d="m5 12 4 4L19 6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.image}</svg>`;
function paintIcons(root = document) { $$('[data-icon]', root).forEach(el => el.innerHTML = icon(el.dataset.icon)); }
const storageKey = 'chroma-palettes-v1';
let saved = [];
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(raw)) saved = raw.filter(p => p && typeof p.name === 'string' && typeof p.id === 'string' && Array.isArray(p.colors) && p.colors.length === 5 && p.colors.every(normalizeHex)).map(p => ({...p,colors:p.colors.map(normalizeHex),names:Array.isArray(p.names)&&p.names.length===5?p.names.map(String):p.colors.map(nameColor)}));
} catch { /* A blocked or empty storage starts a fresh collection. */ }
let view = 'explore', category = 'all', current, selected = 0, locks = [false,false,false,false,false], preview = 'ui', extracted = [], uploadUrl;
const roles = ['Accent','Primary','Secondary','Background','Text'];
const dialog = $('#studio-dialog');
let toastTimer;

function toast(message) {
  const target=$('#export-dialog').open?$('#export-dialog'):dialog.open?dialog:document.body;
  target.append($('#toast'));
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2600);
}
async function copy(text, label = 'Copied to clipboard') {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const area = document.createElement('textarea'); area.value=text; area.style.position='fixed'; area.style.opacity='0'; document.body.append(area); area.select();
      const ok = document.execCommand('copy'); area.remove(); if (!ok) throw new Error('Clipboard unavailable');
    }
    toast(label);
  } catch { toast('Clipboard unavailable. Use Export to download your colors.'); }
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); return true; }
  catch { toast('Browser storage is unavailable. Export your palette to keep it.'); return false; }
}
function samePalette(a,b) { return a.colors.join() === b.colors.join(); }
function isSaved(p) { return saved.some(s => samePalette(s,p)); }
function focusedControl(root, attributes) {
  const focused=document.activeElement;
  if(!root.contains(focused))return null;
  for(const attribute of attributes)if(focused.hasAttribute(attribute))return `[${attribute}="${CSS.escape(focused.getAttribute(attribute))}"]`;
  return null;
}
function toggleSave(p) {
  const index = saved.findIndex(s => samePalette(s,p));
  if(index >= 0) { saved.splice(index,1); toast('Removed from your collection'); }
  else { saved.push(structuredClone(p)); toast('Saved to your collection'); }
  persist(); renderLibrary(); updateSavedButton();
}
function nameColor(hex) {
  const hsl = hexToHsl(hex), {h,s,l}=hsl;
  if(l>95) return 'Porcelain white';
  if(l<9) return 'Midnight ink';
  if(s<10) return l>78?'Silver mist':l>48?'River stone':'Charcoal';
  const colors = (typeof PALETTES !== 'undefined'?PALETTES:[]).flatMap(p=>p.colors.map((hex,i)=>({hex,name:p.names[i]})));
  const rgb=hexToRgb(hex);
  const nearest=colors.map(c=>({...c,d:Object.entries(hexToRgb(c.hex)).reduce((sum,[k,v])=>sum+(v-rgb[k])**2,0)})).sort((a,b)=>a.d-b.d)[0];
  if(nearest && nearest.d<1800) return nearest.name;
  const family = h<18?'Rose':h<45?'Apricot':h<67?'Golden':h<100?'Olive':h<160?'Jade':h<195?'Lagoon':h<250?'Azure':h<290?'Violet':h<330?'Orchid':'Berry';
  return `${l>78?'Soft':l<32?'Deep':s<32?'Muted':'Fresh'} ${family.toLowerCase()}`;
}
function composition(p) {
  if(p.image) return `<img src="./assets/${escape(p.image)}" alt="${escape(p.name)}: an original artistic scene pairing ${escape(p.names.slice(0,3).join(', '))}" loading="lazy">`;
  return `<div class="custom-card-scene" style="${p.colors.map((c,i)=>`--c${i}:${c}`).join(';')}"><div class="package-scene"><div class="box-mock"><b>morrow.</b><span>The daily ritual</span><i class="box-art"></i></div><div class="bottle-mock"><b>m.</b></div></div></div>`;
}
function renderLibrary() {
  const focus=focusedControl($('#library'),['data-save','data-category','data-open','data-copy-palette']);
  $('#saved-count').textContent=saved.length;
  $('#section-title').textContent=view==='saved'?'Your little collection of color.':'A palette for every feeling.';
  $('#section-eyebrow').textContent=view==='saved'?'Keep the good ones close':'A world of color';
  const tabs=$('#category-tabs');
  tabs.innerHTML=CATEGORIES.map(c=>`<button class="category-tab${category===c.id?' active':''}" role="tab" aria-selected="${category===c.id}" data-category="${c.id}">${escape(c.label)}</button>`).join('');
  const query=$('#search').value.trim().toLowerCase();
  const palettes=(view==='saved'?saved:PALETTES).filter(p=>(category==='all'||p.category===category)&&(!query||[p.name,p.description,...(p.tags||[]),...p.names,...p.colors].join(' ').toLowerCase().includes(query)));
  $('#result-count').textContent=`${palettes.length} ${palettes.length===1?'palette':'palettes'} to ${view==='saved'?'revisit':'explore'}`;
  $('#empty-state').hidden=palettes.length>0;
  $('#empty-description').textContent=view==='saved'&&!saved.length?'Tap the bookmark on a palette you love. It will be waiting here.':'Try another color name, mood, or style tab.';
  $('#palette-grid').innerHTML=palettes.map(p=>`<article class="palette-card" data-style="${escape(p.category)}"><button class="card-art" data-open="${escape(p.id)}" aria-label="Explore ${escape(p.name)}">${composition(p)}</button><div class="card-swatches">${p.colors.map((c,i)=>`<button class="card-swatch" style="background:${c};color:${readableText(c)}" data-copy-color="${c}" aria-label="Copy ${escape(p.names[i])}, ${c}" title="${escape(p.names[i])} · ${c}"><span>${c}</span></button>`).join('')}</div><div class="card-meta"><div><button class="card-title" data-open="${escape(p.id)}">${escape(p.name)}</button><div class="card-subtitle">${escape((p.tags||[]).slice(0,2).join(' · ')||'Your custom palette')}</div></div><div class="card-actions"><button class="quick-copy" data-copy-palette="${escape(p.id)}" aria-label="Copy all ${escape(p.name)} colors" title="Copy whole palette">${icon('copy')}</button><button class="save-card ${isSaved(p)?'saved':''}" data-save="${escape(p.id)}" aria-label="${isSaved(p)?'Unsave':'Save'} ${escape(p.name)}" aria-pressed="${isSaved(p)}" title="${isSaved(p)?'Remove from':'Save to'} collection">${icon('bookmark')}</button></div></div></article>`).join('');
  if(focus)($(focus,$('#library'))||$('#search')).focus({preventScroll:true});
}
function findPalette(id) { return saved.find(p=>p.id===id) || PALETTES.find(p=>p.id===id); }
function setView(next) {
  if(next==='builder') { openStudio(PALETTES[0],true); return; }
  if(dialog.open) dialog.close();
  view=['explore','saved','image'].includes(next)?next:'explore';
  category='all'; $('#search').value='';
  $('#hero').hidden=view!=='explore'; $('#library').hidden=view==='image'; $('#image-workspace').hidden=view!=='image';
  $$('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
  history.replaceState(null,'',`#${view}`); renderLibrary();
}
function openStudio(p, isNew=false) {
  if(!p) return;
  current=structuredClone(p); selected=0; locks=[false,false,false,false,false];
  if(isNew) {current.id=`custom-${Date.now()}`;current.name='My color story';current.description='Choose a swatch, find its matches, and make something beautiful.';delete current.image;}
  renderStudio();
  if(!dialog.open) dialog.showModal();
}
function updateSavedButton() { if(!current)return; $('#save-current').innerHTML=`${icon(isSaved(current)?'check':'bookmark')}${isSaved(current)?'Saved':'Save'}`; $('#save-current').setAttribute('aria-pressed',isSaved(current)); }
function renderStudio() {
  const focus=focusedControl($('#studio-swatches'),['data-lock','data-select','data-hex-index','data-color-index']);
  $('#studio-title').textContent=current.name; $('#studio-description').textContent=current.description||'A palette made by you.';
  $('#studio-swatches').innerHTML=current.colors.map((c,i)=>`<div class="studio-swatch ${selected===i?'selected':''}" data-index="${i}"><div class="studio-color" style="background:${c};color:${readableText(c)}"><input type="color" class="color-picker" data-color-index="${i}" value="${c}" aria-label="Edit ${escape(current.names[i])}"><span class="swatch-edit">Edit color</span><button class="lock-button ${locks[i]?'locked':''}" data-lock="${i}" aria-label="${locks[i]?'Unlock':'Lock'} ${escape(current.names[i])}" aria-pressed="${locks[i]}" title="Keep this color when finding matches">${icon(locks[i]?'lock':'unlock')}</button></div><div class="swatch-name" title="${escape(current.names[i])}">${escape(current.names[i])}</div><div class="swatch-fields"><input class="hex-input" data-hex-index="${i}" value="${c}" aria-label="HEX value for ${escape(current.names[i])}" maxlength="7" spellcheck="false"><button class="swatch-copy" data-copy-color="${c}" aria-label="Copy ${escape(current.names[i])}">${icon('copy')}</button></div><div class="color-role">${roles[i]}<button class="select-color" data-select="${i}" aria-label="Inspect ${escape(current.names[i])}">${selected===i?'Selected':'Inspect'}</button></div></div>`).join('');
  updateSavedButton(); renderPreview(); renderDetails();
  if(focus)$(focus,$('#studio-swatches'))?.focus({preventScroll:true});
}
function updateColor(i,hex,render=true) {
  const normalized=normalizeHex(hex);
  if(!normalized) {toast('Use a valid HEX value, such as #A7B892');renderStudio();return;}
  if(current.colors[i]!==normalized) {current.id=`custom-${crypto.randomUUID()}`;delete current.image;}
  current.colors[i]=normalized;current.names[i]=nameColor(normalized);selected=i;
  if(render) renderStudio();
  else {
    const swatch=$(`.studio-swatch[data-index="${i}"]`);
    $('.studio-color',swatch).style.background=normalized;$('.studio-color',swatch).style.color=readableText(normalized);$('.hex-input',swatch).value=normalized;$('.swatch-name',swatch).textContent=current.names[i];$('.swatch-copy',swatch).dataset.copyColor=normalized;
    $('.swatch-name',swatch).title=current.names[i];
    $('.color-picker',swatch).setAttribute('aria-label',`Edit ${current.names[i]}`);
    $('.hex-input',swatch).setAttribute('aria-label',`HEX value for ${current.names[i]}`);
    $('.lock-button',swatch).setAttribute('aria-label',`${locks[i]?'Unlock':'Lock'} ${current.names[i]}`);
    $('.swatch-copy',swatch).setAttribute('aria-label',`Copy ${current.names[i]}`);
    $('.select-color',swatch).setAttribute('aria-label',`Inspect ${current.names[i]}`);
    $$('.studio-swatch').forEach((el,j)=>{el.classList.toggle('selected',i===j);$('.select-color',el).textContent=i===j?'Selected':'Inspect';});
    updateSavedButton();renderPreview();renderDetails();
  }
}
function renderDetails() {
  const c=current.colors[selected], info=colorInfo(c);
  $('#selected-dot').style.background=c; $('#selected-name').textContent=current.names[selected];$('#selected-hex').textContent=c;
  $('#info-rgb').textContent=info.rgb;$('#info-hsl').textContent=info.hsl;$('#info-cmyk').textContent=info.cmyk;
  const ratio=contrast(current.colors[4],current.colors[3]);
  $('#contrast-ratio').textContent=`${ratio.toFixed(2)}:1`;
  $('#contrast-badge').textContent=ratio>=7?'AAA':ratio>=4.5?'AA passes':'Below AA';$('#contrast-badge').classList.toggle('fail',ratio<4.5);
  $('#contrast-sample').style.background=current.colors[3];$('#contrast-sample').style.color=current.colors[4];
}
function renderPreview() {
  const box=$('#design-preview');current.colors.forEach((c,i)=>box.style.setProperty(`--c${i}`,c));
  box.style.background=current.colors[2];
  if(preview==='ui') box.innerHTML='<div class="ui-mock"><div class="mock-nav">morrow.<span><span>Our story</span><span>The collection</span><span>Cart (0)</span></span></div><div class="mock-main"><div><span class="mock-kicker">A slower kind of everyday</span><h4>Little rituals.<br>Beautiful days.</h4><p>Thoughtful objects for the moments that make a life.</p><span class="mock-cta">Explore the collection</span></div><div class="mock-visual"><div class="mock-vase"></div><div class="mock-circle"></div></div></div></div>';
  else box.innerHTML='<div class="package-scene"><div class="box-mock"><b>morrow.</b><span>The daily ritual</span><i class="box-art"></i></div><div class="bottle-mock"><b>m.</b></div></div>';
  $$('[data-preview]').forEach(el=>{el.classList.toggle('active',el.dataset.preview===preview);el.setAttribute('aria-selected',el.dataset.preview===preview);});
}
function generate() {
  if(locks.every(Boolean)) {toast('Unlock a color to find new matches');return;}
  const seed=current.colors[selected], mode=$('#harmony').value;
  const colors=generateHarmony(seed,mode,5);
  // Place the seed in the selected slot and keep all locked swatches in place.
  [colors[0],colors[selected]]=[colors[selected],colors[0]];
  const before=current.colors.join();
  current.colors=current.colors.map((c,i)=>locks[i]?c:colors[i]);
  if(current.colors.join()===before) {
    const hsl=hexToHsl(seed);
    current.colors=current.colors.map((c,i)=>locks[i]||i===selected?c:hslToHex((hsl.h+i*33)%360,Math.max(15,hsl.s),20+i*15));
  }
  // Reserve usable surface and ink roles while keeping selected and locked colors.
  const {h,s}=hexToHsl(seed);
  if(!locks[3]&&selected!==3) {
    const pale=hslToHex(h,Math.min(s,24),96), deep=hslToHex(h,Math.min(s,30),16);
    current.colors[3]=selected===4&&contrast(seed,deep)>contrast(seed,pale)?deep:pale;
  }
  if(!locks[4]&&selected!==4) {
    const ink=hslToHex(h,Math.min(s,36),18);
    current.colors[4]=contrast(ink,current.colors[3])>=4.5?ink:readableText(current.colors[3]);
  }
  current.id=`custom-${crypto.randomUUID()}`;current.names=current.colors.map(nameColor);
  current.name='My matched palette';current.description=`${$('#harmony').selectedOptions[0].text} harmony, built around ${current.names[selected].toLowerCase()}.`;
  delete current.image;renderStudio();toast('New matches found. Locked colors kept.');
}
function tokenNames() {const used=new Set();return current.names.map((name,i)=>{let n=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||`swatch-${i+1}`;if(used.has(n))n+=`-${i+1}`;used.add(n);return n;});}
function cssCode(tailwind=false) {
  const names=tokenNames();
  const named=current.colors.map((c,i)=>`  --color-${names[i]}: ${c};`).join('\n');
  if(tailwind) return `/* ${current.name.replace(/\*\//g,'')} · Chroma\n   Add after @import "tailwindcss"; */\n@theme {\n${named}\n}\n\n/* Example: bg-${names[3]} text-${names[4]} */`;
  return `/* ${current.name.replace(/\*\//g,'')} · Chroma */\n:root {\n${named}\n\n  /* Suggested UI roles */\n${roles.map((r,i)=>`  --color-${r.toLowerCase()}: var(--color-${names[i]});`).join('\n')}\n}\n\n.card {\n  background: var(--color-background);\n  color: var(--color-text);\n  border: 1px solid var(--color-primary);\n}\n\n.button-accent {\n  background: var(--color-accent);\n  color: ${readableText(current.colors[0])};\n}`;
}
function download(content,filename,type) {
  const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your download is ready');
}
function exportPalette(format) {
  const slug=current.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'chroma-palette';
  if(format==='css'||format==='tailwind') {const code=cssCode(format==='tailwind');$('#export-code').textContent=code;copy(code,`${format==='css'?'CSS variables':'Tailwind theme'} copied`);}
  if(format==='hex') {const code=current.colors.join(', ');$('#export-code').textContent=current.names.map((n,i)=>`${n}: ${current.colors[i]}`).join('\n');copy(code,'Whole palette copied');}
  if(format==='json') {const data={name:current.name,colors:current.colors.map((c,i)=>({name:current.names[i],role:roles[i].toLowerCase(),...colorInfo(c)}))};const text=JSON.stringify(data,null,2);$('#export-code').textContent=text;download(text,`${slug}.json`,'application/json');}
  if(format==='svg') {
    const swatches=current.colors.map((c,i)=>`<rect x="${32+i*180}" y="100" width="172" height="200" rx="8" fill="${c}"/><text x="${32+i*180}" y="329" font-size="15" fill="#293D32">${escape(current.names[i])}</text><text x="${32+i*180}" y="355" font-size="14" fill="#7A8674">${c}</text>`).join('');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="956" height="400" viewBox="0 0 956 400"><rect width="956" height="400" fill="#FCFCF8"/><g font-family="Arial,sans-serif"><text x="32" y="55" font-size="28" fill="#293D32">${escape(current.name)}</text><text x="839" y="52" font-size="19" fill="#74886B">chroma.</text>${swatches}</g></svg>`;
    download(svg,`${slug}.svg`,'image/svg+xml');
  }
}
async function loadImage(file) {
  if(!file)return;
  if(!file.type.startsWith('image/')) {$('#image-error').textContent='Please choose an image file.';return;}
  if(file.size>30*1024*1024) {$('#image-error').textContent='Please choose an image smaller than 30 MB.';return;}
  $('#image-error').textContent='';const button=$('#upload-button');button.disabled=true;button.textContent='Finding your colors…';
  const nextUrl=URL.createObjectURL(file), img=new Image();
  try {
    img.src=nextUrl;await img.decode();extracted=extractPalette(img,5);
    if(!extracted.length)throw new Error('No visible colors');
    const found=extracted.length;
    $('#image-source-note').textContent=found<5?`Found ${found} distinct image ${found===1?'color':'colors'}; added matching shades to complete your palette.`:'Five colors drawn from your image, ready to explore.';
    // Flat images may contain fewer colors; supplement their harmony for a complete five-swatch palette.
    if(extracted.length<5) {const extra=generateHarmony(extracted[0],'analogous',5);for(const c of extra)if(extracted.length<5&&!extracted.includes(c))extracted.push(c);}
    if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadUrl=nextUrl;
    $('#uploaded-image').src=nextUrl;$('#drop-zone').hidden=true;$('#image-result').hidden=false;
    $('#extracted-swatches').innerHTML=extracted.map(c=>`<button style="background:${c};color:${readableText(c)}" data-copy-color="${c}" aria-label="Copy ${escape(nameColor(c))} ${c}" title="${escape(nameColor(c))}">${c}</button>`).join('');
    toast('Your image palette is ready');
  } catch {URL.revokeObjectURL(nextUrl);$('#image-error').textContent='This image could not be read. Try a JPG, PNG, or WebP image.';}
  finally {button.disabled=false;button.textContent='Choose image';$('#image-input').value='';}
}

document.addEventListener('click',event=>{
  const target=event.target.closest('button,a');if(!target)return;
  if(target.dataset.view){event.preventDefault();setView(target.dataset.view);}
  if(target.dataset.open)openStudio(findPalette(target.dataset.open));
  if(target.dataset.save)toggleSave(findPalette(target.dataset.save));
  if(target.dataset.copyColor)copy(target.dataset.copyColor,`${nameColor(target.dataset.copyColor)} copied · ${target.dataset.copyColor}`);
  if(target.dataset.copyPalette){const p=findPalette(target.dataset.copyPalette);copy(p.colors.join(', '),`${p.name} · all five colors copied`);}
  if(target.dataset.category){category=target.dataset.category;renderLibrary();}
  if(target.dataset.lock!==undefined){const i=Number(target.dataset.lock);locks[i]=!locks[i];renderStudio();}
  if(target.dataset.select!==undefined){selected=Number(target.dataset.select);renderStudio();}
  if(target.dataset.preview){preview=target.dataset.preview;renderPreview();}
  if(target.dataset.export)exportPalette(target.dataset.export);
});
$('#search').addEventListener('input',renderLibrary);
$('#category-tabs').addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const tabs=$$('[data-category]');let i=tabs.findIndex(el=>el===document.activeElement);i=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;category=tabs[i].dataset.category;renderLibrary();$$('[data-category]')[i].focus();
});
$('#studio-swatches').addEventListener('input',event=>{const el=event.target;if(el.dataset.colorIndex!==undefined)updateColor(Number(el.dataset.colorIndex),el.value,false);});
$('#studio-swatches').addEventListener('change',event=>{const el=event.target;if(el.dataset.hexIndex!==undefined)updateColor(Number(el.dataset.hexIndex),el.value);});
$('#studio-swatches').addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.dataset.hexIndex!==undefined)event.target.blur();});
$('#close-studio').addEventListener('click',()=>dialog.close());
$('#close-export').addEventListener('click',()=>$('#export-dialog').close());
[dialog,$('#export-dialog')].forEach(d=>d.addEventListener('click',event=>{if(event.target===d){const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();}}));
$('#generate').addEventListener('click',generate);
$('#save-current').addEventListener('click',()=>toggleSave(current));
$('#copy-css').addEventListener('click',()=>copy(cssCode(),'Named CSS variables copied'));
$('#export').addEventListener('click',()=>{$('#export-code').textContent=cssCode();$('#export-dialog').showModal();});
$('#new-palette').addEventListener('click',()=>openStudio(PALETTES[0],true));
$('#surprise').addEventListener('click',()=>openStudio(PALETTES[Math.floor(Math.random()*PALETTES.length)]));
$('#reset-search').addEventListener('click',()=>setView('explore'));
$('#upload-button').addEventListener('click',()=>$('#image-input').click());
$('#try-sample').addEventListener('click',async()=>{
  const button=$('#try-sample');button.disabled=true;
  try {const response=await fetch('./assets/quiet-mornings.jpg');if(!response.ok)throw new Error('Image unavailable');await loadImage(new File([await response.blob()],'quiet-mornings.jpg',{type:'image/jpeg'}));}
  catch {$('#image-error').textContent='The example could not be opened. Please choose an image from your device.';}
  finally {button.disabled=false;}
});
$('#replace-image').addEventListener('click',()=>$('#image-input').click());
$('#image-input').addEventListener('change',event=>loadImage(event.target.files[0]));
const zone=$('#drop-zone');
['dragenter','dragover'].forEach(name=>zone.addEventListener(name,event=>{event.preventDefault();zone.classList.add('dragging');}));
['dragleave','drop'].forEach(name=>zone.addEventListener(name,event=>{event.preventDefault();zone.classList.remove('dragging');}));
zone.addEventListener('drop',event=>loadImage(event.dataTransfer.files[0]));
$('#edit-extracted').addEventListener('click',()=>{
  const colors=[...extracted];const sorted=[...colors].sort((a,b)=>hexToHsl(a).l-hexToHsl(b).l);const dark=sorted[0],light=sorted.at(-1);const mids=colors.filter(c=>c!==dark&&c!==light);while(mids.length<3)mids.push(colors[mids.length%colors.length]);
  openStudio({id:`image-${Date.now()}`,name:'Colors from my image',description:'Extracted from your inspiration. Fine-tune each color to make it yours.',category:'serene',colors:[...mids.slice(0,3),light,dark],names:[...mids.slice(0,3),light,dark].map(nameColor),tags:['From your image','Personal']});
});
document.addEventListener('keydown',event=>{if(event.key==='/'&&!dialog.open&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&view!=='image'){event.preventDefault();$('#search').focus();}});
window.addEventListener('hashchange',()=>setView(location.hash.slice(1)));
window.addEventListener('storage',event=>{if(event.key===storageKey)location.reload();});
// Hero wheel: a hue ring painted with the library's own colors that turns through the curated palettes.
function initHeroWheel() {
  const wheel=$('#wheel'),frame=$('#hero-wheel'),card=$('.hero-palette');if(!wheel||!frame||!card)return;
  const title=$('.hero-palette-title',card),subtitle=$('.hero-palette-title>span',card),swatches=$('.hero-swatches',card);
  const D=Math.PI/180,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const gap=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d;};
  const pt=(r,a)=>`${(r*Math.cos(a)).toFixed(2)},${(r*Math.sin(a)).toFixed(2)}`;
  const chromatic=PALETTES.flatMap(p=>p.colors).map(hex=>({hex,...hexToHsl(hex)})).filter(c=>c.s>=22&&c.l>=28&&c.l<=82);
  let ring='';
  for(let i=0;i<24;i++){
    const h=i*15,a0=(h-97.5)*D,a1=(h-82.5)*D;
    const {c}=chromatic.reduce((best,c)=>{const score=gap(c.h,h)+Math.abs(c.l-58)*.4;return score<best.score?{c,score}:best;},{score:Infinity});
    ring+=`<path d="M${pt(62,a0)} L${pt(100,a0)} A100,100 0 0 1 ${pt(100,a1)} L${pt(62,a1)} A62,62 0 0 0 ${pt(62,a0)}Z" fill="${c.hex}"/>`;
  }
  wheel.innerHTML=`<g class="wheel-turn"><g>${ring}</g><polygon class="wheel-shape"/><g class="wheel-dots"></g></g><circle class="wheel-core" r="40"/><path class="wheel-pointer" d="M-7,-110 L7,-110 L0,-99Z"/>`;
  // The wheel spins slowly on its own; whichever palette's main color is under the top pointer is featured.
  const order=PALETTES.map(p=>({p,h:hexToHsl(p.colors[0]).h})).sort((a,b)=>a.h-b.h).map(x=>x.p);
  wheel.setAttribute('aria-valuemax',String(order.length));
  const turn=$('.wheel-turn',wheel),huesOf=p=>p.colors.slice(0,3).map(c=>hexToHsl(c).h),wrap=d=>((d%360)+540)%360-180;
  const SPIN=4,RESUME_AFTER=4000; // degrees per second; idle time before spinning again after a drag or key press
  let index=Math.max(0,order.findIndex(p=>p.id===card.dataset.open)),hues=huesOf(order[index]),targetHues=hues,rot=hues[0],snap=null;
  let paused=false,visible=false,drag=null,resumeAt=0,raf=0,last=0;
  function draw() {
    turn.setAttribute('transform',`rotate(${(-rot).toFixed(2)})`);
    const p=order[index],pts=hues.map(h=>[81*Math.cos((h-90)*D),81*Math.sin((h-90)*D)]);
    $('.wheel-shape',wheel).setAttribute('points',pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' '));
    $('.wheel-dots',wheel).innerHTML=pts.map((q,i)=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${i?7:10}" fill="${p.colors[i]}"/>`).join('');
  }
  function feature(i) {
    index=(i+order.length)%order.length;
    const p=order[index];targetHues=huesOf(p);
    frame.style.setProperty('--wheel-bg',p.colors[3]);
    $('.wheel-core',wheel).style.fill=p.colors[1];
    wheel.setAttribute('aria-valuenow',String(index+1));wheel.setAttribute('aria-valuetext',p.name);
    card.dataset.open=p.id;card.setAttribute('aria-label',`Explore the ${p.name} palette`);
    title.firstChild.nodeValue=`${p.name} `;subtitle.textContent=(p.tags||[]).slice(0,2).join(' · ');
    swatches.innerHTML=p.colors.map(c=>`<i style="background:${c}"></i>`).join('');
  }
  function followPointer() {
    let best=index,bestGap=Infinity;
    order.forEach((p,i)=>{const g=gap(hexToHsl(p.colors[0]).h,rot);if(g<bestGap){best=i;bestGap=g;}});
    if(best!==index)feature(best);
  }
  function tick(now) {
    const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(reduce.matches){if(snap!==null){rot=snap;snap=null;}hues=targetHues;}
    else {
      if(snap!==null){const d=wrap(snap-rot);rot+=d*Math.min(1,dt*7);if(Math.abs(d)<.05){rot=snap;snap=null;}}
      else if(drag===null&&!paused&&now>=resumeAt){rot+=dt*SPIN;followPointer();}
      hues=hues.map((h,i)=>h+wrap(targetHues[i]-h)*Math.min(1,dt*8));
    }
    draw();
    raf=visible&&!document.hidden?requestAnimationFrame(tick):0;
  }
  const run=()=>{if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(tick);}};
  const hold=()=>{resumeAt=performance.now()+RESUME_AFTER;};
  // Dragging turns the dial by hand; on release it settles on the featured palette.
  const angleOf=event=>{const r=wheel.getBoundingClientRect();return Math.atan2(event.clientY-r.top-r.height/2,event.clientX-r.left-r.width/2)/D;};
  wheel.addEventListener('pointerdown',event=>{snap=null;wheel.setPointerCapture(event.pointerId);drag=angleOf(event);});
  wheel.addEventListener('pointermove',event=>{
    if(drag===null||!wheel.hasPointerCapture(event.pointerId))return;
    const a=angleOf(event);rot-=wrap(a-drag);drag=a;followPointer();
  });
  const release=()=>{if(drag===null)return;drag=null;snap=targetHues[0];hold();};
  wheel.addEventListener('pointerup',release);wheel.addEventListener('pointercancel',release);
  wheel.addEventListener('keydown',event=>{
    const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key];
    if(step===undefined&&!['Home','End'].includes(event.key))return;
    event.preventDefault();
    feature(event.key==='Home'?0:event.key==='End'?order.length-1:index+step);snap=targetHues[0];hold();run();
  });
  const art=$('.hero-art');
  art.addEventListener('pointerenter',()=>{paused=true;});art.addEventListener('pointerleave',()=>{paused=false;});
  art.addEventListener('focusin',()=>{paused=true;});art.addEventListener('focusout',()=>{paused=false;});
  new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);run();}).observe(wheel);
  document.addEventListener('visibilitychange',run);
  feature(index);draw();
}

paintIcons();initHeroWheel();setView(location.hash.slice(1)||'explore');
