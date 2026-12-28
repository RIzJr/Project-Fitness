// Sisyphus ideas: momentum (forgiving boulder), metres climbed, Sunday summit / Monday look-back, ascents, "Summit!" on a new best
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
async function open(when,deload=true){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
  await ctx.clock.setFixedTime(new Date(when));
  await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(1500);
  if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
  await p.evaluate(deload=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));
    const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const now=new Date(),day=n=>{const d=new Date(now);d.setDate(now.getDate()+n);return key(d)};
    D.bw={type:'body',date:day(-20),weight:80};
    // 3 sessions a week for the last 4 weeks, except the most recent week has 2 (one missed)
    const offs=[-2,-4,-8,-10,-15,-17,-19,-22,-24,-26];offs.forEach((o,i)=>{D['w'+i]={type:'workout',date:day(o),name:'Full body',kind:'gym',exercises:[{name:'Barbell back squat',sets:[{kg:100,reps:5,done:true},{kg:100,reps:5,done:true}]},{name:'Push-up',sets:[{reps:10,done:true}]}]}});
    D.c1={type:'cardio',date:day(-1),activity:'Run',mins:30,km:5};D.c2={type:'cardio',date:day(-3),activity:'Cycle',mins:40,km:10};
    // a programme: 8 weeks, started 3 weeks ago, today planned
    [-21,-14,-7,-4,-2,0,7].forEach((o,i)=>{const wk=[1,2,3,4,4,4,5][i];D['pl'+i]={type:'mplan',pid:'pg'+i,progId:'prog1',progName:'Glute builder',week:wk,weeks:8,name:'Lower · Wk '+wk,date:day(o),kind:'gym',note:wk===4&&deload?'Deload week: lighter weights and fewer sets. ':'',exercises:[{name:'Hip thrust',sets:[{kg:60,reps:10}]}]}});
    localStorage.setItem(k,JSON.stringify(D))},deload);
  await p.reload();await p.waitForTimeout(1500);return {p,ctx};
}
// Sunday 27 Dec 2026
{const {p,ctx}=await open('2026-12-27T10:00:00');
  const mom=p.locator('.wkstats .mom');check(await mom.count()===1,'Momentum tile replaces the streak tile');
  const mv=await p.evaluate(()=>PFSIS.momentum());check(mv===90,'momentum is high but not full after a missed session: '+mv);
  check((await mom.innerText()).includes(mv+'%'),'tile shows '+mv+'%');
  const cl=await p.evaluate(()=>({w:PFSIS.woClimb({kind:'gym',mins:45,exercises:[{sets:[{kg:100,reps:5,done:true}]}]}),n:PFSIS.woClimb({kind:'gym',mins:45,exercises:[{sets:[{kg:100,reps:5,done:false}]}]}),r:PFSIS.cardioClimb({activity:'Run',km:5}),c:PFSIS.cardioClimb({activity:'Cycle',km:10}),o:PFSIS.cardioClimb({activity:'HIIT',mins:20})}));
  check(cl.w>=280&&cl.w<=360,'45-min weights session ≈ 320 m (energy-based): '+cl.w);check(cl.n===0,'no sets done = no metres');
  check(cl.r===500&&cl.c===350&&cl.o===200,'cardio metres: run 100/km, ride 35/km, other 10/min ('+cl.r+', '+cl.c+', '+cl.o+')');
  const panel=p.locator('.panel.climb');check(await panel.count()===1,'Climbed this week panel on Today');
  const pt=await panel.innerText();check(/\d+ m/.test(pt)&&/to go to|Higher than/.test(pt),'shows metres and the next peak');
  check(await panel.locator('svg.ridge .rd-rock').count()===1,'Climbed panel draws the ridge');
  check(await panel.locator('svg.ridge .rd-boulder').count()===1,'boulder on the ridge');
  const rinfo=await p.evaluate(()=>{const R=PFSIS.ridge();return {a:R.actual,svg:R.svg}});
  check(rinfo.a>=575?/Acrocorinth/.test(rinfo.svg)&&/V[\d.]+" stroke="var\(--fg\)"/.test(rinfo.svg):true,'a flag where the trail passes Acrocorinth ('+Math.round(rinfo.a)+' m)');
  check(JSON.stringify(await p.evaluate(()=>PFSIS.peaks().map(x=>x[0]))).includes('Mount Olympus'),'landmarks include Acrocorinth to Everest via Olympus');
  await p.click('[data-act=climbHow]');await p.waitForTimeout(200);check(/hill-walkers/.test(await panel.innerText()),'How it works explains the maths');
  const mc=await p.locator('.panel.missed').innerText().catch(()=>'');check(/rolled back a little, not to the bottom/.test(mc)&&mc.includes('Momentum '+mv+'%'),'missed card: forgiving boulder line');
  const sc=p.locator('.panel.summit');check(await sc.count()===1,'Sunday: summit card shows');
  const st=await sc.innerText();check(/Summit\./i.test(st)&&/Sisyphus happy/.test(st)&&/Camus/.test(st),'summit card has the Camus line');
  check(await sc.locator('[data-act=cardShare]').count()===1,'Share my week button');
  check(await sc.locator('svg.skyline').count()===1&&/You ·/.test(await sc.locator('svg.skyline').textContent()),'summit card shows the skyline with You');
  check(/2\s*cardio/i.test(st),'a run plus a ride is labelled Cardio, not Runs');
  await sc.scrollIntoViewIfNeeded();await p.screenshot({path:'tests/shots/sisyphus-summit.png'});
  await p.click('.panel.summit [data-act=summitDone]');await p.waitForTimeout(300);check(await p.locator('.panel.summit').count()===0,'closing it hides it for that week');
  const k=await p.locator('.hero-k').first().innerText().catch(()=>'');check(/descent/i.test(k),'deload week reads Descent in the hero: '+k);
  const asc=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=PFSIS.ascentsPanel();return d.innerText});
  check(/Ascent 1: Glute builder/.test(asc)&&/You are here/.test(asc),'You › Progress lists the ascent: '+asc.split('\n').slice(0,4).join(' / '));
  const sum=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=PFSIS.woSummary({type:'workout',date:'2026-12-27',name:'Lower',kind:'gym',mins:50,exercises:[{name:'Hip thrust',sets:[{kg:80,reps:8,done:true}]}],prs:[{name:'Hip thrust',txt:'80 kg × 8'}]});return d.innerText});
  check(/Summit\./.test(sum)&&/Hip thrust 80 kg × 8, a new best/.test(sum),'a new best shows as Summit.');check(/Climbed/.test(sum),'summary has a Climbed tile');
  await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:'tests/shots/sisyphus-today.png',fullPage:true});
  await ctx.close()}
// Monday 28 Dec: last week's look-back; Wednesday 30 Dec: none
{const {p,ctx}=await open('2026-12-28T09:00:00',false);const sc=p.locator('.panel.summit');check(await sc.count()===1,'Monday: last week summit card');
  check(/Start this week's climb/.test(await sc.innerText()),'Monday button: Start this week\'s climb');
  check(/ascent 1/i.test(await p.locator('.hero-k').first().innerText().catch(()=>'')),'normal week reads Ascent 1');await ctx.close()}
{const {p,ctx}=await open('2026-12-30T09:00:00');check(await p.locator('.panel.summit').count()===0,'midweek: no summit card');
  const sv=await p.locator('.panel.climb svg.ridge').innerHTML().catch(()=>'');check(/stroke-dasharray="3 4"/.test(sv),'midweek: the rest of the plan is a dotted line');
  await p.locator('.panel.climb').scrollIntoViewIfNeeded();await p.screenshot({path:'tests/shots/sisyphus-ridge.png'});await ctx.close()}
console.log('errors',errs);if(errs.length)fails.push('page errors');
await b.close();if(fails.length){console.log('FAILED: '+fails.length);process.exit(1)}
