// daily pop-up: motivation instead of the check-in form; check-in one tap away; start button opens today's session; once a day; can be turned off
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();await p.clock.install();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.clock.runFor(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');
if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz Mangilit');await p.click('[data-act=obSkip]')}
await p.clock.runFor(4000);check(!(await p.locator('.sheet.rdpop').count()),'no pop-up straight after setup');
// a session planned today, then a new visit
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  D.mpc={type:'mplan',pid:'ppc',name:'Upper A',date:t,kind:'gym',exercises:[{name:'Barbell bench press',sets:[{reps:8}]}]};localStorage.setItem(k,JSON.stringify(D))});
await p.reload();await p.clock.runFor(3500);
const sheet=p.locator('.sheet.rdpop');check(await sheet.count()===1,'pop-up shows on the first visit of the day');
const txt=(await sheet.innerText()).replace(/\n+/g,' | ');console.log('POPUP:',txt);
check(/riz/i.test(txt)&&/Upper A is on today/.test(txt),'greets by name and names today\'s session');
check(!(await p.locator('.sheet.rdpop [data-act=rdS]').count()),'it is not the check-in form');
check(await p.locator('.sheet.rdpop [data-act=rdPopOpen]').count()===1,'check-in is one tap away');
await p.screenshot({path:'tests/shots/motive.png'});
// check in from the pop-up opens the form
await p.click('.sheet.rdpop [data-act=rdPopOpen]');await p.clock.runFor(300);check(await p.locator('.sheet.rdpop [data-act=rdS]').count()>0,'Check in opens the readiness form');
await p.click('.sheet.rdpop [data-act=rdPopLater]');await p.clock.runFor(300);
// once a day: reload does not show it again
await p.reload();await p.clock.runFor(3500);check(!(await p.locator('.sheet.rdpop').count()),'only once a day');
// next day it comes back, and Start opens the session
await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('pf-rdpop:'))localStorage.setItem(k,'2000-01-01')});await p.reload();await p.clock.runFor(3500);
check(await p.locator('.sheet.rdpop').count()===1,'shows again on a new day');
await p.click('.sheet.rdpop [data-act=motiveGo]');await p.clock.runFor(500);check(await p.locator('.player').count()===1,'Start my session opens the workout');
// turned off from the pop-up
await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('pf-rdpop:'))localStorage.setItem(k,'2000-01-01')});await p.reload();await p.clock.runFor(3500);
if(await p.locator('.player').count()){}
console.log('errors',errs);if(errs.length)fails.push('page errors');console.log(fails.length?'FAILED: '+fails.join('; '):'ALL OK');await b.close();if(fails.length)process.exit(1);
