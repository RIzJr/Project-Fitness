// GPS route tracking: fake GPS run (about 1.6 km at 3 m/s), a pause with movement that must not count, splits, summary, saved route, history thumbnail
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,geolocation:{latitude:51.5800,longitude:-0.3350,accuracy:5},permissions:['geolocation']});
await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route('**/cdnjs.cloudflare.com/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date()});
await p.goto('http://localhost:8767/');await p.clock.runFor(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.click('[data-tab=train]');await p.click('[data-act=trainView][data-v=cardio]');await p.clock.runFor(300);
const cbg=await p.locator('[data-act=trainView][data-v=cardio]').evaluate(e=>getComputedStyle(e).backgroundColor);check(cbg==='rgb(255, 122, 61)','Cardio tab is orange when selected ('+cbg+')');
check(await p.locator('[data-act=cGps][data-v="1"][aria-pressed=true]').count()===1,'Track my route is on by default for an outdoor run');
await p.click('[data-act=cPlace][data-v=Treadmill]');check(await p.locator('[data-act=cGps]').count()===0,'no route option on the treadmill');
await p.click('[data-act=cPlace][data-v=Outdoors]');
await p.click('[data-act=cfStart]');await p.clock.runFor(1000);
check(await p.locator('#cfRoute').count()===1,'focus mode shows the route box');
check(await p.locator('#cfDist').count()===1&&await p.locator('#cfPace').count()===1,'distance and pace shown');
// run east at 3 m/s: 12 m every 4 s
let lat=51.5800,lon=-0.3350;const mLon=1/(111320*Math.cos(lat*Math.PI/180));
const step=async(m)=>{lon+=m*mLon;await ctx.setGeolocation({latitude:lat,longitude:lon,accuracy:5});await p.clock.runFor(4000)};
for(let i=0;i<100;i++)await step(12);   // 1200 m
const d1=+(await p.locator('#cfDist').innerText());check(d1>1.1&&d1<1.3,'distance after 1.2 km of running: '+d1+' km');
const pace=await p.locator('#cfPace').innerText();check(/^5:[3-9]\d$/.test(pace),'current pace about 5:33 /km: '+pace);
check(await p.locator('#cfGps.good').count()===1,'GPS signal shows good');
await p.screenshot({path:'tests/shots/route-live.png'});
// pause, get driven 500 m away, resume: no distance across the gap
await p.click('[data-act=cfPause]');for(let i=0;i<5;i++)await step(100);
await p.click('[data-act=cfPause]');await p.clock.runFor(1000);
for(let i=0;i<40;i++)await step(12);   // 480 m more
const d2=+(await p.locator('#cfDist').innerText());check(d2>1.6&&d2<1.75,'pause gap not counted: '+d2+' km');
// a GPS glitch (300 m jump in 4 s) is ignored
await step(300);const d3=+(await p.locator('#cfDist').innerText());check(Math.abs(d3-d2)<0.02,'GPS jump ignored: '+d3);
await p.click('[data-act=cfEnd]');await p.clock.runFor(500);
const km=await p.locator('#cf_km').inputValue();check(+km>1.6&&+km<1.75,'distance filled in on the summary: '+km);
check(await p.locator('.cfsum .rmap .rsvg path').count()===1,'summary draws the route');
check(await p.locator('.cfsum .splits [role=row]').count()===1,'one km split shown');
const sp=await p.locator('.cfsum .splits b').first().innerText();check(/^5:[3-9]\d$/.test(sp),'split 1 about 5:33: '+sp);
const pd=await p.locator('.cfsum .rmap .rsvg path').getAttribute('d');check((pd.match(/M/g)||[]).length===2,'route has a gap where you paused');
await p.screenshot({path:'tests/shots/route-summary.png',fullPage:false});
await p.click('[data-act=cfSave]');await p.clock.runFor(800);
const doc=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hpc-docs:'));return Object.values(JSON.parse(localStorage.getItem(k))).find(d=>d.type==='cardio')});
check(doc&&typeof doc.route==='string'&&doc.route.length>20,'saved session has an encoded route ('+(doc&&doc.route.length)+' chars)');
check(doc&&doc.km>1.6&&doc.splits&&doc.splits.length===1&&doc.rbrk&&doc.rbrk.length===1,'saved km, splits and the pause break');
check(await p.locator('.hist .rthumb').count()===1,'history shows the route thumbnail');
await p.click('.hist .rthumb');await p.clock.runFor(300);
check(await p.locator('.hist .rmap').count()===1&&await p.locator('.hist .splits').count()===1,'tapping it opens the route and splits');
{const ht=await p.locator('.hist .item .small.muted').first().innerText();check(/5:[3-4]\d\/km/.test(ht),'history pace uses exact time: '+ht)}
await p.screenshot({path:'tests/shots/route-history.png'});
// GPS off: no route recorded
await p.click('[data-act=cGps][data-v="0"]');await p.click('[data-act=cfStart]');await p.clock.runFor(1000);
check(await p.locator('#cfRoute').count()===0,'with Track my route off there is no route box');
await p.click('[data-act=cfEnd]');await p.clock.runFor(300);await p.click('[data-act=cfDiscard]');await p.click('[data-act=cfDiscard]');
console.log('errors',errs);if(errs.length)fails.push('page errors');
await b.close();if(fails.length){console.log('FAILED: '+fails.length);process.exit(1)}
