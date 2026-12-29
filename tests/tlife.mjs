// Bringing it to life (canvas row 14): opening screen, set done roll, rest-end pulse/GO, top of the hill, session-done climb, new-best stamp, sky by time, momentum slope, pull to refresh
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,timezoneId:'Europe/London'});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route(/supabase\.co/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');
check(await p.locator('#splash.on').count()===1,'opening screen shows on first open');
await p.waitForTimeout(1500);check(await p.locator('#splash').count()===0,'opening screen is gone after 1.25 s');
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));
  const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const now=new Date(),t=key(now),ago=n=>{const d=new Date(now);d.setDate(d.getDate()-n);return key(d)};
  D.old={type:'workout',date:ago(20),name:'Lower A',kind:'gym',exercises:[{name:'Barbell hip thrust',sets:[{kg:77.5,reps:8,done:true}]}]};
  D.early={type:'workout',date:t,name:'Morning mobility',kind:'gym',mins:72,exercises:[{name:'Leg press',sets:[{kg:100,reps:10,done:true}]}]};
  D.pl={type:'mplan',pid:'pp1',name:'Lower B',date:t,kind:'gym',exercises:[{name:'Barbell hip thrust',sets:[{kg:80,reps:8},{kg:80,reps:8},{kg:80,reps:8},{kg:80,reps:8}]},{name:'Leg press',sets:[{kg:140,reps:10},{kg:140,reps:10},{kg:140,reps:10},{kg:140,reps:10}]}]};
  localStorage.setItem(k,JSON.stringify(D))});
await p.reload();await p.waitForTimeout(1500);
// Today: sky and momentum
const sky=await p.evaluate(()=>[...document.querySelector('.hero').classList].find(c=>c.startsWith('sky-')));const want=await p.evaluate(()=>PFSIS.sky());check(sky==='sky-'+want,'Today sky follows the clock: '+sky);
const ph=await p.evaluate(()=>['2026-12-29T07:45','2026-12-29T12:00','2026-12-29T15:45','2026-12-29T17:47','2026-12-29T23:30','2026-06-21T21:00','2026-06-21T13:00'].map(d=>PFSIS.sky(d)));
check(JSON.stringify(ph)==='["dawn","day","dusk","eve","night","dusk","day"]','sky follows the real sun (winter evening at 17:47 is after dark): '+ph.join(','));
const sun=await p.evaluate(()=>[PFSIS.sun('2026-12-29T12:00'),PFSIS.sun('2026-06-21T12:00')]);const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
check(Math.abs(mins(sun[0][0])-486)<=12&&Math.abs(mins(sun[0][1])-958)<=12&&Math.abs(mins(sun[1][0])-283)<=12&&Math.abs(mins(sun[1][1])-1281)<=12,'London sunrise/sunset close to real times (Dec 08:06/15:58, Jun 04:43/21:21): '+JSON.stringify(sun));
check(await p.evaluate(()=>PFSIS.greet('2026-12-29T17:47'))==='Good evening','greeting follows the clock');
check(await p.locator('.hero .hsky').count()===1&&/Sun(rise|set) \d\d:\d\d/i.test(await p.locator('.hero .hsky-t').innerText()),'sun or moon in the sky with the next sunrise/sunset time');
check(await p.locator('.wkstats .mom svg.momslope .mb').count()===1,'momentum boulder on a slope');
const act=(a,v)=>p.evaluate(([a,v])=>{const x=document.createElement('button');x.dataset.act=a;if(v!=null)x.dataset.v=v;document.body.appendChild(x);x.click();x.remove()},[a,v]);
// pull to refresh
const pull=async(dy)=>p.evaluate(dy=>{const t=document.body,mk=y=>new Touch({identifier:1,target:t,clientX:200,clientY:y});
  t.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(100)],bubbles:true}));for(let y=110;y<=100+dy;y+=20)t.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(y)],bubbles:true}));t.dispatchEvent(new TouchEvent('touchend',{touches:[],bubbles:true}))},dy);
await pull(60);check(await p.evaluate(()=>{const e=document.getElementById('ptr');return !e||getComputedStyle(e).opacity==='0'}),'a short pull does nothing');
await pull(200);await p.waitForTimeout(120);check(await p.locator('#ptr.spin, #ptr.done').count()===1,'a long pull at the top refreshes (boulder spins)');
await p.waitForTimeout(1400);
// player: set done rolls the boulder
await p.evaluate(()=>{const x=document.createElement('button');x.dataset.act='planStart';x.dataset.id='pp1';document.body.appendChild(x);x.click();x.remove()});await p.waitForTimeout(400);await act('wpGo','1');await p.waitForTimeout(400);
check(await p.locator('.wp-hill .hb').count()===1&&await p.locator('.wp-hill .hb.roll').count()===0,'boulder sits at the base before any set');
await act('wpDone');await p.waitForTimeout(80);
await p.evaluate(()=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=330}));await p.screenshot({path:'tests/shots/life-roll.png'});await p.evaluate(()=>document.getAnimations().forEach(a=>a.play()));
check(await p.locator('.wp-hill .hb.roll').count()===1,'ticking a set rolls the boulder up a step');
check(await p.locator('.wp-hill .hs.draw').count()===1,'the trail behind it lights up');
check(await p.locator('.wp-hill .moved b[data-cu]').count()===1,'kg moved counts up');

await p.waitForTimeout(1000);await act('restSkip');await p.waitForTimeout(300);const lbl=await p.locator('.wp-hill svg').getAttribute('aria-label');check(/1 of 4 sets done/.test(lbl),'hill label: '+lbl);
// rest: the last 3 seconds
await act('wpDone');await p.waitForTimeout(300);await p.evaluate(()=>{const S=PFSIS.state();S.rest.end=Date.now()+3300;S.rest.total=90});await p.waitForTimeout(700);
check(await p.locator('#wpRing.last').count()===1,'last 3 seconds: numbers turn lime');
check(await p.evaluate(()=>!!PFSIS.state().rest.pulsed),'rim flashes on each of the last 3 seconds');
await p.waitForTimeout(2900);check(await p.locator('#wpRing.go').count()===1,'rest over: GO with a jolt');
check(await p.locator('.wp-next.rise').count()===1,'next set slides up');await p.screenshot({path:'tests/shots/life-go.png'});
await p.waitForTimeout(2600);
// last two sets: top of the hill note on the rest screen
await act('wpDone');await p.waitForTimeout(300);await act('restSkip');await p.waitForTimeout(300);await act('wpDone');await p.waitForTimeout(400);
const ht=await p.locator('.hilltop').innerText().catch(()=>'');check(/top of the hill/i.test(ht)&&/2,560 kg/.test(ht),'top of the hill after the last set: '+ht.replace(/\n/g,' '));
check(await p.locator('.wp-rest .wp-hill .hflag.pop').count()===1,'the finished lift\'s hill shows on the rest screen with the flag popping');await p.screenshot({path:'tests/shots/life-top.png'});
await act('restSkip');await p.waitForTimeout(300);
// finish: session done climb + new best stamp
const steps=await p.evaluate(()=>document.querySelectorAll('.wp-seg i').length);await act('wpGo',String(steps));await p.waitForTimeout(400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-act=saveWo]')][0];b&&b.click()});await p.waitForTimeout(150);
check(await p.locator('.summitbar.stamp .chalk i').count()>10,'new best stamps down with chalk dust');
check(await p.locator('.climbdone.anim').count()===1,'session done shows the climb');
check(await p.locator('.climbdone .cd-n[data-cu]').count()===1,'climbed today counts up');
check(await p.locator('.climbdone .rd-draw').count()>=1,"today's trail draws itself");
check(await p.locator('.climbdone .rd-boulder.roll').count()===1,'the boulder rolls along it');
const info=await p.evaluate(()=>{const S=PFSIS.state(),w=S.docs[S.woSum];return {cm:PFSIS.woClimb(w)}});
const pass=await p.locator('.climbdone .passed').innerText().catch(()=>'');check(/Passed Acrocorinth/i.test(pass),'landmark passed today: '+pass.replace(/\n/g,' ')+' (+'+info.cm+' m)');
await p.evaluate(()=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=1000}));await p.screenshot({path:'tests/shots/life-done.png'});
await p.evaluate(()=>document.getAnimations().forEach(a=>a.play()));await p.waitForTimeout(1600);
await p.click('.feelrow button[data-v=good]');await p.waitForTimeout(200);check(await p.locator('.climbdone.anim').count()===0,'it does not replay when the screen redraws');
check(!errs.length,'no page errors '+errs.join(' | '));
await b.close();if(fails.length){console.log('FAILED',fails.length);process.exit(1)}console.log('ALL PASS');
