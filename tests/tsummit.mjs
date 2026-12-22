// Summit look: week mountain in the Today hero (done lift lime, run orange, planned rings, today's boulder), sets hill + kg moved in the player, orange accent on cardio
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
const info=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));
  const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const now=new Date(),t=key(now),wd=(now.getDay()+6)%7;
  const mon=new Date(now);mon.setDate(now.getDate()-wd);const day=i=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return key(d)};
  // a lift earlier this week (or today if Monday), a run the day before today, plans later in the week, today's planned session
  if(wd>0)D.w1={type:'workout',date:day(0),name:'Lower A',kind:'gym',exercises:[{name:'Leg press',sets:[{kg:100,reps:10,done:true}]}]};
  if(wd>1)D.c1={type:'cardio',date:day(wd-1),activity:'Run',name:'Easy run',mins:30};
  if(wd<5)D.pl1={type:'mplan',pid:'pp1',name:'Upper B',date:day(Math.min(6,wd+2)),kind:'gym',exercises:[{name:'Lat pulldown',sets:[{kg:50,reps:10}]}]};
  if(wd<6)D.pl2={type:'mplan',pid:'pp2',name:'Easy 5K run',date:day(6),kind:'functional',exercises:[{name:'Easy run',mode:'time',sets:[{secs:1800}]}]};
  D.mpc={type:'mplan',pid:'ppc',name:'Upper A',date:t,kind:'gym',exercises:[{name:'Barbell bench press',sets:[{kg:60,reps:8},{kg:62.5,reps:8},{kg:65,reps:6},{kg:70,reps:4}]},{name:'Lat pulldown',sets:[{kg:50,reps:10}]}]};
  localStorage.setItem(k,JSON.stringify(D));return {wd}});
await p.reload();await p.waitForTimeout(1500);
const svg=p.locator('.hero .wkmtn');check(await svg.count()===1,'week mountain is in the Today hero');
const lbl=await svg.getAttribute('aria-label');check(/today is/.test(lbl),'mountain says which day is today: '+lbl);
const texts=await svg.evaluate(e=>[...e.querySelectorAll('text')].map(x=>x.textContent).join(''));check(texts==='MTWTFSS','seven day labels');
check(await svg.locator('text.on').count()===1,'one day highlighted as today');
const fills=await svg.evaluate(e=>[...e.querySelectorAll('circle')].map(c=>c.getAttribute('fill')+'|'+c.getAttribute('stroke')).join(' '));
if(info.wd>0)check(/var\(--hero-acc,#D4FF3A\)\|null/.test(fills),'a done lift shows as a lime dot');
if(info.wd>1)check(/#FF7A3D\|null/.test(fills),'a done run shows as an orange dot');
if(info.wd<6)check(/none\|#FF7A3D/.test(fills),'a planned run shows as an orange ring');
await p.screenshot({path:'tests/shots/summit-today.png'});
const bg=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);check(bg==='rgb(13, 14, 16)','night background');
const surf=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--surface').trim());check(surf.toUpperCase()==='#1A1C21','cards use the Summit shadow grey ('+surf+')');
// player: sets hill
await p.click('.startpill[data-act=planStart]');await p.waitForTimeout(400);
await p.evaluate(()=>{const x=document.createElement('button');x.dataset.act='wpGo';x.dataset.v='1';document.body.appendChild(x);x.click();x.remove()});await p.waitForTimeout(500);
check(await p.locator('.wp-hill svg').count()===1,'sets hill above the set chips');
const doneBtn=p.locator('[data-act=wpDone], .wp-big').first();
const act=a=>p.evaluate(a=>{const x=document.createElement('button');x.dataset.act=a;document.body.appendChild(x);x.click();x.remove()},a);
for(let i=0;i<2;i++){await act('wpDone');await p.waitForTimeout(1100);await act('restSkip');await p.waitForTimeout(400)}
const moved=await p.locator('.wp-hill .moved').innerText().catch(()=>'' );check(/kg/.test(moved),'kg moved shows after sets are done: '+moved.replace(/\n/g,' '));
await p.screenshot({path:'tests/shots/summit-player.png'});
// light theme still readable: hero stays dark, accent green
await p.evaluate(()=>{document.querySelector('[data-act=wpClose],[data-act=wpExit]')});
console.log('errors',errs);if(errs.length)fails.push('page errors');
await b.close();if(fails.length){console.log('FAILED: '+fails.length);process.exit(1)}
