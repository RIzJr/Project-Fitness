// Rest bell timing: nothing is booked or played when rest starts; the bell is booked in the last seconds and set to ring at the end.
// Audio node start() calls are recorded with the audio clock and the wall clock.
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}
  window.__starts=[];const rec=(kind,orig)=>function(when){const c=this.context;window.__starts.push({kind,wallNow:Date.now(),wallAt:Date.now()+((when||c.currentTime)-c.currentTime)*1000});return orig.apply(this,arguments)};
  AudioBufferSourceNode.prototype.start=rec('buffer',AudioBufferSourceNode.prototype.start);OscillatorNode.prototype.start=rec('osc',OscillatorNode.prototype.start)});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(900);
if(await p.locator('[data-act=gateLocal]').count()){await p.click('[data-act=gateLocal]');await p.waitForTimeout(300)}
if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.waitForTimeout(300);const ok=[];const chk=(c,m)=>{ok.push(!!c);console.log((c?'ok   ':'FAIL ')+m)};
await p.click('[data-tab=train]');await p.click('[data-act=newWo][data-v=gym]');await p.waitForTimeout(200);await p.click('.player [data-act=wpGo]');await p.waitForTimeout(150);
if(await p.locator('#wpPickQ').count()){await p.fill('#wpPickQ','Barbell bench press');await p.press('#wpPickQ','Enter');await p.waitForTimeout(150)}
const k=p.locator('.player .wp-num[data-f=kg]');await k.click();await p.keyboard.type('60');await p.keyboard.press('Enter');const r=p.locator('.player .wp-num[data-f=reps]');await r.click();await p.keyboard.type('8');await p.keyboard.press('Enter');
{const a=p.locator('.player [data-act=wpAddSet]');if(await a.count()){await a.first().click();await p.waitForTimeout(120)}}
await p.waitForTimeout(1500);await p.evaluate(()=>{window.__starts=[]});
await p.click('.player [data-act=wpDone]');const tStart=Date.now();await p.waitForTimeout(150);console.log('after done:',(await p.locator('.player').innerText()).slice(0,200).replace(/\n/g,' | '));console.log('starts at done:',JSON.stringify(await p.evaluate(()=>window.__starts)));
const left=async()=>{const t=await p.locator('#wpRest').innerText().catch(()=>'0:00');const mm=t.match(/(\d+):(\d\d)/);return mm?+mm[1]*60+ +mm[2]:0};
for(let i=0;i<20&&await left()>20;i++){await p.locator('[data-act=restAdj][data-d="-15"]').first().click();await p.waitForTimeout(60)}
const L=await left();const endAt=Date.now()+L*1000;console.log('rest left',L,'s');
await p.waitForTimeout(3000);const early=await p.evaluate(()=>window.__starts.slice());
console.log('early',JSON.stringify(early.map(x=>({kind:x.kind,after:x.wallNow-tStart,ringsIn:x.wallAt-x.wallNow}))));chk(early.length===0,'nothing booked or played in the first seconds of rest ('+early.length+' sound starts)');
await p.waitForTimeout(L*1000-3000+2500);const all=await p.evaluate(()=>window.__starts.slice());
const first=all[0];console.log('sound starts',all.length, first?`booked ${Math.round((endAt-first.wallNow)/100)/10}s before the end, set to ring ${Math.round((first.wallAt-endAt))} ms from the end`:'none');
chk(all.length>0,'the bell rings');chk(first&&endAt-first.wallNow<3200,'the bell is booked only in the last 3 seconds');
chk(first&&Math.abs(first.wallAt-endAt)<1100,'the bell is set for the end of the rest');
chk(!errs.length,'no page errors '+JSON.stringify(errs));await b.close();process.exitCode=ok.every(Boolean)?0:1;
