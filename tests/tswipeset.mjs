// swipe a set left to remove it: list rows and focus chips, undo, short swipe snaps back, keeps one set, no accidental tick/select
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:false});await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count())await p.click('[data-act=obSkip]');
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));const D=JSON.parse(localStorage.getItem(k));const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  D.mpc={type:'mplan',pid:'ppc',name:'Upper A',date:t,kind:'gym',exercises:[{name:'Barbell bench press',sets:[{kg:60,reps:8},{kg:62.5,reps:8},{kg:65,reps:6},{kg:70,reps:4}]},{name:'Lat pulldown',sets:[{kg:50,reps:10}]}]};localStorage.setItem(k,JSON.stringify(D))});
await p.reload();await p.waitForTimeout(1500);await p.click('.startpill[data-act=planStart]');await p.waitForTimeout(400);
await p.evaluate(()=>{const x=document.createElement('button');x.dataset.act='wpGo';x.dataset.v='1';document.body.appendChild(x);x.click();x.remove()});await p.waitForTimeout(500);
const drag=async(el,dist,dy=0)=>{const r=await el.boundingBox();const x=r.x+r.width*.6,y=r.y+r.height/2;await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(x-dist*i/10,y+dy*i/10);await p.mouse.up();await p.waitForTimeout(450)};
const chips=async()=>(await p.locator('.wp-sets .wp-chip[data-act=wpSet]').allInnerTexts()).join(',');
// FOCUS: select set 3, then swipe set 2 away -> 3 chips, current set stays the 65 kg one
await p.locator('.wp-chip[data-act=wpSet]').nth(2).click();await p.waitForTimeout(200);
await drag(p.locator('.wp-chip[data-act=wpSet]').nth(1),160);
check((await p.locator('.wp-chip[data-act=wpSet]').count())===3,'focus: swiping Set 2 left removes it ('+await chips()+')');
const kg=await p.locator('.player').innerText();check(/65/.test(kg),'focus: the selected set (65 kg) is still the current one');
check(await p.locator('#toast .undo').count()===1,'Undo offered');
await p.click('#toast .undo');await p.waitForTimeout(300);check((await p.locator('.wp-chip[data-act=wpSet]').count())===4,'Undo puts the set back');
// short swipe snaps back
await drag(p.locator('.wp-chip[data-act=wpSet]').nth(3),30);check((await p.locator('.wp-chip[data-act=wpSet]').count())===4,'a short swipe snaps back, nothing removed');
// LIST view
await p.click('[data-act=wpView][data-v=list]');await p.waitForTimeout(400);
const rows=()=>p.locator('.wl-open .wl-grid.sw-row');check(await rows().count()===4,'list: 4 set rows');
await drag(rows().nth(3),200);check(await rows().count()===3,'list: swiping row 4 left removes it');
const vals=await p.locator('.wl-open input[data-f=kg]').evaluateAll(a=>a.map(x=>x.value));check(vals.join()==='60,62.5,65','list: the right set went (left '+vals.join()+')');
// swipe starting on an input works and doesn't leave it focused
await drag(p.locator('.wl-open input[data-f=kg]').nth(0),200);check(await rows().count()===2,'list: swipe starting on the kg box also removes');
check(await p.evaluate(()=>!(document.activeElement&&document.activeElement.tagName==='INPUT')),'no box left focused');
// done tick not toggled by a swipe
const ticks=await p.locator('.wl-open [data-act=wlDone][aria-pressed=true]').count();check(ticks===0,'swipes did not tick any set');
// vertical drag does nothing
await drag(rows().nth(0),0,60);check(await rows().count()===2,'vertical drag does not remove');
// keep at least one: open Lat pulldown (1 set) and swipe
await p.click('.wl-row[data-act=wlOpen]');await p.waitForTimeout(300);await drag(rows().nth(0),200);
check(await rows().count()===1&&/at least one set/.test(await p.locator('#toast').innerText()),'an exercise keeps at least one set');
console.log('errors',errs);if(errs.length)fails.push('page errors');console.log(fails.length?'FAILED: '+fails.join('; '):'ALL OK');await b.close();if(fails.length)process.exit(1);
