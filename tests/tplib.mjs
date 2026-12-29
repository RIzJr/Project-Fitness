// Proven programmes library: ranked beginner to advanced, splits/hybrid filters, the research behind each, use one for yourself,
// your results on it, and the "check with your PT" note for people who train with a coach
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route(/supabase\.co/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.waitForTimeout(400);await p.click('[data-tab=train]');await p.waitForTimeout(300);
await p.click('.plib-entry[data-act=plibOpen]');await p.waitForTimeout(300);
const n=await p.locator('.plib').count();check(n===11,'library lists 11 programmes ('+n+')');
const lv=await p.locator('.plib-lv .label').allInnerTexts();check(lv.join('|').toLowerCase()==='1 · beginner|2 · novice|3 · intermediate|4 · advanced','ranked beginner to advanced: '+lv.join(' / '));
const levels=await p.evaluate(()=>[...document.querySelectorAll('.plib .plv i.on')].length);check(levels>11,'each card shows its level');
await p.click('[data-act=plibType][data-v=hybrid]');await p.waitForTimeout(200);const h=await p.locator('.plib').count(),hh=await p.locator('.plib.hyb').count();check(h===4&&hh===4,'hybrid filter shows the 4 lift + run plans');
await p.click('[data-act=plibType][data-v=splits]');await p.waitForTimeout(200);check(await p.locator('.plib.hyb').count()===0&&await p.locator('.plib').count()===7,'splits filter shows lifting only');
await p.click('[data-act=plibType][data-v=""]');await p.click('[data-act=plibLvl][data-v="1"]');await p.waitForTimeout(200);check(await p.locator('.plib').count()===2,'beginner filter');
await p.click('[data-act=plibLvl][data-v=""]');await p.waitForTimeout(200);
await p.click('[data-act=plibHelp]');await p.waitForTimeout(150);check(/start with the lower one/.test(await p.locator('.panel').first().innerText()),'"Which level am I?" explains the levels');
await p.click('[data-act=plibCard][data-k=ev-fb3]');await p.waitForTimeout(200);
const body=await p.locator('.plib-body').innerText();
for(const t of ['Who it','What to expect','Why it works','The research','The week'])check(body.toLowerCase().includes(t.toLowerCase()),'card shows: '+t);
check(/Schoenfeld/.test(body),'sources are named');check(await p.locator('.plib-coach').count()===0,'no coach note for someone without a coach');
await p.screenshot({path:'tests/shots/plib-card.png',fullPage:false});
// every exercise in every programme is in the exercise library or is a timed run block
const bad=await p.evaluate(()=>{const out=[];PFSIS.evid().forEach(P=>P.days.forEach(d=>d.exercises.forEach(e=>{if(!e.rx.secs&&!PFSIS.inLib(e.name))out.push(P.key+': '+e.name)})));return out}).catch(e=>['ERR '+e.message]);
check(!bad.length,'every lift is in the exercise library '+bad.join(', '));
// use it for myself
await p.click('[data-act=plibUse][data-k=ev-fb3]');await p.waitForTimeout(300);
const sel=await p.locator('select[data-k=clientUid]').inputValue().catch(()=>'');check(sel==='me','assign panel opens for Myself');
const days=await p.evaluate(()=>PFSIS.state().assign.days);check(JSON.stringify(days)==='[0,2,4]','3-day plan defaults to Mon, Wed, Fri');
await p.click('[data-act=assignGo]');await p.waitForTimeout(400);
const nplans=await p.evaluate(()=>Object.values(PFSIS.state().docs).filter(d=>d.type==='mplan').length);check(nplans===30,'30 sessions added to my plan ('+nplans+')');
await p.click('.plib-entry[data-act=plibOpen]');await p.waitForTimeout(200);await p.click('[data-act=plibCard][data-k=ev-fb3]');await p.waitForTimeout(200);
check(/sessions planned/.test(await p.locator('.plib-res').innerText().catch(()=>'')),'card shows your results area once you use it');
check(/Use it again/.test(await p.locator('[data-act=plibUse][data-k=ev-fb3]').innerText()),'button says Use it again');
// someone with a coach: the PT note and a check before switching
await p.evaluate(()=>{const S=PFSIS.state();Object.values(S.docs).find(d=>d.type==='mplan').coachName='Riz Mangilit'});await p.click('[data-act=plibClose]');await p.waitForTimeout(200);await p.click('.plib-entry[data-act=plibOpen]');await p.waitForTimeout(200);
const note=await p.locator('.plib-coach').innerText().catch(()=>'');check(/best way to find the right programme/.test(note),'clients are told their PT is the best way to choose: '+note.slice(0,80));
await p.click('[data-act=plibCard][data-k=ev-ul4]');await p.waitForTimeout(150);await p.click('[data-act=plibUse][data-k=ev-ul4]');await p.waitForTimeout(200);
check(/Check with/.test(await p.locator('.plib-ask').innerText().catch(()=>'')),'using a programme asks them to check with their PT first');
await p.screenshot({path:'tests/shots/plib-coach.png'});
await p.click('[data-act=plibUse][data-k=ev-ul4][data-ok]');await p.waitForTimeout(300);check(await p.locator('[data-act=assignGo]').count()===1,'"Use it anyway" still works');
check(!errs.length,'no page errors '+errs.join(' | '));
await b.close();if(fails.length){console.log('FAILED',fails.length);process.exit(1)}console.log('ALL PASS');
