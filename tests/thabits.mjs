// Habits: perfect-day streak, confetti + badge when the last habit is ticked, water and habit reminders on the phone (fake iPhone).
import { createRequire } from 'module';const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(()=>{try{localStorage.setItem('pf-rdpopoff','1')}catch(e){}
  const calls=window.__hk=[];const d0=new Date();const mid=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate());const y=new Date(mid-864e5);
  const noop=new Proxy({},{get:(t,k)=>k==='then'?undefined:async()=>({display:'granted',value:{}})});
  const Health={isAvailable:async()=>({available:true,platform:'ios'}),requestAuthorization:async o=>{calls.push(['auth',o]);return {readAuthorized:o.read,writeAuthorized:o.write,readDenied:[],writeDenied:[]}},
    queryAggregated:async o=>{calls.push(['agg',o.dataType]);if(o.dataType==='steps')return {samples:[{value:9123,startDate:mid.toISOString(),endDate:d0.toISOString()}]};
      const days=[...Array(15)].map((_,i)=>new Date(mid.getFullYear(),mid.getMonth(),mid.getDate()-14+i));const val={restingHeartRate:i=>i===14?57:60+(i%3),heartRate:i=>i===14?49:52,heartRateVariability:i=>i===14?52:42+(i%4)}[o.dataType];
      return {samples:val?days.map((d,i)=>({value:val(i),startDate:d.toISOString(),endDate:new Date(+d+864e5).toISOString()})):[]}},
    readSamples:async o=>{calls.push(['read',o.dataType]);if(o.dataType==='heartRate'){const a=+new Date(o.startDate),b=+new Date(o.endDate);return {samples:[...Array(12)].map((_,i)=>({value:100+i*5,startDate:new Date(a+(b-a)*i/12).toISOString()}))}}
      if(o.dataType==='sleep'&&o.limit>1000){const out=[];for(let i=1;i<=14;i++){const m=new Date(mid.getFullYear(),mid.getMonth(),mid.getDate()-14+i);out.push({sleepState:'deep',startDate:new Date(+m-3600e3).toISOString(),endDate:new Date(+m+3*3600e3).toISOString()},{sleepState:'rem',startDate:new Date(+m+3*3600e3).toISOString(),endDate:new Date(+m+(i===14?5.5:6.5)*3600e3).toISOString()})}return {samples:out}}
      if(o.dataType==='sleep')return {samples:[{sleepState:'inBed',startDate:new Date(mid-3*3600e3).toISOString(),endDate:new Date(+mid+5*3600e3).toISOString()},{sleepState:'deep',startDate:new Date(mid-2*3600e3).toISOString(),endDate:new Date(+mid+1.5*3600e3).toISOString()},{sleepState:'rem',startDate:new Date(+mid+1.5*3600e3).toISOString(),endDate:new Date(+mid+5.5*3600e3).toISOString()},{sleepState:'awake',startDate:new Date(+mid+5.5*3600e3).toISOString(),endDate:new Date(+mid+5.7*3600e3).toISOString()}]};
      if(o.dataType==='weight')return {samples:[{value:80.44,sourceId:'com.withings.wiScaleNG',startDate:new Date(+y+8*3600e3).toISOString()},{value:81,sourceId:'com.rizjr.projectfitness',startDate:new Date(+mid-10*864e5).toISOString()}]};return {samples:[]}},
    saveSample:async o=>{calls.push(['saveSample',o])}};
  const PFWorkout={requestAuthorization:async()=>{calls.push(['wauth']);return {granted:true,workouts:true}},saveWorkout:async o=>{calls.push(['saveWorkout',o]);return {id:'HK-UUID-1'}}};
  const impl={Health,PFWorkout,Haptics:{impact:async o=>{calls.push(['haptic',o.style])},vibrate:async()=>{}},LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async o=>{(window.__notes=window.__notes||[]).push(...o.notifications.map(n=>({id:n.id,title:n.title,body:n.body,at:n.schedule.at})))},cancel:async()=>{},getPending:async()=>({notifications:[]})},StatusBar:{setStyle:async()=>{},setOverlaysWebView:async()=>{}},App:{}};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{},PluginHeaders:Object.keys(impl).map(name=>({name,methods:[]})),
    nativePromise:(n,m,o)=>{const P=impl[n];if(!P||!P[m])return Promise.reject(new Error(n+'.'+m+' is not implemented on ios'));return Promise.resolve().then(()=>P[m](o))},
    addListener:(n,ev,cb)=>{calls.push(['listen',n+':'+ev]);return 'cb1'},removeListener:()=>{}};
});
await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());await ctx.route('**/cdn.jsdelivr.net/**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8767/');await p.waitForTimeout(900);
if(await p.locator('[data-act=gateLocal]').count()){await p.click('[data-act=gateLocal]');await p.waitForTimeout(300)}
if(await p.locator('[data-act=obSkip]').count()){await p.locator('[data-act=ob][data-k=name]').fill('Riz');await p.click('[data-act=obSkip]')}
await p.waitForTimeout(300);const ok=[];const chk=(c,m)=>{ok.push(!!c);console.log((c?'ok   ':'FAIL ')+m)};
// six perfect days before today
await p.evaluate(()=>{const pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  for(const k of Object.keys(localStorage))if(k.startsWith('hpc-docs:')){const d=JSON.parse(localStorage.getItem(k));const H=(d.settings&&d.settings.habits)||["50 bodyweight reps","2 litres of water","8,000+ steps","7+ hours sleep","Protein at every meal"];
    d.settings={...(d.settings||{type:'settings'}),habits:H};
    for(let i=1;i<=6;i++){const t=new Date();t.setHours(12);t.setDate(t.getDate()-i);d['day_'+key(t)]={type:'day',date:key(t),foods:[],habits:Object.fromEntries(H.map(h=>[h,true]))}}
    localStorage.setItem(k,JSON.stringify(d))}});
await p.reload();await p.waitForTimeout(1200);
const line=await p.locator('.hbstreak').first().innerText();console.log('streak line:',line.replace(/\n/g,' | '));chk(/6-day streak/.test(line),'streak counts the last 6 perfect days');
const chips=p.locator('.hchip[data-act=habitTap]');const n=await chips.count();
for(let i=0;i<n-1;i++){await chips.nth(i).click();await p.waitForTimeout(120)}
chk(await p.locator('canvas.confetti').count()===0,'no celebration before the last habit');
await chips.nth(n-1).click();await p.waitForTimeout(250);
chk(await p.locator('canvas.confetti').count()===1,'confetti when every habit is ticked');
const toast=await p.innerText('#toast').catch(()=>'');console.log('toast:',toast);chk(/New badge: One week/.test(toast),'7th perfect day earns the "One week" badge');
await p.screenshot({path:'tests/shots/habits-reward.png'});await p.waitForTimeout(2600);chk(await p.locator('canvas.confetti').count()===0,'confetti clears itself');
const line2=await p.locator('.hbstreak').first().innerText();console.log('after:',line2.replace(/\n/g,' | '));chk(/7-day perfect streak/.test(line2)&&/One week/.test(line2)&&/Two weeks · 7 days to go/.test(line2),'streak 7, badge shown, next badge counted');
await chips.nth(0).click();await p.waitForTimeout(200);chk(/6-day streak/.test(await p.locator('.hbstreak').first().innerText()),'unticking takes today off the streak');
await chips.nth(0).click();await p.waitForTimeout(300);
// reminders: water every 2 h and habits at 20:00, scheduled on the phone
await p.click('[data-tab=you]');await p.click('[data-act=openSettings]');await p.click('[data-act=setPage][data-v=reminders]');await p.waitForTimeout(200);
if(await p.locator('[data-act=pushOn]').count()){await p.click('[data-act=pushOn]');await p.waitForTimeout(400)}
await p.check('[data-act=remOn][data-k=water]');await p.waitForTimeout(200);await p.check('[data-act=remOn][data-k=habits]');await p.waitForTimeout(200);
await p.fill('[data-act=remTime][data-k=habits]','23:59');await p.locator('[data-act=remTime][data-k=habits]').dispatchEvent('change');await p.waitForTimeout(200);
await p.screenshot({path:'tests/shots/reminders-water.png',fullPage:true});
// untick water today so today's water reminders are still due
await p.click('[data-tab=today]');await p.waitForTimeout(200);await p.locator('.hchip[data-act=habitTap]',{hasText:'water'}).first().click();await p.waitForTimeout(800);
const notes=await p.evaluate(()=>window.__notes||[]);const last=new Map();notes.forEach(x=>last.set(x.id,x));const L=[...last.values()];
const water=L.filter(x=>x.id>=1600&&x.id<1700),hab=L.filter(x=>x.id>=1700&&x.id<1800);
console.log('water notes',water.length,'e.g.',water[0]&&water[0].title,'| habit notes',hab.length,'e.g.',hab[0]&&(hab[0].title+' / '+hab[0].body));
chk(water.length>=20,'water reminders scheduled through the week');chk(hab.length>=6,'habit reminders scheduled');
const late=new Date().getHours()===23&&new Date().getMinutes()>=58;chk(late||hab.some(x=>/habit to go/.test(x.title)&&/water/i.test(x.body)),"today's habit reminder names what's left");
chk(!errs.length,'no page errors '+JSON.stringify(errs));await b.close();process.exitCode=ok.every(Boolean)?0:1;
