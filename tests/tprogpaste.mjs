// Paste a plain-text programme (Programmes › Paste programme), check the draft, save it, copy it back out as text, and assign it in flexible order
import { createRequire } from 'module';import fs from 'fs';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8767'});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(800);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');
if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.click('[data-tab=train]');await p.click('[data-act=progOpenTrain]');
await p.click('[data-act=progPaste]');await p.waitForTimeout(200);
console.log('paste screen:',await p.locator('#pgPasteTxt').count()===1?'ok':'MISSING');
await p.screenshot({path:'tests/shots/progpaste-empty.png'});
// empty -> friendly toast
await p.click('[data-act=pgPasteGo]');console.log('empty toast:',await p.innerText('#toast'));
// nonsense -> friendly toast, stays on paste screen
await p.fill('#pgPasteTxt','hello there');await p.click('[data-act=pgPasteGo]');await p.waitForTimeout(100);console.log('junk toast:',await p.innerText('#toast'),'| still paste:',await p.locator('#pgPasteTxt').inputValue());
// example fills the box
await p.click('[data-act=pgPasteEx]');console.log('example lines:',(await p.locator('#pgPasteTxt').inputValue()).split('\n').length);
// the real programme
const txt=fs.readFileSync('tests/fixtures/prog-paste.txt','utf8');await p.fill('#pgPasteTxt',txt);await p.click('[data-act=pgPasteGo]');await p.waitForTimeout(300);
console.log('toast:',await p.innerText('#toast'));
console.log('name:',await p.locator('#pg_name').inputValue());
const tabs=await p.locator('[data-act=pgDay]').allInnerTexts();console.log('days:',tabs.join(' / '));
console.log('first ex:',await p.locator('#pgx0').inputValue(),'| demos drawn:',await p.locator('.plex svg').count());
await p.screenshot({path:'tests/shots/progpaste-editor.png'});
// copy as text from the draft, compare with what was pasted (same programme)
await p.click('[data-act=progCopyText]');await p.waitForTimeout(200);const clip=await p.evaluate(()=>navigator.clipboard.readText());
console.log('copied lines:',clip.split('\n').filter(Boolean).length,'| has hip thrust line:',/Hip thrust machine \| 4 x 8-12 \| RIR 2 \| tempo 2-0-1-2 \| rest 120 \| \+5 kg/.test(clip));
await p.click('[data-act=pgSave]');await p.waitForTimeout(200);
const item=p.locator('.item:has(b:text("Siham · Glute focus & fat loss"))');console.log('list label:',(await item.locator('.small.muted').first().innerText()));
await item.locator('[data-act=assignNew]').click();await p.selectOption('[data-act=asF][data-k=clientUid]','me');await p.click('[data-act=asMode][data-v="1"]');
console.log('assign:',(await p.locator('section.panel:has(h2:text("Assign")) .small.muted').last().innerText()));
await p.click('[data-act=assignGo]');await p.waitForTimeout(400);
const plans=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));return Object.values(JSON.parse(localStorage.getItem(k))).filter(d=>d.type==='mplan').sort((a,b)=>a.seq-b.seq)});
console.log('sessions:',plans.length,'| first 6:',plans.slice(0,6).map(x=>x.name).join(', '));
const walk=plans.filter(x=>x.name.startsWith('C ·')).map(x=>x.exercises.find(e=>e.name==='Treadmill incline walk').rx.secs);console.log('incline walk secs by round:',walk.join(','));
const bike=plans.filter(x=>x.name.startsWith('E ·')).map(x=>x.exercises.find(e=>e.name==='Bike intervals').rx.sets);console.log('bike sets by round:',bike.join(','));
const ht=plans.filter(x=>x.name.startsWith('A ·')).map(x=>{const r=x.exercises[0].rx;return r.sets+'x'+r.reps+' rir'+r.rir});console.log('hip thrust by round:',ht.join(' · '));
console.log('last date:',plans.at(-1).date,'first:',plans[0].date);
console.log('errors',errs);await b.close();
