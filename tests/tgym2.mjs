// Gym look, second release: Today's lifts under Start (plates for barbell lifts), ridge labels kept clear of the trail, "How did it feel?" on the summary reaching the coach report
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route(/supabase\.co/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));
  const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const now=new Date(),t=key(now),ago=n=>{const d=new Date(now);d.setDate(d.getDate()-n);return key(d)};
  const ex=[{name:'Hip thrust machine',rx:{sets:4,reps:'8-12',kg:''}},{name:'Barbell back squat',rx:{sets:3,reps:'6-8',kg:'82.5'}},{name:'Romanian deadlift',rx:{sets:3,reps:'8-10',kg:''}},{name:'Leg press',rx:{sets:3,reps:'10-12',kg:'140'}},{name:'Seated leg curl',rx:{sets:3,reps:'10-12',kg:''}}];
  D.wh={type:'workout',date:ago(9),name:'Lower A',kind:'gym',exercises:[{name:'Romanian deadlift',sets:[{kg:70,reps:10,done:true}]}]};
  D.wp={type:'workout',date:ago(2),name:'Upper A',kind:'gym',planId:'pg0',exercises:[{name:'Barbell bench press',sets:[{kg:60,reps:8,done:true}]}]};
  D.pl={type:'mplan',pid:'pgT',name:'Lower volume',date:t,kind:'gym',exercises:ex};
  localStorage.setItem(k,JSON.stringify(D))});
await p.reload();await p.waitForTimeout(1500);
const rows=p.locator('.tlifts .tl-row');check(await rows.count()===3,"Today's lifts shows the first 3");
const txt=await p.locator('.tlifts').innerText();
check(/Barbell back squat[\s\S]*3 × 6–8[\s\S]*82\.5 kg/.test(txt),'planned kg and sets × reps shown: '+txt.replace(/\n/g,' | '));
check(/Romanian deadlift[\s\S]*last time[\s\S]*70 kg/.test(txt),'no planned kg falls back to last top set, labelled "last time"');
check(await rows.nth(1).locator('svg.pmini').count()===1,'barbell lift shows plates');
check(await rows.nth(0).locator('svg.pmini').count()===0&&!/kg/.test(await rows.nth(0).innerText()),'machine lift with no history shows no plates or kg');
await p.click('[data-act=todayAll]');await p.waitForTimeout(200);check(await rows.count()===5,'Show all opens every lift');
await p.click('[data-act=todayAll]');await p.waitForTimeout(200);check(await rows.count()===3,'Show fewer closes again');
// ridge labels: no label crosses the trail or plan line
const clash=await p.evaluate(()=>{const s=document.querySelector('svg.ridge');if(!s)return 'no ridge';const T=[...s.querySelectorAll('text.rd-lt')].map(t=>t.getBBox());
  const segs=[];s.querySelectorAll('polyline').forEach(pl=>{const P=pl.getAttribute('points').trim().split(/\s+/).map(q=>q.split(',').map(Number));for(let i=1;i<P.length;i++)segs.push([P[i-1],P[i]])});
  const hit=(B,[a,c])=>{for(let f=0;f<=1;f+=.02){const x=a[0]+(c[0]-a[0])*f,y=a[1]+(c[1]-a[1])*f;if(x>B.x&&x<B.x+B.width&&y>B.y&&y<B.y+B.height)return true}return false};
  return T.filter(B=>segs.some(sg=>hit(B,sg))).length});
check(clash===0,'ridge labels clear of the trail and plan line ('+clash+' clashes)');
const cl=await p.locator('.climb').innerText().catch(()=>'');check(!/m\) Stick/.test(cl),'no missing full stop before "Stick to the plan"');
await p.screenshot({path:'tests/shots/gym2-today.png',fullPage:true});
// How did it feel
await p.evaluate(()=>{const x=document.createElement('button');x.dataset.act='woSum';x.dataset.id='wp';document.body.appendChild(x);x.click();x.remove()});await p.waitForTimeout(400);
check(await p.locator('.feelp button').count()===4,'How did it feel? has four choices');
check(/coach sees this/i.test(await p.locator('.feelp').innerText()),'says the coach sees it for a planned session');
await p.click('.feelp button[data-v=allout]');await p.waitForTimeout(300);
check(await p.locator('.feelp button.on').getAttribute('data-v')==='allout','choice stays selected');
const rep=await p.evaluate(()=>window.PFSIS.report(4).planDone.find(x=>x.id==='pg0'));check(rep&&rep.feel==='allout','report carries the feel to the coach');
const fl=await p.evaluate(r=>window.PFSIS.flags({planDone:[r],recent:{}}).map(f=>f[1]).join(' | '),rep);check(/felt all out/.test(fl),'coach gets a flag for an all-out session: '+fl);
await p.screenshot({path:'tests/shots/gym2-feel.png'});
check(!errs.length,'no page errors '+errs.join(' | '));
await b.close();if(fails.length){console.log('FAILED',fails.length);process.exit(1)}console.log('ALL PASS');
