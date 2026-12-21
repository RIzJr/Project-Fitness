// cool-down: every option opens the one you picked, with your choices (cardio type and minutes, stretches and hold, breathing pattern)
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();await p.clock.install();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.clock.runFor(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');
if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  // "Barbell back squat" and "Hamstring curls" are not library names: the muscle guess must still find legs
  D.mpc={type:'mplan',pid:'ppc',name:'Session',date:t,kind:'gym',exercises:[{name:'Barbell bench press',sets:[{reps:8}]},{name:'Barbell back squat',sets:[{reps:5}]},{name:'Hamstring curls',sets:[{reps:10}]}],warmup:[{name:'Bike',detail:'5 min'}]};localStorage.setItem(k,JSON.stringify(D))});
await p.reload();await p.clock.runFor(1500);
await p.click('.startpill[data-act=planStart]');await p.clock.runFor(300);
const goCool=async()=>{await p.evaluate(()=>{const x=document.createElement('button');x.dataset.act='wpGo';x.dataset.v='4';document.body.appendChild(x);x.click();x.remove()});await p.clock.runFor(300)};
await goCool();
const body=async()=>(await p.locator('.player').first().innerText()).replace(/\n+/g,' | ');
const L=await body();console.log('LIST:',L.slice(0,300));await p.screenshot({path:'tests/shots/cd-list.png'});
check(/Easy walk/.test(L)&&/Slow breathing/.test(L),'list shows the chosen cardio and breathing by name');
// 1. cardio: open, choose Bike, 8 min, start -> runner shows Easy bike, 8:00 and a bike animation
await p.locator('.wp-item[data-act=cdOpen]').nth(0).click();await p.clock.runFor(200);
await p.click('[data-act=cdPick][data-v=Bike]');await p.clock.runFor(200);await p.click('[data-act=cdMins][data-v="8"]');await p.clock.runFor(200);
await p.screenshot({path:'tests/shots/cd-cardio.png',fullPage:true});
check(/Easy bike/.test(await body()),'row renamed to Easy bike after choosing');
await p.locator('.wp-opts [data-act=cdOne]').first().click();await p.clock.runFor(300);let R=await body();
check(/EASY BIKE/i.test(R)&&/8:00/.test(R),'start opens Easy bike for 8:00 → '+R.slice(0,120));
check(await p.locator('.player svg[data-nd]').count()>0||await p.locator('.player .demo-wrap svg').count()>0,'bike animation shown');
await p.screenshot({path:'tests/shots/cd-bike-run.png'});
await p.click('[data-act=cdExit]');await p.clock.runFor(200);
// 2. stretches: today's muscles include legs (squat, hamstring curls) and chest
await p.locator('.wp-item[data-act=cdOpen]').nth(1).click();await p.clock.runFor(200);let O=await body();
check(/Quad stretch/.test(O)&&/Hamstring stretch/.test(O)&&/Chest stretch/.test(O),'stretches picked for chest, quads and hamstrings');
await p.screenshot({path:'tests/shots/cd-stretch.png',fullPage:true});
// untick Chest stretch, add Calf stretch, hold 45 s
await p.click('[data-act=cdSel][data-k="Chest stretch"]');await p.clock.runFor(150);await p.click('[data-act=cdSel][data-k="Calf stretch"]');await p.clock.runFor(150);await p.click('[data-act=cdHold2][data-v="45"]');await p.clock.runFor(150);
await p.locator('.wp-opts [data-act=cdOne]').first().click();await p.clock.runFor(300);
const names=[];for(let s=0;s<20;s++){const t=await body();const m=t.match(/(?:COOL-DOWN \d+ OF \d+|UP NEXT · \d+ OF \d+|SWITCH SIDES · \d+ OF \d+) \| ([^|]+)/i);if(m)names.push(m[1].trim()+(/0:45/.test(t)?' (45s)':''));
  if(!(await p.locator('[data-act=cdNext]').count()))break;const before=t;if(/UP NEXT|SWITCH SIDES/i.test(t)){await p.click('[data-act=cdGo]')}else await p.click('[data-act=cdNext]');await p.clock.runFor(200);if(/WIND DOWN/i.test(await body()))break}
console.log('stretch run:',[...new Set(names)].join(' → '));
check(!names.some(n=>/chest/i.test(n)),'unticked chest stretch is not run');check(names.some(n=>/calf/i.test(n)),'added calf stretch is run');check(names.some(n=>/45s/.test(n)),'45 s hold used');
if(await p.locator('[data-act=cdExit]').count()){await p.click('[data-act=cdExit]');await p.clock.runFor(200)}
// 3. breathing: choose Long exhales, 2 min
await p.locator('.wp-item[data-act=cdOpen]').nth(2).click();await p.clock.runFor(200);await p.click('[data-act=cdBreath][data-v="Long exhales"]');await p.clock.runFor(150);await p.click('[data-act=cdBMins][data-v="2"]');await p.clock.runFor(150);
await p.screenshot({path:'tests/shots/cd-breath.png',fullPage:true});
await p.locator('.wp-opts [data-act=cdOne]').first().click();await p.clock.runFor(300);R=await body();
check(/LONG EXHALES/i.test(R)&&/2:00/.test(R),'breathing opens Long exhales for 2:00 → '+R.slice(0,110));
await p.click('[data-act=cdExit]');await p.clock.runFor(200);
// 4. whole cool-down uses all the choices, in order (untick the ones run above first)
for(let i=0;i<3;i++){await p.locator('.wp-item[data-act=cdOpen]').nth(i).click();await p.clock.runFor(150);const u=p.locator('.wp-opts [data-act=partDone]',{hasText:'Mark not done'});if(await u.count()){await u.first().click();await p.clock.runFor(150)}else{await p.locator('.wp-item[data-act=cdOpen]').nth(i).click();await p.clock.runFor(100)}}
if(await p.locator('.wp-opts').count()){await p.locator('.wp-item[aria-expanded=true]').first().click();await p.clock.runFor(100)}
await p.click('[data-act=cdRun]');await p.clock.runFor(300);R=await body();
check(/EASY BIKE/i.test(R)&&/8:00/.test(R),'Start cool-down begins with the chosen Easy bike, 8 min');
// 5. choices remembered for the next workout
const pref=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));return D.settings&&D.settings.cool});
check(pref&&pref.pick==='Bike'&&pref.mins===8&&pref.secs===45&&pref.breath==='Long exhales','choices remembered: '+JSON.stringify(pref));
// 6. Recover › Guided routines: each Start opens the routine you picked (fresh page)
const ctx2=await b.newContext({viewport:{width:390,height:844}});await ctx2.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});await ctx2.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx2.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p2=await ctx2.newPage();await p2.clock.install();p2.on('pageerror',e=>errs.push(e.message));await p2.goto('http://localhost:8767/');await p2.clock.runFor(1500);
if(await p2.locator('[data-act=gateLocal]').count())await p2.click('[data-act=gateLocal]');if(await p2.locator('[data-act=obSkip]').count()){await p2.click('[data-act=obSkip]')}await p2.clock.runFor(500);
await p2.evaluate(()=>document.querySelector('nav.tabs [data-tab=recover]')?.click());await p2.clock.runFor(400);
const rts=await p2.locator('.hist .item:has([data-act=rtStart]) b').allInnerTexts();console.log('routines:',rts.join(' | '));
for(const nm of rts){const btn=p2.locator('.hist .item').filter({hasText:nm}).locator('[data-act=rtStart]');
  await btn.first().click();await p2.clock.runFor(300);const v=(await p2.locator('.viewer.runner').innerText()).replace(/\n+/g,' | ');check(v.startsWith(nm),'routine "'+nm+'" opens itself → '+v.slice(0,70));
  await p2.click('.viewer.runner [data-act=rtClose]');await p2.clock.runFor(200)}
console.log('errors',errs);if(errs.length)fails.push('page errors');console.log(fails.length?'FAILED: '+fails.join('; '):'ALL OK');await b.close();if(fails.length)process.exit(1);
