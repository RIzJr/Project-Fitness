// Route tracking in the iPhone app: the background-location plugin (fake) gets one watcher with a background message, its locations draw the route, End removes the watcher, a "not authorised" error shows a clear message
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[],fails=[];const check=(c,m)=>{console.log((c?'ok  ':'FAIL ')+m);if(!c)fails.push(m)};
const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}
  const calls=window.__g=[];window.__deny=false;
  const BG={addWatcher:async(o,cb)=>{calls.push('add:'+JSON.stringify({bt:!!o.backgroundTitle,bm:!!o.backgroundMessage,rp:o.requestPermissions,stale:o.stale}));window.__cb=cb;if(window.__deny)setTimeout(()=>cb(null,{code:'NOT_AUTHORIZED'}),10);return 'W1'},removeWatcher:async o=>{calls.push('remove:'+o.id)},openSettings:async()=>{}};
  const impl={Haptics:{impact:async()=>{},vibrate:async()=>{}},LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>{},cancel:async()=>{},getPending:async()=>({notifications:[]})},StatusBar:{setStyle:async()=>{},setOverlaysWebView:async()=>{}}};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{},registerPlugin:n=>n==='BackgroundGeolocation'?BG:new Proxy({},{get:()=>async()=>({})}),
    nativePromise:(n,m,o)=>{const P=impl[n];if(!P||!P[m])return Promise.reject(new Error(n+'.'+m+' not implemented'));return Promise.resolve().then(()=>P[m](o))},addListener:()=>0,removeListener:()=>{}};
});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());await ctx.route('**/cdnjs.cloudflare.com/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date()});await p.goto('http://localhost:8767/');await p.clock.runFor(1500);
if(await p.locator('[data-act=gateLocal]').count())await p.click('[data-act=gateLocal]');if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.click('[data-tab=train]');await p.click('[data-act=trainView][data-v=cardio]');await p.clock.runFor(200);
check(!/screen locked/.test(await p.locator('.gpsrow').innerText()),'no "keep the screen on" warning in the app');
await p.click('[data-act=cAct][data-v=Cycle]');await p.click('[data-act=cfStart]');await p.clock.runFor(500);
const calls=await p.evaluate(()=>window.__g);check(calls.length===1&&/"bt":true,"bm":true,"rp":true,"stale":false/.test(calls[0]),'one watcher with a background notification and permission request: '+calls[0]);
let lat=51.58,lon=-0.335;const mLon=1/(111320*Math.cos(lat*Math.PI/180));
for(let i=0;i<60;i++){lon+=24*mLon;await p.evaluate(([a,o])=>window.__cb({latitude:a,longitude:o,accuracy:6,time:Date.now()}),[lat,lon]);await p.clock.runFor(4000)}   // 6 m/s ride
const d=+(await p.locator('#cfDist').innerText());check(d>1.3&&d<1.5,'ride distance from plugin locations: '+d);
const sp=await p.locator('#cfPace').innerText();check(/^2[01]\.\d km\/h$/.test(sp),'cycling shows speed in km/h: '+sp);
await p.click('[data-act=cfEnd]');await p.clock.runFor(300);
check((await p.evaluate(()=>window.__g)).includes('remove:W1'),'End removes the watcher');
await p.click('[data-act=cfSave]');await p.clock.runFor(500);
// permission refused
await p.evaluate(()=>{window.__deny=true});await p.click('[data-act=cAct][data-v=Run]');await p.click('[data-act=cfStart]');await p.clock.runFor(800);
check(/Allow location/.test(await p.locator('#cfGps').innerText()),'refused location shows how to allow it');
console.log('errors',errs);if(errs.length)fails.push('page errors');
await b.close();if(fails.length){console.log('FAILED: '+fails.length);process.exit(1)}
