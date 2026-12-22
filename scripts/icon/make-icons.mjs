// Summit sunrise app icon: renders the master SVGs to PNG (Playwright), then scripts/icon/resize.py makes every size.
// Run: node scripts/icon/make-icons.mjs && python3 scripts/icon/resize.py
import { createRequire } from 'module';import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const L='#D4FF3A',N='#0D0E10';
const plate=(cx,cy,r,face=L,line=N)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${face}"/><circle cx="${cx}" cy="${cy}" r="${(r*.78).toFixed(1)}" fill="none" stroke="${line}" stroke-width="${(r*.05).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r*.22).toFixed(1)}" fill="${line}"/>`;
const trail=`<path d="M150 900 L320 760 L260 720 L430 560 L390 530 L480 450" stroke="${L}" stroke-width="16" stroke-dasharray="2 34" stroke-linecap="round" fill="none"/>`;
const sky=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1E24"/><stop offset="1" stop-color="${N}"/></linearGradient></defs>`;
// full-bleed square (the OS rounds the corners); mountain runs off the bottom edge
const art=(vb)=>`${plate(512,300,165)}<path d="M-224 1280 L512 410 L1248 1280 Z" fill="#26292F"/><path d="M512 410 L1248 1280 L921 1280 Z" fill="#1A1C21"/>${trail}`;
const master=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${sky}<rect width="1024" height="1024" fill="url(#sky)"/>${art()}</svg>`;
// Android adaptive foreground: same art, zoomed out so it sits in the 66/108 safe zone; sky fills the rest
const adaptive=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-256 -256 1536 1536">${sky.replace('x2="0" y2="1"','x2="0" y2="1" gradientUnits="objectBoundingBox"')}<rect x="-256" y="-256" width="1536" height="1536" fill="url(#sky)"/>${art()}</svg>`;
// splash / transparent mark: boulder and a clean mountain, no square
const mark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${plate(512,300,165)}<path d="M130 960 L512 410 L894 960 Z" fill="#26292F"/><path d="M512 410 L894 960 L700 960 Z" fill="#1A1C21"/>${trail}</svg>`;
// notification glyph: white, flat
const glyph=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><circle cx="512" cy="330" r="190" fill="#fff"/><circle cx="512" cy="330" r="62" fill="#000"/><path d="M100 940 L512 470 L924 940 Z" fill="#fff"/></svg>`;
const out='scripts/icon/';
fs.writeFileSync(out+'summit.svg',master);fs.writeFileSync(out+'summit-adaptive.svg',adaptive);fs.writeFileSync(out+'summit-mark.svg',mark);fs.writeFileSync(out+'summit-glyph.svg',glyph);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
for(const [n,svg,transparent] of [['master',master,false],['adaptive',adaptive,false],['mark',mark,true],['glyph',glyph,true]]){
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ','<svg width="1024" height="1024" ')}</body></html>`);
  await p.screenshot({path:`/tmp/icon-${n}.png`,omitBackground:transparent,clip:{x:0,y:0,width:1024,height:1024}});
}
await b.close();console.log('rendered');
