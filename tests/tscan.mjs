// Barcode scanning: the live camera scanner reads an EAN-13 (fake camera = a canvas with a drawn barcode) using the ZXing
// fallback (BarcodeDetector removed, like on an iPhone), looks the product up (Open Food Facts faked) and shows it.
// Also: typing the numbers, and a camera that's refused.
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const CODE='5000159484695';
const b=await chromium.launch();const errs=[];
async function page(denied){const ctx=await b.newContext({viewport:{width:390,height:844}});
  await ctx.addInitScript(([code,denied])=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}
    delete window.BarcodeDetector;
    const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],
      R=L.map(x=>x.split('').map(c=>c==='0'?'1':'0').join('')),P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
    const d=code.split('').map(Number),par=P[d[0]];let bits='101';for(let i=1;i<=6;i++)bits+=(par[i-1]==='L'?L:G)[d[i]];bits+='01010';for(let i=7;i<=12;i++)bits+=R[d[i]];bits+='101';
    navigator.mediaDevices.getUserMedia=async()=>{if(denied){const e=new Error('Permission denied');e.name='NotAllowedError';throw e}
      const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');
      const draw=()=>{x.fillStyle='#fff';x.fillRect(0,0,1280,720);const m=6,w=bits.length*m,x0=(1280-w)/2;x.fillStyle='#000';[...bits].forEach((v,i)=>{if(v==='1')x.fillRect(x0+i*m,200,m,300)})};
      draw();setInterval(draw,100);return c.captureStream(15)};
  },[CODE,denied]);
  await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route('**/fastly.jsdelivr.net/**',r=>r.abort());
  await ctx.route('**/api/v2/product/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:1,product:{code:CODE,product_name:'Test Oat Bar',brands:'Testco',serving_size:'35 g',serving_quantity:35,nutriments:{'energy-kcal_100g':420,proteins_100g:10,carbohydrates_100g:60,fat_100g:15}}})}));
  await ctx.route('**/fdc/v1/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"foods":[]}'}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(900);
  if(await p.locator('[data-act=gateLocal]').count()){await p.click('[data-act=gateLocal]');await p.waitForTimeout(300)}
  if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
  await p.waitForTimeout(300);return p}
const ok=[];const chk=(c,m)=>{ok.push(!!c);console.log((c?'ok   ':'FAIL ')+m)};
const openLog=async p=>{for(const s of ['[data-act=addTo][data-focus="1"]','[data-act=quickSheet]']){if(await p.locator(s).count()){await p.locator(s).first().click();await p.waitForTimeout(300);if(await p.locator('[data-act=scanOpen]').count())return true}}
  const qa=p.locator('[data-act=qaFood],[data-v=food]');if(await qa.count()){await qa.first().click();await p.waitForTimeout(300)}return await p.locator('[data-act=scanOpen]').count()>0};
let p=await page(false);
chk(await openLog(p),'food search has a Scan barcode button');
const t0=Date.now();await p.click('[data-act=scanOpen]');
chk(await p.locator('.scanv video').count()===1,'live camera view opens');await p.waitForTimeout(800);await p.screenshot({path:'tests/shots/scan-live.png'});
await p.waitForFunction(()=>!document.querySelector('.scanv'),null,{timeout:20000}).catch(()=>{});
const took=Date.now()-t0;const res=await p.locator('body').innerText();
chk(!(await p.locator('.scanv').count()),'barcode read, scanner closed ('+took+' ms)');
await p.waitForTimeout(1500);const txt=await p.locator('body').innerText();chk(/Test Oat Bar/.test(txt),'product found from the scanned barcode');
chk(await p.inputValue('#q')===CODE,'search box shows the code');
await p.screenshot({path:'tests/shots/scan-result.png'});
// typing the numbers
await p.close();
p=await page(true);await openLog(p);await p.click('[data-act=scanOpen]');await p.waitForTimeout(500);
const et=await p.locator('.scanv').innerText();console.log('denied:',et.replace(/\n/g,' | '));chk(/Camera access is off/.test(et),'refused camera explains how to turn it on');
await p.screenshot({path:'tests/shots/scan-denied.png'});
await p.fill('#scanCode','5000159 484695');await p.press('#scanCode','Enter');await p.waitForTimeout(1500);
chk(/Test Oat Bar/.test(await p.locator('body').innerText()),'typed numbers find the product');
await p.click('[data-act=scanOpen]');await p.waitForTimeout(300);await p.click('[data-act=scanClose]');chk(!(await p.locator('.scanv').count()),'Close shuts the scanner');
chk(!errs.length,'no page errors '+JSON.stringify(errs));await b.close();process.exitCode=ok.every(Boolean)?0:1;
