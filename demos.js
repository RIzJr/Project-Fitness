// Project Fitness: animated move and exercise demos. Loaded in the background after the app starts (keeps start-up fast).
(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* ---------- move demos: small animated figures drawn in code (no downloads, work offline) ---------- */
// Each demo: key frames of joint positions on a 100×100 stage, floor at y=92, figure facing right.
// h head, s shoulder (s2 far shoulder, front views), p hip (p2), c spine bend, e/w elbow/wrist, k/f knee/foot, n fingertip. 1 = near side, 2 = far side.
const P_STAND={h:[50,15],s:[50,25],p:[50,51],e1:[51,38],w1:[52,50],e2:[49,38],w2:[48,50],k1:[51,71],f1:[51,91],k2:[49,71],f2:[49,91]};
const P_FRONT={h:[50,14],s:[42,25],s2:[58,25],p:[45,52],p2:[55,52],e1:[40,38],w1:[39,50],e2:[60,38],w2:[61,50],k1:[44,72],f1:[43,91],k2:[56,72],f2:[57,91]};
const P_QUAD={h:[74,58],s:[66,64],p:[36,69],e1:[66,76],w1:[66,89],e2:[67,76],w2:[67,89],k1:[36,89],f1:[18,90],k2:[37,89],f2:[19,90]};
const P_CHILD={h:[64,87],s:[56,83],p:[30,79],e1:[69,87],w1:[82,90],e2:[69,88],w2:[82,91],k1:[50,90],f1:[26,91],k2:[50,90],f2:[26,91]};
const pose=(base,o)=>({...base,...o});
const DEMOS={
  "cat-cow":{f:[pose(P_QUAD,{c:[51,77],h:[75,55]}),pose(P_QUAD,{c:[51,50],h:[71,75]})],tip:"Cow: drop the belly, look up. Cat: round the back, chin to chest."},
  "thread the needle":{f:[pose(P_QUAD,{e1:[63,51],w1:[61,39],h:[72,60]}),pose(P_QUAD,{s:[60,79],c:[48,72],e1:[51,85],w1:[41,88],e2:[70,81],w2:[68,89],h:[66,86]})],tip:"Reach up, then slide the arm under and rest the shoulder down."},
  "world's greatest stretch":{f:[{h:[78,54],s:[70,58],p:[50,72],e1:[68,71],w1:[67,85],e2:[72,71],w2:[75,84],k1:[70,73],f1:[74,91],k2:[33,84],f2:[16,90]},
    {h:[70,46],s:[66,55],p:[50,72],e1:[64,42],w1:[62,29],e2:[70,68],w2:[74,82],k1:[70,73],f1:[74,91],k2:[33,84],f2:[16,90]}],tip:"Lunge, elbow to instep, then rotate and reach to the ceiling."},
  "hip circles":{f:[pose(P_STAND,{p:[46,51],k1:[48,71],k2:[47,71],e1:[58,36],w1:[51,49],e2:[42,37],w2:[47,49]}),pose(P_STAND,{p:[50,49],e1:[58,36],w1:[52,48],e2:[42,37],w2:[48,48]}),pose(P_STAND,{p:[55,51],k1:[53,71],k2:[52,71],e1:[58,36],w1:[56,49],e2:[42,37],w2:[52,49]}),pose(P_STAND,{p:[50,53],e1:[58,36],w1:[52,51],e2:[42,37],w2:[48,51]})],loop:1,tip:"Hands on hips, draw big slow circles with your hips."},
  "deep squat":{f:[{h:[60,46],s:[56,55],p:[44,80],e1:[60,66],w1:[66,58],e2:[61,67],w2:[66,59],k1:[64,72],f1:[56,91],k2:[63,73],f2:[55,91]},{h:[57,45],s:[54,55],p:[43,83],e1:[59,66],w1:[65,57],e2:[60,67],w2:[65,58],k1:[64,73],f1:[56,91],k2:[63,74],f2:[55,91]}],tip:"Heels down, chest up, elbows gently pushing the knees out."},
  "arm circles":{f:[pose(P_STAND,{e1:[52,13],w1:[53,2]}),pose(P_STAND,{e1:[63,26],w1:[75,27]}),pose(P_STAND,{e1:[51,38],w1:[52,50]}),pose(P_STAND,{e1:[38,28],w1:[27,30]})],loop:1,tip:"Small circles first, getting bigger. Then reverse."},
  "child's pose":{f:[pose(P_CHILD,{}),pose(P_CHILD,{p:[31,77],s:[57,81],h:[66,86],w1:[86,90],w2:[86,91],e1:[71,86],e2:[71,87]})],tip:"Sit back on your heels, reach the arms long and breathe into your back."},
  "quad stretch":{f:[pose(P_STAND,{e2:[57,34],w2:[64,40]}),pose(P_STAND,{k1:[51,72],f1:[42,58],e1:[44,44],w1:[42,57],e2:[58,33],w2:[66,38]})],tip:"Heel to bum, knees together, stand tall. Hold something for balance."},
  "hamstring stretch":{prop:"step",f:[{h:[46,16],s:[46,26],p:[46,52],e1:[50,39],w1:[56,50],e2:[48,39],w2:[54,50],k1:[58,64],f1:[70,76],k2:[46,72],f2:[46,91]},{h:[72,34],s:[64,38],p:[44,52],e1:[66,51],w1:[66,62],e2:[64,51],w2:[64,63],k1:[57,64],f1:[70,76],k2:[45,72],f2:[45,91]}],tip:"Heel on a low step, leg straight, hinge forward with a flat back."},
  "hip flexor stretch":{f:[{h:[44,36],s:[43,46],p:[42,72],e1:[50,58],w1:[58,66],e2:[49,58],w2:[57,66],k1:[62,72],f1:[63,91],k2:[34,91],f2:[18,91]},{h:[50,37],s:[49,47],p:[48,73],e1:[52,35],w1:[54,23],e2:[55,58],w2:[62,66],k1:[64,73],f1:[64,91],k2:[34,91],f2:[18,91]}],tip:"Half kneel, squeeze the back glute and shift your hips forward."},
  "pigeon":{f:[{h:[54,48],s:[52,58],p:[48,84],e1:[56,74],w1:[60,90],e2:[55,74],w2:[58,90],k1:[66,88],f1:[52,90],k2:[30,90],f2:[12,91]},{h:[78,84],s:[70,80],p:[47,84],e1:[80,86],w1:[90,90],e2:[80,87],w2:[90,91],k1:[66,88],f1:[52,90],k2:[30,90],f2:[12,91]}],tip:"Front shin across, back leg long, then fold forward over the front leg."},
  "calf stretch":{prop:"wall",f:[{h:[63,22],s:[58,30],p:[44,54],e1:[70,30],w1:[81,28],e2:[70,31],w2:[81,30],k1:[60,72],f1:[64,91],k2:[35,72],f2:[26,91]},{h:[67,25],s:[62,33],p:[48,56],e1:[72,32],w1:[81,30],e2:[72,33],w2:[81,32],k1:[65,73],f1:[64,91],k2:[37,74],f2:[26,91]}],tip:"Hands on the wall, back leg straight, back heel pressed down."},
  "chest stretch":{prop:"door",f:[{h:[50,15],s:[50,25],p:[50,51],e1:[60,25],w1:[60,13],e2:[49,38],w2:[48,50],k1:[51,71],f1:[51,91],k2:[49,71],f2:[49,91]},{h:[65,16],s:[63,26],p:[58,51],e1:[60,25],w1:[60,13],e2:[62,39],w2:[62,50],k1:[64,71],f1:[68,91],k2:[52,71],f2:[46,91]}],tip:"Forearm on the door frame at shoulder height, step through gently."},
  "cross-body shoulder":{f:[pose(P_FRONT,{}),pose(P_FRONT,{e2:[46,29],w2:[33,30],e1:[38,36],w1:[46,30]})],tip:"Pull the arm across your chest above the elbow. Keep the shoulder down."},
  "lat stretch":{prop:"post",f:[{h:[58,19],s:[56,28],p:[48,52],e1:[68,30],w1:[79,32],e2:[68,31],w2:[79,33],k1:[49,72],f1:[50,91],k2:[48,72],f2:[49,91]},{h:[66,57],s:[60,52],p:[36,60],e1:[70,48],w1:[79,44],e2:[70,49],w2:[79,45],k1:[45,75],f1:[52,91],k2:[44,75],f2:[51,91]}],tip:"Hold a post, arms long, sit the hips back and let the chest drop."},
  "neck side":{f:[pose(P_FRONT,{}),pose(P_FRONT,{h:[44,17],e1:[34,22],w1:[42,10]})],tip:"Ear towards the shoulder, the other shoulder relaxed down."},
  "wrist":{f:[pose(P_STAND,{e1:[63,28],w1:[75,30],n1:[79,22],e2:[62,32],w2:[78,23]}),pose(P_STAND,{e1:[63,28],w1:[75,30],n1:[79,38],e2:[62,34],w2:[78,38]})],tip:"Arm straight, gently pull the fingers back, then down."},
  "chin tucks":{f:[pose(P_STAND,{h:[53,15]}),pose(P_STAND,{h:[48,15]})],tip:"Glide the head straight back to make a double chin. No nodding."},
  "shoulder rolls":{f:[pose(P_STAND,{}),pose(P_STAND,{s:[51,22],e1:[52,35],w1:[53,47],e2:[50,35],w2:[49,47]}),pose(P_STAND,{s:[47,22],e1:[48,35],w1:[49,47],e2:[46,35],w2:[45,47]}),pose(P_STAND,{s:[47,27],e1:[48,40],w1:[49,52],e2:[46,40],w2:[45,52]})],loop:1,tip:"Big slow circles: up, back and down."},
  "seated twist":{prop:"chair",f:[{h:[50,26],s:[42,37],s2:[58,37],p:[45,62],p2:[55,62],e1:[40,50],w1:[42,62],e2:[60,50],w2:[58,62],k1:[42,64],f1:[42,91],k2:[58,64],f2:[58,91]},{h:[55,27],s:[46,37],s2:[57,38],p:[45,62],p2:[55,62],e1:[48,48],w1:[56,58],e2:[64,47],w2:[66,58],k1:[42,64],f1:[42,91],k2:[58,64],f2:[58,91]}],tip:"Sit tall, then rotate from the middle of your back. Breathe out as you turn."},
  "standing hip flexor":{f:[{h:[48,16],s:[48,26],p:[48,52],e1:[42,38],w1:[45,50],e2:[54,38],w2:[52,50],k1:[60,72],f1:[64,91],k2:[42,72],f2:[32,91]},{h:[52,17],s:[51,27],p:[52,53],e1:[52,14],w1:[53,3],e2:[57,39],w2:[56,51],k1:[63,72],f1:[64,91],k2:[42,73],f2:[32,91]}],tip:"Split stance, squeeze the back glute, tuck the hips under, reach up."},
  "forward fold":{f:[pose(P_STAND,{}),{h:[55,82],s:[53,73],p:[45,50],e1:[56,83],w1:[57,90],e2:[54,83],w2:[55,90],k1:[50,70],f1:[48,91],k2:[49,70],f2:[47,91]}],tip:"Soft knees, let the head and arms hang heavy."},
  "legs up the wall":{prop:"wall",f:[{h:[39,88],s:[48,88],p:[74,88],e1:[44,92],w1:[36,92],e2:[44,91],w2:[36,91],k1:[77,68],f1:[78,48],k2:[76,68],f2:[77,48]},{h:[39,88],s:[48,87],p:[74,88],e1:[44,92],w1:[36,92],e2:[44,91],w2:[36,91],k1:[77,68],f1:[78,48],k2:[76,68],f2:[77,48]}],tip:"Bum close to the wall, legs resting up it, arms relaxed."},
  "leg swings":{prop:"wall",f:[pose(P_STAND,{w2:[60,30],e2:[56,30],k1:[62,66],f1:[72,80]}),pose(P_STAND,{w2:[60,30],e2:[56,30],k1:[40,68],f1:[32,84]})],tip:"Hold something steady, swing the leg forward and back, relaxed."},
  "inchworm":{f:[{h:[55,82],s:[53,73],p:[45,50],e1:[56,83],w1:[58,90],e2:[55,83],w2:[57,90],k1:[47,70],f1:[46,91],k2:[46,70],f2:[45,91]},{h:[80,70],s:[72,76],p:[46,82],e1:[73,84],w1:[74,91],e2:[74,84],w2:[75,91],k1:[33,87],f1:[20,90],k2:[33,87],f2:[20,90]}],tip:"Fold down, walk the hands out to a plank, then walk the feet in."},
  "glute bridge":{f:[{h:[22,87],s:[32,87],p:[54,86],e1:[40,91],w1:[50,91],e2:[40,90],w2:[50,90],k1:[66,72],f1:[68,91],k2:[65,72],f2:[67,91]},{h:[22,87],s:[32,85],p:[54,72],e1:[40,91],w1:[50,91],e2:[40,90],w2:[50,90],k1:[69,68],f1:[68,91],k2:[68,68],f2:[67,91]}],tip:"Feet flat, push through the heels and squeeze the glutes at the top."},
  "bodyweight squat":{f:[pose(P_STAND,{e1:[58,34],w1:[64,30],e2:[57,34],w2:[63,30]}),{h:[59,36],s:[55,45],p:[38,68],e1:[64,46],w1:[74,44],e2:[63,46],w2:[73,44],k1:[58,70],f1:[50,91],k2:[57,70],f2:[49,91]}],tip:"Sit back and down, chest up, knees track over the toes."},
  "band pull-apart":{f:[pose(P_FRONT,{e1:[38,30],w1:[44,30],e2:[62,30],w2:[56,30]}),pose(P_FRONT,{e1:[32,27],w1:[22,27],e2:[68,27],w2:[78,27]})],tip:"Arms straight at shoulder height, pull the band apart to your chest."},
  "scapular push-up":{f:[{h:[82,64],s:[74,68],p:[46,72],e1:[74,80],w1:[74,91],e2:[75,80],w2:[75,91],k1:[30,80],f1:[14,89],k2:[30,80],f2:[14,89]},{h:[82,61],s:[74,65],p:[46,71],e1:[74,78],w1:[74,91],e2:[75,78],w2:[75,91],k1:[30,80],f1:[14,89],k2:[30,80],f2:[14,89]}],tip:"Arms straight, squeeze the shoulder blades together, then push them apart."},
  "scapular pull-up":{prop:"bar",f:[{h:[50,26],s:[50,34],p:[50,60],e1:[51,22],w1:[52,10],e2:[49,22],w2:[48,10],k1:[51,77],f1:[51,92],k2:[49,77],f2:[49,92]},{h:[50,23],s:[50,30],p:[50,56],e1:[51,20],w1:[52,10],e2:[49,20],w2:[48,10],k1:[51,73],f1:[51,88],k2:[49,73],f2:[49,88]}],tip:"Hang with straight arms, pull the shoulders down away from the ears."},
  "breath:box":{breath:[["Breathe in",4],["Hold",4],["Breathe out",4],["Hold",4]]},
  "breath:long":{breath:[["Breathe in",4],["Breathe out",8]]},
  "breath:slow":{breath:[["Breathe in",4],["Breathe out",6]]}
};
// which demo fits a move name (works for routine moves, cool-down items and warm-up drills)
const DEMO_MATCH=[["cat-cow","cat-cow"],["cat cow","cat-cow"],["thread the needle","thread the needle"],["open book","thread the needle"],["thoracic rotation","thread the needle"],["world's greatest","world's greatest stretch"],["hip circle","hip circles"],["hip opener","hip circles"],["deep squat","deep squat"],["goblet squat hold","deep squat"],["arm circle","arm circles"],["child","child's pose"],["quad","quad stretch"],["hamstring","hamstring stretch"],["standing hip flexor","standing hip flexor"],["hip flexor","hip flexor stretch"],["pigeon","pigeon"],["calf","calf stretch"],["chest","chest stretch"],["doorway","chest stretch"],["cross-body","cross-body shoulder"],["lat stretch","lat stretch"],["neck","neck side"],["wrist","wrist"],["chin tuck","chin tucks"],["shoulder roll","shoulder rolls"],["twist","seated twist"],["forward fold","forward fold"],["legs up","legs up the wall"],["leg swing","leg swings"],["inchworm","inchworm"],["glute bridge","glute bridge"],["bodyweight squat","bodyweight squat"],["pull-apart","band pull-apart"],["scapular push","scapular push-up"],["scapular pull","scapular pull-up"],["dead hang","scapular pull-up"],["walking lunge","world's greatest stretch"],["box breath","breath:box"],["long exhale","breath:long"],["breath","breath:slow"]];
function demoKey(name){const n=String(name||"").toLowerCase();const m=DEMO_MATCH.find(([w])=>n.includes(w));return m?m[1]:null}
const DEMO_PROPS={step:`<rect x="64" y="77" width="20" height="15" rx="2" class="dp"/>`,wall:`<line x1="83" y1="8" x2="83" y2="92" class="dl"/>`,door:`<path d="M60 4V92M60 4H84V92" class="dl" fill="none"/>`,post:`<line x1="81" y1="10" x2="81" y2="92" class="dl" style="stroke-width:3"/>`,
  chair:`<path d="M36 64H64M38 64V92M62 64V92M64 64V34" class="dl" fill="none"/>`,bar:`<line x1="30" y1="10" x2="70" y2="10" class="dl" style="stroke-width:3"/>`};
const anyDemoKey=name=>{if(typeof name==="string"&&DEMOS[name])return name;if(typeof EX_NODEMO!=="undefined"&&EX_NODEMO.has(String(name||"").trim().toLowerCase()))return null;const st=/stretch|pose|cat.?cow|breath|mobility/i.test(String(name||""));return st?(demoKey(name)||(typeof exDemoKey==="function"&&exDemoKey(name))):((typeof exDemoKey==="function"&&exDemoKey(name))||demoKey(name))};
/* ---------- new-style demos (2026-11): a small 3D figure with real equipment, drawn in code (posed from free-exercise-db reference photos, public domain) ----------
   Joints are solved with two-bone IK so limbs keep their length; each exercise keeps one fixed layering so nothing flickers.
   Patterns redone so far live in ND_MAP; every other exercise keeps its stick figure until it's redrawn. */
const ND=(function(){
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),norm=a=>{const l=len(a)||1;return mul(a,1/l)};
const lerp=(a,b,t)=>a+(b-a)*t,rad=d=>d*Math.PI/180,ease=t=>.5-.5*Math.cos(Math.PI*t);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},bump=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return Math.sin(Math.PI*t)};
const L={thigh:44,shin:43,upper:31,fore:27,trunk:50,grip:6};
function ik(A,T,L1,L2,pole){const d=sub(T,A);let D=len(d);const u=norm(d);D=Math.min(D,L1+L2-.05);D=Math.max(D,Math.abs(L1-L2)+.05);
  let p=sub(pole,mul(u,dot(pole,u)));p=norm(p);const a=(L1*L1-L2*L2+D*D)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-a*a));
  return [add(add(A,mul(u,a)),mul(p,h)),add(A,mul(u,D))]}
// camera: yaw/pitch orthographic; dy = how much height counts as "nearer" when layering (1 for lying moves seen from above)
function cam(o){const th=rad(o.yaw),be=rad(o.pitch),ct=Math.cos(th),st=Math.sin(th),cb=Math.cos(be),sb=Math.sin(be),dy=o.dy||0;
  const P=p=>{const X=p[0]*ct+p[2]*st,Dp=-p[0]*st+p[2]*ct,Y=p[1]*cb-Dp*sb;return{x:o.cx+o.s*X,y:o.cy-o.s*Y,d:Dp+p[1]*sb*dy}};
  P.view=[-st*cb,sb,ct*cb];P.s=o.s;return P}
const f1=n=>Math.round(n*10)/10;
// drawing primitives → {d,svg}
function capsule(P,a,b,ra,rb,cls,extra){const A=P(a),B=P(b),s=P.s;ra*=s;rb*=s;const dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy);
  if(l<.5)return{d:(A.d+B.d)/2,svg:`<circle class="${cls}" cx="${f1(A.x)}" cy="${f1(A.y)}" r="${f1(Math.max(ra,rb))}"${extra||""}/>`};
  const ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
  const p=`M${f1(A.x+nx*ra)} ${f1(A.y+ny*ra)}L${f1(B.x+nx*rb)} ${f1(B.y+ny*rb)}A${f1(rb)} ${f1(rb)} 0 0 0 ${f1(B.x-nx*rb)} ${f1(B.y-ny*rb)}L${f1(A.x-nx*ra)} ${f1(A.y-ny*ra)}A${f1(ra)} ${f1(ra)} 0 0 0 ${f1(A.x+nx*ra)} ${f1(A.y+ny*ra)}Z`;
  return{d:(A.d+B.d)/2,svg:`<path class="${cls}" d="${p}"${extra||""}/>`}}
function ball(P,c,r,cls,extra){const C=P(c);return{d:C.d,svg:`<circle class="${cls}" cx="${f1(C.x)}" cy="${f1(C.y)}" r="${f1(r*P.s)}"${extra||""}/>`}}
function ring(c,axis,r,n){axis=norm(axis);const t=norm(Math.abs(axis[1])<.9?[axis[2],0,-axis[0]]:[1,0,0]),u=[axis[1]*t[2]-axis[2]*t[1],axis[2]*t[0]-axis[0]*t[2],axis[0]*t[1]-axis[1]*t[0]];
  const out=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;out.push(add(c,add(mul(t,Math.cos(a)*r),mul(u,Math.sin(a)*r))))}return out}
function hull(pts){pts=pts.slice().sort((a,b)=>a.x-b.x||a.y-b.y);const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);const lo=[],up=[];
  for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(const p of pts.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
const poly=(pts,cls)=>`<path class="${cls}" d="M${pts.map(p=>f1(p.x)+" "+f1(p.y)).join("L")}Z"/>`;
// a disc with thickness (weight plate, dumbbell head, pulley)
function disc(P,c,axis,r,th,cls){const a=norm(axis),i=ring(add(c,mul(a,-th/2)),a,r,28).map(P),o=ring(add(c,mul(a,th/2)),a,r,28).map(P);
  const near=dot(a,P.view)>0?o:i,far=near===o?i:o,C=P(c);const hub=ring(add(c,mul(a,(near===o?1:-1)*th/2)),a,r*.22,14).map(P);
  return{d:C.d,svg:poly(hull(i.concat(o)),cls+" side")+poly(far,cls+" side")+poly(near,cls)+poly(hub,cls+" hub")}}
function box(P,x0,x1,y0,y1,z0,z1,cls){const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  const F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0],"top"],[[0,1,5,4],[0,-1,0]]];
  const out=[];for(const [ix,n,t] of F){if(dot(n,P.view)<=0)continue;const pts=ix.map(k=>P(v[k]));out.push({d:pts.reduce((s,p)=>s+p.d,0)/4,svg:poly(pts,cls+(t?" "+t:" sd"))})}return out}
function obox(P,c,ax,ay,az,hx,hy,hz,cls){const A=[norm(ax),norm(ay),norm(az)],h=[hx,hy,hz],pt=(sx,sy,sz)=>P(add(add(add(c,mul(A[0],sx*h[0])),mul(A[1],sy*h[1])),mul(A[2],sz*h[2])));
  const F=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],out=[];
  for(const [i,sg] of F){const nrm=mul(A[i],sg);if(dot(nrm,P.view)<=0)continue;const j=(i+1)%3,k=(i+2)%3,q=[];
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const s=[0,0,0];s[i]=sg;s[j]=a;s[k]=b;q.push(pt(s[0],s[1],s[2]))}
    out.push({d:q.reduce((s,p)=>s+p.d,0)/4,svg:poly(q,cls+(i===1&&sg>0?" top":" sd"))})}return out}
// equipment
function barbell(P,c,o,r){r=r||22.5;for(let i=0;i<16;i++)o.push(capsule(P,add(c,[0,0,-64+i*8]),add(c,[0,0,-56+i*8]),1.3,1.3,"metal"));
  for(const z of [1,-1]){o.push(disc(P,add(c,[0,0,47*z]),[0,0,1],r,5.5,"plate"));o.push(disc(P,add(c,[0,0,42.6*z]),[0,0,1],3.2,2.4,"metal"))}return o}
function kettlebell(P,c,o){o.push(ball(P,add(c,[0,-12,0]),8.5,"plate"));o.push(capsule(P,add(c,[-5,-7,0]),add(c,[-4,0,0]),1.4,1.4,"metal"));o.push(capsule(P,add(c,[-4,0,0]),add(c,[4,0,0]),1.4,1.4,"metal"));o.push(capsule(P,add(c,[4,0,0]),add(c,[5,-7,0]),1.4,1.4,"metal"));return o}
function dumbbell(P,w,ax,o){ax=norm(ax);o.push(capsule(P,add(w,mul(ax,-7.5)),add(w,mul(ax,7.5)),1.6,1.6,"metal"));for(const s of [1,-1])o.push(disc(P,add(w,mul(ax,10.5*s)),ax,6.8,5.5,"plate"));return o}
// the person
function body(P,J,hl){const out=[],side=z=>z>0?"n":"f",H=hl||{};
  const op=(v,nrm)=>{let f=1;if(nrm){const d=dot(norm(nrm),P.view);f=Math.max(0,Math.min(1,(d+.25)/.5))}return ` style="opacity:${(.9*v*f).toFixed(3)}"`};
  const limb=(a,b,ra,rb,s,k)=>{out.push(capsule(P,a,b,ra,rb,"bd "+s));if(k in H){const c=capsule(P,a,b,ra*.84,rb*.84,"mu",op(H[k]));c.d+=.02;out.push(c)}};
  for(const z of [1,-1]){const s=side(z),k=z>0?"L":"R",S=J["sh"+k],E=J["el"+k],W=J["wr"+k],Hp=J["hp"+k],K=J["kn"+k],A=J["an"+k];
    limb(S,E,5.3,4.3,s,"upper"+k);limb(E,W,4.2,3.2,s,"fore"+k);out.push(ball(P,W,3.6,"bd "+s));
    limb(Hp,K,8.4,6,s,"thigh"+k);limb(K,A,5.8,4,s,"shin"+k);
    const fw=J["ft"+k],fp=J["fp"+k];if(fp)limb(fp[0],fp[1],3.6,2.6,s,"foot"+k);else limb(add(A,[-4*fw[0],-4,-4*fw[2]]),add(A,add(mul(fw,17),[0,-5.5,0])),3.6,2.6,s,"foot"+k);
    if(("delt"+k) in H){const b=ball(P,S,6.6,"mu",op(H["delt"+k]));b.d+=.03;out.push(b);}
    out.push(ball(P,S,6.2,"bd "+s)); // deltoid cap
  }
  const pc=J.pelvis,mid=J.mid,ch=J.chest,n0=out.length;
  out.push(capsule(P,J.hpL,J.hpR,11,11,"bd t"));out.push(capsule(P,pc,mid,12.2,12.8,"bd t"));out.push(capsule(P,mid,ch,13.4,14.2,"bd t"));
  const td=P(mid).d;
  // torso overlays: only shown on the side that faces the viewer
  const tov=(key,prim)=>{if(key in H){prim.d=td+.02;out.push(prim)}};
  for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];
    if(("trap"+k) in H)tov("trap"+k,capsule(P,add(ch,mul(J.up,5)),add(S,mul(J.up,3.5)),5.2,4.4,"mu",op(H["trap"+k])));
    if(("pec"+k) in H)tov("pec"+k,capsule(P,add(add(S,mul(J.fwd,8)),[0,0,-4*z]),add(add(lerp3(ch,mid,.25),mul(J.fwd,11)),[0,0,5*z]),6.5,5,"mu",op(H["pec"+k],add(J.fwd,[0,0,.35*z]))));
    if(("lat"+k) in H)tov("lat"+k,capsule(P,add(add(S,mul(J.back,6)),mul(J.up,-6)),add(add(lerp3(ch,mid,.9),mul(J.back,7)),[0,0,10*z]),7,4.5,"mu",op(H["lat"+k],add(J.back,[0,0,.8*z]))))}
  if("abs" in H)tov("abs",capsule(P,add(pc,mul(J.fwd,10)),add(mid,mul(J.fwd,12)),6.5,6.5,"mu",op(H.abs,add(J.fwd,[0,0,.6]))));
  if("upback" in H)tov("upback",ball(P,add(lerp3(ch,mid,.25),mul(J.back,10)),9,"mu",op(H.upback,J.back)));
  if("lowback" in H)tov("lowback",capsule(P,add(pc,mul(J.back,9)),add(mid,mul(J.back,10)),5.5,5.5,"mu",op(H.lowback,J.back)));
  if("glute" in H)tov("glute",ball(P,add(pc,mul(J.back,7)),9.5,"mu",op(H.glute,add(J.back,[0,0,.9]))));
  if("hipflexL" in H){const g=capsule(P,add(J.hpL,mul(J.fwd,5)),add(lerp3(J.hpL,J.knL,.38),mul(J.fwd,3)),5.6,4.6,"mu",op(H.hipflexL));g.d=P(J.hpL).d+.6;out.push(g)}
  // torso pieces share one depth so the trunk never splits around a limb
  for(let i=n0;i<n0+3;i++)out[i].d=td;
  out.push(capsule(P,ch,J.neck,5,4.6,"bd t"));const hd=ball(P,J.head,10.2,"bd t hd");hd.d=Math.max(P(J.head).d,td)+.01;out.push(hd);
  return out}
const lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// trunk from pelvis centre + lean (deg from upright, + = forward, -90 = lying on the back with head toward -x) and head pitch
function trunk(J,pc,lean,headLean){const a=rad(lean),u=[Math.sin(a),Math.cos(a),0],b=[-Math.cos(a),Math.sin(a),0];
  J.pelvis=pc;J.mid=add(pc,mul(u,25));J.chest=add(pc,mul(u,L.trunk));J.up=u;J.back=b;J.fwd=[Math.cos(a),-Math.sin(a),0];
  J.shL=add(J.chest,add(mul(u,-2),[0,0,18]));J.shR=add(J.chest,add(mul(u,-2),[0,0,-18]));J.hpL=add(pc,[0,0,9.5]);J.hpR=add(pc,[0,0,-9.5]);
  const h=rad(headLean),hu=[Math.sin(h),Math.cos(h),0];J.neck=add(J.chest,mul(u,6));J.head=add(J.neck,mul(hu,12));J.look=[Math.cos(h),-Math.sin(h),0]}
const toe=(deg,z)=>{const a=rad(deg)*Math.sign(z);return[Math.cos(a),0,Math.sin(a)]};
function legs(J,A0,deg,pole){for(const z of [1,-1]){const k=z>0?"L":"R",A=[A0[0],A0[1],A0[2]*z];J["an"+k]=A;J["ft"+k]=toe(deg,z);J["kn"+k]=ik(J["hp"+k],A,L.thigh,L.shin,[pole[0],pole[1],pole[2]*z])[0]}}
// reach for a grip point G (bar or handle in the hand): the wrist stops a hand-length short; returns where the hand really holds
function grip(J,k,G,pole){const S=J["sh"+k],Wt=sub(G,mul(norm(sub(G,S)),L.grip));const [E,W]=ik(S,Wt,L.upper,L.fore,pole);J["el"+k]=E;J["wr"+k]=W;return add(W,mul(norm(sub(W,E)),L.grip))}
function reach(J,k,d,pole){return grip(J,k,add(J["sh"+k],mul(norm(d),L.upper+L.fore+L.grip-.2)),pole||[0,1,0])}
function handsOnHips(J){for(const z of [1,-1]){const k=z>0?"L":"R";const W=add(add(J.pelvis,mul(J.up,9)),add(mul(J.fwd,3),[0,0,20.5*z]));const [E,W2]=ik(J["sh"+k],W,L.upper,L.fore,add(J.back,[0,0,.9*z]));J["el"+k]=E;J["wr"+k]=W2}}
function stand(J,lean,head,yUp){trunk(J,[-1,95+(yUp||0),0],lean||2,head==null?(lean||2):head);legs(J,[0,9+(yUp||0),14],8,[1,0,.3])}
// move a whole pose: M = function on vectors (rotation), T = offset; directions are rotated only
const DIRS=new Set(["up","back","fwd","look","ftL","ftR"]);
function xform(J,M,T){for(const k in J){const v=J[k];if(Array.isArray(v)&&v.length===3&&typeof v[0]==="number")J[k]=DIRS.has(k)?M(v):add(M(v),T);
  else if(Array.isArray(v)&&Array.isArray(v[0]))J[k]=v.map(p=>add(M(p),T))}return J}
const rotZ=a=>{const c=Math.cos(a),s=Math.sin(a);return v=>[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};
function quad(J,lean,head){trunk(J,[-22,52,0],lean==null?72:lean,head==null?64:head);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=[H[0],6,10*z];J["an"+k]=[H[0]-42,8,10*z];J["ft"+k]=[-1,0,0]}}
function twist(J,a){const c=Math.cos(a),s=Math.sin(a),ch=J.chest;for(const k of ["shL","shR"]){const d=sub(J[k],ch);J[k]=add(ch,[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c])}}
const mid2=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,0];
const flr=(P,x0=-62,x1=62)=>box(P,x0,x1,-1,0,-46,46,"flr");
// hinge (deadlift / RDL): bar height b, shoulder x sx, bar x bx, trunk angle al, grip half-width gz → hips placed so the arms hang straight
function hinge(J,b,sx,bx,al,gz,st){const dz=Math.abs(18-gz),reach=L.upper+L.fore+L.grip-.6,dx=bx-sx;
  const Sy=b+Math.sqrt(Math.max(1,reach*reach-dx*dx-dz*dz)),a=rad(al);const pc=[sx-L.trunk*Math.sin(a)+2*Math.sin(a),Sy+2*Math.cos(a)-L.trunk*Math.cos(a),0];
  trunk(J,pc,al,al*.55);legs(J,[0,9,(st&&st.w)||14],(st&&st.toe)||8,(st&&st.pole)||[1,0,.3]);const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[bx,b,gz*z],(st&&st.arm)?[st.arm[0],st.arm[1],st.arm[2]*z]:[-.3,0,z]));return g}
// ---------- exercises ----------
const EX={
squat:{cam:{yaw:-48,pitch:9,s:1.0,cx:102,cy:190},
  tl:[[.7,0,"Brace"],[1.9,1,"Sit down and back, 2 s"],[.35,1,"Bottom: knees out"],[1.15,0,"Drive up through mid-foot"]],
  hlFor:t=>({thighL:t,thighR:t,glute:t}),
  pose(t){const J={};const e=t;
    const pc=[lerp(-3,-21,e),lerp(95,43,e),0];trunk(J,pc,lerp(5,42,Math.pow(e,.9)),lerp(4,20,e));
    legs(J,[0,9,15],16,[1,0,.42]);
    const bar=add(add(J.chest,mul(J.back,7.5)),mul(J.up,1));J.bar=bar;
    for(const z of [1,-1]){const k=z>0?"L":"R";const [E,W2]=ik(J["sh"+k],add(bar,[0,0,40*z]),L.upper,L.fore,add(J.back,mul(J.up,-1.1)));J["el"+k]=E;J["wr"+k]=W2}
    return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
press:{cam:{yaw:-70,pitch:8,s:1.04,cx:104,cy:190},
  tl:[[.6,0,"Elbows under wrists"],[1.25,1,"Press up and slightly in"],[.3,1,"Soft elbows at the top"],[1.9,0,"Lower with control, 2 s"]],
  hlFor:t=>({deltL:.25+.75*t,deltR:.25+.75*t,upperL:t*.8,upperR:t*.8}),
  pose(t){const J={};const e=t;trunk(J,[-3,52,0],-5,-2);legs(J,[42,9,19],10,[1,1.2,.15]);
    for(const z of [1,-1]){const k=z>0?"L":"R";
      const W=[lerp(3,2,e),lerp(102,155,e)+Math.sin(e*Math.PI)*2,lerp(35,14,Math.pow(e,1.1))*z];
      const [E,W2]=ik(J["sh"+k],W,L.upper,L.fore,[.25,-.55,1.1*z]);J["el"+k]=E;J["wr"+k]=W2}
    return J},
  gear(P,J){const o=[];for(const k of ["L","R"])dumbbell(P,J["wr"+k],[0,0,1],o);return o},
  floor(P){return [...flr(P,-60,60),...box(P,-26,26,0,3,-15,15,"bench"),...box(P,-3,3,3,40,-4,4,"bench"),...box(P,-20,24,40,46,-13,13,"pad"),
    ...box(P,-30,-24,30,46,-3,3,"bench"),...box(P,-34,-26,46,120,-12.5,12.5,"pad")]}},
hip:{cam:{yaw:-24,pitch:11,s:1.18,cx:108,cy:182},
  tl:[[.8,0,"Tall kneel, squeeze the back glute"],[2.1,1,"Shift hips forward, 2 s"],[2.6,1,"Hold: feel the front of the back hip"],[1.7,0,"Ease back"]],
  hlFor:t=>({hipflexL:t}),
  pose(t){const J={};const e=t;const ph=rad(lerp(5,27,e)),K=[-12,6.5,11];
    const hipL=add(K,[L.thigh*Math.sin(ph),L.thigh*Math.cos(ph),-1.5]);const pc=add(hipL,[0,0,-9.5]);trunk(J,pc,lerp(1,-4,e),lerp(2,-2,e));
    J.knL=K;J.anL=[-54,8.5,11];J.ftL=[-1,0,0];
    const A=[40,9,-13];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,.9,0])[0];
    handsOnHips(J);return J},
  gear(){return[]},
  floor(P){return [...flr(P,-80,70),...box(P,-74,60,0,1.6,-24,24,"mat")]}},
bench:{cam:{yaw:-62,pitch:22,s:.9,cx:100,cy:166,dy:1},
  tl:[[.6,0,"Shoulder blades back, feet down"],[1.8,1,"Lower to the lower chest, 2 s"],[.3,1,"Touch, stay tight"],[1.1,0,"Press back over the shoulders"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,deltL:.5*t,deltR:.5*t,upperL:.6*t,upperR:.6*t}),
  pose(t){const J={};trunk(J,[22,55,0],-84,-100);legs(J,[60,9,26],12,[.3,1,.4]);
    const c=J.chest,top=[c[0]+1,c[1]+60],bot=[c[0]+16,c[1]+15.5],e=Math.pow(t,.85);
    const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(top[0],bot[0],e),lerp(top[1],bot[1],t),40*z],[.7,-1,1.3*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return [...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")]}},
deadlift:{cam:{yaw:-50,pitch:9,s:.98,cx:100,cy:190},
  tl:[[.7,0,"Bar over mid-foot, chest up"],[1.4,1,"Push the floor away"],[.5,1,"Stand tall, squeeze the glutes"],[1.6,0,"Hips back, lower with control"]],
  hlFor:t=>({glute:.5+.5*t,thighL:.25+.6*(1-t),thighR:.25+.6*(1-t),lowback:.5}),
  pose(t){const J={};const al=60*(1-ss(.3,1,t)),g=hinge(J,lerp(22.5,80.6,t),lerp(10,2,ss(.45,1,t)),lerp(8,12,ss(.4,1,t)),al,24);J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
rdl:{cam:{yaw:-42,pitch:9,s:.98,cx:100,cy:190},
  tl:[[.6,0,"Soft knees, bar against the thighs"],[1.9,1,"Push the hips back, 2 s"],[.35,1,"Feel the hamstrings stretch"],[1.2,0,"Hips forward to stand"]],
  hlFor:t=>({thighL:.2+.7*t,thighR:.2+.7*t,glute:.4+.5*t,lowback:.35}),
  pose(t,v){const J={};const db=v==="db",g=hinge(J,lerp(db?82:80.6,36,t),lerp(2,13,t),lerp(12,11,t),lerp(2,68,t),db?13:24);J.g=g;J.bar=mid2(g[0],g[1]);return J},
  gear(P,J,v){const o=[];if(v==="db"){for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o}return barbell(P,J.bar,o)},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
ohp:{cam:{yaw:-55,pitch:8,s:.88,cx:100,cy:190},
  tl:[[.7,0,"Bar on the front of the shoulders"],[1.2,1,"Press up, head back out of the way"],[.4,1,"Lock out over mid-foot"],[1.6,0,"Lower to the collarbones"]],
  hlFor:t=>({deltL:.4+.6*t,deltR:.4+.6*t,upperL:.8*t,upperR:.8*t}),
  pose(t){const J={};trunk(J,[-1,95,0],lerp(0,-4,ss(0,.6,t)),-14*bump(.12,.62,t));legs(J,[0,9,14],8,[1,0,.3]);
    const c=J.chest,G=[c[0]+lerp(22,2,ss(.4,1,t)),c[1]+lerp(3,60,t),0];const p=lerp3([1,-1,.6],[.4,-.6,1],t);
    const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[G[0],G[1],25*z],[p[0],p[1],p[2]*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
row:{cam:{yaw:-36,pitch:10,s:.96,cx:100,cy:188},
  tl:[[.6,0,"Hinge to about 45°, back flat"],[1.0,1,"Pull to the belly button"],[.4,1,"Squeeze the shoulder blades"],[1.6,0,"Lower with control"]],
  hlFor:t=>({latL:.2+.8*t,latR:.2+.8*t,upback:.2+.8*t,upperL:.5*t,upperR:.5*t}),
  pose(t){const J={};trunk(J,[-24,84,0],58,38);legs(J,[0,9,15],8,[1,0,.3]);
    const S=J.shL,top=add(add(J.pelvis,mul(J.up,28)),mul(J.fwd,16.5)),bot=[S[0]+2,S[1]-62];
    const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(bot[0],top[0],t),lerp(bot[1],top[1],t),26*z],[-1,.6,.4*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
pulldown:{cam:{yaw:-40,pitch:6,s:.92,cx:96,cy:192},
  tl:[[.6,0,"Thighs under the pad, chest up"],[1.1,1,"Pull the bar to the upper chest"],[.4,1,"Elbows down and back"],[1.8,0,"Let the arms rise slowly"]],
  hlFor:t=>({latL:.25+.75*t,latR:.25+.75*t,upback:.6*t,upperL:.4*t,upperR:.4*t}),
  pose(t){const J={};const lean=lerp(-10,-18,t);trunk(J,[-3,51,0],lean,lean*.6);legs(J,[34,9,16],8,[1,1,.15]);
    const S=J.shL,top=[J.chest[0]+6,S[1]+57],bot=[J.chest[0]+19,S[1]+5];
    const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(top[0],bot[0],t),lerp(top[1],bot[1],t),40*z],[-.3,-1,1*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){const o=[],b=J.bar;for(let i=0;i<10;i++)o.push(capsule(P,add(b,[0,0,-40+i*8]),add(b,[0,0,-32+i*8]),1.4,1.4,"metal"));
    for(const z of [1,-1])o.push(capsule(P,add(b,[0,0,40*z]),add(b,[0,-6,50*z]),1.4,1.4,"metal"));
    const cb=capsule(P,b,[4,164,0],.6,.6,"metal");cb.d=P(b).d-.5;o.push(cb);
    const k=J.knL,pad=box(P,k[0]-7,k[0]+5,k[1]+6.5,k[1]+13,-19,19,"pad");for(const f of pad)f.d=P(k).d+30;o.push(...pad);return o},
  floor(P){return [...flr(P,-60,70),...box(P,-18,18,0,3,-14,14,"bench"),...box(P,-3,3,3,40,-4,4,"bench"),...box(P,-18,20,40,46,-14,14,"pad"),
    ...box(P,46,54,0,172,-6,6,"bench"),...box(P,0,54,166,172,-4,4,"bench")]}},
lunge:{cam:{yaw:-30,pitch:10,s:.98,cx:104,cy:188},
  tl:[[.6,0,"Long stance, tall chest"],[1.6,1,"Drop the back knee, 2 s"],[.3,1,"Front knee over the foot"],[1.2,0,"Drive up through the front heel"]],
  hlFor:t=>({thighR:.25+.75*t,glute:.3+.6*t,thighL:.3*t}),
  pose(t,v){const J={};trunk(J,[lerp(-2,-4,t),lerp(88,52,t),0],lerp(3,8,t),0);
    const A=[36,9,-12];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,.4,0])[0];
    const B=[-40,17,12];J.anL=B;J.ftL=norm([1,-.5,0]);J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,-1.5,0])[0];
    if(v==="db"){J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+2,S[1]-63,(18+4)*z],[-1,0,.3*z]))}}
    else if(v==="bb"){const bar=add(add(J.chest,mul(J.back,7.5)),mul(J.up,1));J.bar=bar;for(const z of [1,-1]){const k=z>0?"L":"R";const [E,W]=ik(J["sh"+k],add(bar,[0,0,40*z]),L.upper,L.fore,add(J.back,mul(J.up,-1.1)));J["el"+k]=E;J["wr"+k]=W}}
    else handsOnHips(J);return J},
  gear(P,J,v){const o=[];if(v==="db"){for(const g of J.g)dumbbell(P,g,[1,0,0],o)}else if(v==="bb")barbell(P,J.bar,o);return o},
  floor(P){return flr(P,-70,70)}},
thrust:{cam:{yaw:-60,pitch:16,s:.96,cx:104,cy:184,dy:1},
  tl:[[.6,0,"Upper back on the bench, chin tucked"],[1.0,1,"Drive the hips up"],[.8,1,"Squeeze the glutes at the top"],[1.5,0,"Lower with control"]],
  hlFor:t=>({glute:.3+.7*t,thighL:.35*t,thighR:.35*t}),
  pose(t){const J={};const C=[-40,49,0],ph=rad(lerp(36,-2,t)),pc=add(C,[L.trunk*Math.cos(ph),-L.trunk*Math.sin(ph),0]),a=lerp(36,-2,t)-90;
    trunk(J,pc,a,a*.55);legs(J,[36,9,16],8,[.4,1,.25]);
    J.bar=add(pc,mul(J.fwd,15));for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.bar,[0,0,30*z]),[-1,.5,.5*z]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return [...flr(P,-90,70),...box(P,-84,-38,0,42,-26,26,"pad")]}},
benchDb:{cam:{yaw:-62,pitch:22,s:.9,cx:100,cy:166,dy:1},
  tl:[[.6,0,"Dumbbells over the shoulders"],[1.8,1,"Lower to chest level, 2 s"],[.3,1,"Elbows about 45° from the body"],[1.1,0,"Press up and slightly in"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,deltL:.5*t,deltR:.5*t,upperL:.6*t,upperR:.6*t}),
  pose(t){const J={};trunk(J,[22,55,0],-84,-100);legs(J,[60,9,26],12,[.3,1,.4]);const c=J.chest;J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,lerp3([S[0]+1,S[1]+58,17*z],[c[0]+9,c[1]+12,42*z],t),[.4,-1,1.2*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o},
  floor(P){return [...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")]}},
incline:{cam:{yaw:-58,pitch:14,s:.92,cx:104,cy:184},
  tl:[[.6,0,"Back on the pad, feet down"],[1.8,1,"Lower to the upper chest, 2 s"],[.3,1,"Stay tight"],[1.1,0,"Press straight up"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,deltL:.2+.5*t,deltR:.2+.5*t,upperL:.6*t,upperR:.6*t}),
  pose(t,v){const J={},bb=v==="bb";trunk(J,[0,50,0],-52,-35);legs(J,[42,9,24],10,[.3,1,.3]);const cp=add(lerp3(J.chest,J.mid,.15),mul(J.fwd,bb?17:7));J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,lerp3([S[0]+2,S[1]+58,(bb?40:17)*z],[cp[0],cp[1],(bb?40:42)*z],t),[.4,-1,1.2*z]))}J.bar=mid2(J.g[0],J.g[1]);return J},
  gear(P,J,v){const o=[];if(v==="bb")return barbell(P,J.bar,o);for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o},
  floor(P,J){return [...flr(P,-70,70),...box(P,-14,18,38,44,-14,14,"pad"),...box(P,-3,3,0,38,-4,4,"bench"),...box(P,-36,24,0,3,-14,14,"bench"),
    ...obox(P,add(add(J.pelvis,mul(J.up,30)),mul(J.back,17)),J.up,J.fwd,[0,0,1],31,3,13,"pad"),...box(P,-34,-28,0,40,-3,3,"bench")]}},
pullup:{cam:{yaw:-35,pitch:6,s:.82,cx:100,cy:202},noShadow:1,
  tl:[[.6,0,"Hang, shoulders set down"],[1.1,1,"Pull the elbows down to the ribs"],[.4,1,"Chin over the bar"],[1.6,0,"Lower all the way, 2 s"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.6*t,upperL:.5*t,upperR:.5*t}),
  pose(t,v){if(v==="scap")t*=.12;const J={};const lean=lerp(-4,-12,t),a=rad(lean),u=[Math.sin(a),Math.cos(a),0],S=[lerp(-3,-9,t),lerp(154,199,t),0];
    trunk(J,sub(S,mul(u,48)),lean,lean*.5);const pc=J.pelvis;
    J.anL=add(pc,[-22,-68,-2]);J.anR=add(pc,[-24,-66,3]);J.ftL=J.ftR=norm([.4,-1,0]);for(const k of ["L","R"])J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,[1,0,0])[0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",[0,215,32*z],[.3,-1,1*z]);return J},
  gear(P){const o=[];for(let i=0;i<19;i++)o.push(capsule(P,[0,215,-76+i*8],[0,215,-68+i*8],1.6,1.6,"metal"));return o},
  floor(P){return [...box(P,-3,3,0,219,72,78,"bench"),...box(P,-3,3,0,219,-78,-72,"bench")]}},
cableRow:{cam:{yaw:-35,pitch:10,s:1.02,cx:92,cy:180},
  tl:[[.6,0,"Sit tall, arms long"],[1.0,1,"Pull to the belly, chest up"],[.4,1,"Squeeze the shoulder blades"],[1.6,0,"Reach forward slowly"]],
  hlFor:t=>({latL:.25+.75*t,latR:.25+.75*t,upback:.2+.8*t,upperL:.4*t,upperR:.4*t}),
  pose(t){const J={};const lean=lerp(14,-6,t);trunk(J,[-12,48,0],lean,lean*.5);
    for(const z of [1,-1]){const k=z>0?"L":"R",A=[44,24,14*z];J["an"+k]=A;J["ft"+k]=norm([.45,.9,0]);J["kn"+k]=ik(J["hp"+k],A,L.thigh,L.shin,[0,1,.2*z])[0]}
    const S=J.shL,top=add(add(J.pelvis,mul(J.up,22)),mul(J.fwd,18));J.g=[];
    for(const z of [1,-1])J.g.push(grip(J,z>0?"L":"R",[lerp(S[0]+60,top[0],t),lerp(S[1]-10,top[1],t),6*z],[-1,-.3,.5*z]));J.h=mid2(J.g[0],J.g[1]);return J},
  gear(P,J){const o=[],h=J.h;o.push(capsule(P,add(h,[0,0,-7]),add(h,[0,0,7]),1.8,1.8,"metal"));const c=capsule(P,add(h,[2,0,0]),[66,18,0],.6,.6,"metal");c.d=P(h).d-.5;o.push(c);return o},
  floor(P){return [...flr(P,-70,90),...box(P,-46,64,0,4,-6,6,"bench"),...box(P,-46,14,34,40,-13,13,"pad"),...box(P,-30,-24,4,34,-4,4,"bench"),...box(P,4,10,4,34,-4,4,"bench"),
    ...box(P,50,53,4,42,-20,20,"bench"),...box(P,64,80,0,30,-10,10,"bench")]}},
lateral:{cam:{yaw:-68,pitch:8,s:.9,cx:100,cy:190},
  tl:[[.5,0,"Soft elbows, slight lean"],[1.1,1,"Raise out to the sides"],[.4,1,"Stop at shoulder height"],[1.7,0,"Lower slowly, 2 s"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-1,95,0],5,5);legs(J,[0,9,14],8,[1,0,.3]);const th=rad(lerp(4,82,t));J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+5,S[1]-60*Math.cos(th),z*(24+60*Math.sin(th))],[-.3,1,0]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return flr(P)}},
curl:{cam:{yaw:-40,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.5,0,"Elbows by your sides"],[1.1,1,"Curl up"],[.4,1,"Squeeze"],[1.8,0,"Lower slowly, 2 s"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t,foreL:.25*t,foreR:.25*t}),
  pose(t,v){const J={};trunk(J,[-1,95,0],2,2);legs(J,[0,9,14],8,[1,0,.3]);const ph=rad(lerp(12,135,t)),d=[Math.sin(ph),-Math.cos(ph),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",E=add(J["sh"+k],[3,-31,(v==="bb"?1:3)*z]),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}
    J.bar=mid2(J.g[0],J.g[1]);J.d=d;return J},
  gear(P,J,v){const o=[];if(v==="bb")return barbell(P,J.bar,o,17);for(const g of J.g)dumbbell(P,g,v==="hammer"?[J.d[1]*-1,J.d[0],0]:[0,0,1],o);return o},
  floor(P){return flr(P)}},
pushdown:{cam:{yaw:-128,pitch:6,s:.86,cx:100,cy:192},
  tl:[[.5,0,"Elbows pinned to your sides"],[1.0,1,"Push down to straight arms"],[.4,1,"Squeeze the triceps"],[1.6,0,"Let the forearms rise, 2 s"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t,v){const J={};trunk(J,[-4,94,0],12,8);legs(J,[2,9,15],8,[1,0,.3]);const ph=rad(lerp(118,6,t)),d=[Math.sin(ph),-Math.cos(ph),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",E=add(J["sh"+k],[4,-30,-2*z]),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(add(W,mul(d,5)),[0,0,v==="rope"?4*t*z:0]))}
    J.h=mid2(J.g[0],J.g[1]);return J},
  gear(P,J,v){const o=[],h=J.h,top=add(h,[0,v==="rope"?9:0,0]);
    if(v==="rope"){for(const g of J.g){o.push(capsule(P,top,g,1.6,1.6,"metal"));o.push(ball(P,g,2.6,"metal"))}}else o.push(capsule(P,add(h,[0,0,-22]),add(h,[0,0,22]),1.5,1.5,"metal"));
    const c=capsule(P,top,[16,186,0],.6,.6,"metal");c.d=P(h).d-.5;o.push(c);return o},
  floor(P){return [...flr(P,-60,70),...box(P,26,36,0,192,-7,7,"bench"),...box(P,10,36,186,192,-3,3,"bench")]}},
legPress:{cam:{yaw:-34,pitch:12,s:1.0,cx:62,cy:178},
  tl:[[.5,0,"Back flat on the pad"],[1.8,1,"Lower until the knees are near the chest, 2 s"],[.3,1,"Hips stay down"],[1.1,0,"Push through the whole foot"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t,glute:.2+.6*t}),
  pose(t){const J={};trunk(J,[0,44,0],-52,-40);const d=norm([1,.9,0]),n=[-d[1],d[0],0],A=add(add(J.pelvis,mul(d,lerp(84,50,t))),mul(n,-2));J.A=A;J.d=d;J.n=n;
    for(const z of [1,-1]){const k=z>0?"L":"R",An=add(A,[0,0,16*z]);J["an"+k]=An;J["ft"+k]=n;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[-.1,1,.3*z])[0]}
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.pelvis,[6,4,25*z]),[-1,0,.5*z]);return J},
  gear(P,J){return obox(P,add(add(J.A,mul(J.d,4)),mul(J.n,6)),J.d,J.n,[0,0,1],2,22,24,"bench")},
  floor(P,J){const pc=J.pelvis,d=norm([1,.9,0]),n=[-d[1],d[0],0];return [...flr(P,-50,120),...box(P,-40,100,0,8,-20,20,"bench"),...box(P,-12,12,8,30,-10,10,"bench"),...box(P,88,96,8,110,-6,6,"bench"),...box(P,-16,16,30,37,-15,15,"pad"),
    ...obox(P,add(add(pc,mul(J.up,28)),mul(J.back,17)),J.up,J.fwd,[0,0,1],27,3,14,"pad"),...obox(P,add(add(pc,mul(d,82)),mul(n,-12)),d,n,[0,0,1],34,3,26,"bench")]}},
legExt:{cam:{yaw:-35,pitch:10,s:1.0,cx:92,cy:182},
  tl:[[.5,0,"Back against the pad, hold the handles"],[1.1,1,"Straighten the knees"],[.5,1,"Squeeze the quads"],[1.7,0,"Lower slowly, 2 s"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-2,54,0],-8,-4);const ph=rad(lerp(8,82,t)),sd=[Math.sin(ph),-Math.cos(ph),0],fr=[Math.cos(ph),Math.sin(ph),0];
    for(const z of [1,-1]){const k=z>0?"L":"R",K=add(J["hp"+k],[43,-1,3*z]);J["kn"+k]=K;J["an"+k]=add(K,mul(sd,43));J["ft"+k]=fr}J.K=add(J.pelvis,[43,-1,0]);J.sd=sd;J.fr=fr;
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.pelvis,[4,0,26*z]),[-1,0,.6*z]);return J},
  gear(P,J){const o=[],r=add(add(J.K,mul(J.sd,35)),mul(J.fr,7));o.push(capsule(P,add(r,[0,0,-15]),add(r,[0,0,15]),4.5,4.5,"pad"));
    for(const z of [1,-1])o.push(capsule(P,add(J.K,[0,0,22*z]),add(r,[0,0,17*z]),1.8,1.8,"metal"));return o},
  floor(P,J){const pc=J.pelvis;return [...flr(P,-60,80),...box(P,-24,40,42,48,-15,15,"pad"),...box(P,-20,30,0,42,-8,8,"bench"),...obox(P,add(add(pc,mul(J.up,28)),mul(J.back,16)),J.up,J.fwd,[0,0,1],25,3,14,"pad")]}},
legCurl:{cam:{yaw:-35,pitch:10,s:.95,cx:88,cy:182},
  tl:[[.5,0,"Pad on top of the thighs"],[1.1,1,"Curl the heels under"],[.4,1,"Squeeze the hamstrings"],[1.7,0,"Straighten slowly, 2 s"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-2,54,0],-14,-8);const ph=rad(lerp(80,-8,t)),sd=[Math.sin(ph),-Math.cos(ph),0],fr=[Math.cos(ph),Math.sin(ph),0];
    for(const z of [1,-1]){const k=z>0?"L":"R",K=add(J["hp"+k],[43,-1,3*z]);J["kn"+k]=K;J["an"+k]=add(K,mul(sd,43));J["ft"+k]=fr}J.K=add(J.pelvis,[43,-1,0]);J.sd=sd;J.fr=fr;
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.pelvis,[4,0,26*z]),[-1,0,.6*z]);return J},
  gear(P,J){const o=[],r=sub(add(J.K,mul(J.sd,37)),mul(J.fr,7));o.push(capsule(P,add(r,[0,0,-15]),add(r,[0,0,15]),4.5,4.5,"pad"));
    for(const z of [1,-1])o.push(capsule(P,add(J.K,[0,0,22*z]),add(r,[0,0,17*z]),1.8,1.8,"metal"));
    const K=J.K,pad=box(P,K[0]-16,K[0]-2,K[1]+8,K[1]+14,-18,18,"pad");for(const f of pad)f.d=P(K).d+30;o.push(...pad);return o},
  floor(P,J){const pc=J.pelvis;return [...flr(P,-60,90),...box(P,-24,40,42,48,-15,15,"pad"),...box(P,-20,30,0,42,-8,8,"bench"),...obox(P,add(add(pc,mul(J.up,28)),mul(J.back,16)),J.up,J.fwd,[0,0,1],25,3,14,"pad")]}}
,
goblet:{cam:{yaw:-50,pitch:9,s:1.0,cx:102,cy:190},
  tl:[[.6,0,"Hold the bell at your chest"],[1.9,1,"Sit between the heels, 2 s"],[.35,1,"Elbows inside the knees"],[1.15,0,"Stand tall"]],
  hlFor:t=>({thighL:t,thighR:t,glute:t}),
  pose(t){const J={};trunk(J,[lerp(-3,-13,t),lerp(95,40,t),0],lerp(4,24,t),lerp(3,12,t));legs(J,[0,9,18],20,[1,0,.5]);
    J.G=add(add(J.chest,mul(J.fwd,18)),mul(J.up,-8));for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,5*z]),[.2,-1,.6*z]);return J},
  gear(P,J){return dumbbell(P,J.G,J.up,[])},
  floor(P){return flr(P)}},
frontSquat:{cam:{yaw:-48,pitch:9,s:1.0,cx:102,cy:190},
  tl:[[.7,0,"Bar on the front of the shoulders, elbows high"],[1.9,1,"Sit straight down, 2 s"],[.35,1,"Chest up"],[1.15,0,"Drive up, elbows stay high"]],
  hlFor:t=>({thighL:t,thighR:t,glute:.7*t}),
  pose(t){const J={};trunk(J,[lerp(-3,-15,t),lerp(95,42,t),0],lerp(3,22,t),lerp(2,10,t));legs(J,[0,9,15],16,[1,0,.42]);
    J.bar=add(add(J.chest,mul(J.fwd,15)),mul(J.up,1));for(const z of [1,-1]){const k=z>0?"L":"R";const [E,W]=ik(J["sh"+k],add(J.bar,[0,0,25*z]),L.upper,L.fore,[1,.7,.3*z]);J["el"+k]=E;J["wr"+k]=W}return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
bulgarian:{cam:{yaw:-30,pitch:10,s:.98,cx:110,cy:188},
  tl:[[.6,0,"Back foot on the bench"],[1.7,1,"Lower straight down, 2 s"],[.3,1,"Front knee over the foot"],[1.2,0,"Drive up through the front heel"]],
  hlFor:t=>({thighR:.25+.75*t,glute:.3+.6*t}),
  pose(t){const J={};trunk(J,[lerp(-6,-10,t),lerp(90,57,t),0],lerp(4,14,t),2);
    const A=[30,9,-12];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,.4,0])[0];
    const B=[-48,52,12];J.anL=B;J.ftL=[-1,0,0];J.knL=ik(J.hpL,B,L.thigh,L.shin,[.4,-1,0])[0];
    J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+2,S[1]-63,22*z],[-1,0,.3*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return [...flr(P,-90,70),...box(P,-84,-40,0,44,-16,16,"pad")]}},
rowDb:{cam:{yaw:-28,pitch:12,s:.95,cx:100,cy:186},
  tl:[[.5,0,"Flat back, arm long"],[1.0,1,"Row the dumbbell to the hip"],[.4,1,"Elbow up and back"],[1.6,0,"Lower slowly"]],
  hlFor:t=>({latL:.3+.7*t,upback:.2+.7*t,upperL:.4*t}),
  pose(t){const J={};trunk(J,[-24,93,0],78,58);const pc=J.pelvis;
    J.knR=[-24,49,-14];J.anR=[-64,50,-14];J.ftR=[-1,0,0];
    J.anL=[-14,9,26];J.ftL=toe(10,1);J.knL=ik(J.hpL,J.anL,L.thigh,L.shin,[1,0,.3])[0];
    grip(J,"R",[J.shR[0]-1,47,-16],[-1,0,-.3]);
    const S=J.shL,top=add(add(pc,mul(J.up,22)),add(mul(J.fwd,14),[0,0,22]));J.G=grip(J,"L",lerp3([S[0]+2,S[1]-62,20],top,t),[-.4,1,.3]);return J},
  gear(P,J){return dumbbell(P,J.G,[1,0,0],[])},
  floor(P){return [...flr(P,-90,70),...box(P,-74,32,0,44,-30,-4,"pad")]}},
cableFly:{cam:{yaw:-62,pitch:8,s:.8,cx:100,cy:192},
  tl:[[.6,0,"Arms wide, soft elbows"],[1.1,1,"Hug the arms together"],[.4,1,"Squeeze the chest"],[1.7,0,"Open slowly, 2 s"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,deltL:.2,deltR:.2}),
  pose(t){const J={};stand(J,15,8);J.g=[];const e=t;
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([-.1,.12,1],[.85,-.45,-.25],e));J.g.push(grip(J,k,add(S,[55*d[0],55*d[1],55*d[2]*z]),[-.3,.5,.8*z]))}return J},
  gear(P,J){const o=[];for(const [i,g] of J.g.entries()){const z=i?-1:1;o.push(ball(P,g,2.6,"metal"));const c=capsule(P,g,[-10,175,70*z],.6,.6,"metal");c.d=P(g).d-.2;o.push(c)}return o},
  floor(P){return [...flr(P,-60,60),...box(P,-16,-4,0,180,64,76,"bench"),...box(P,-16,-4,0,180,-76,-64,"bench")]}},
fly:{cam:{yaw:-62,pitch:22,s:.9,cx:100,cy:166,dy:1},
  tl:[[.6,0,"Dumbbells over the chest, palms in"],[1.8,1,"Open wide with soft elbows, 2 s"],[.3,1,"Feel the chest stretch"],[1.1,0,"Hug back up"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,deltL:.25*t,deltR:.25*t}),
  pose(t,v){const J={};if(v==="inc"){trunk(J,[0,50,0],-52,-35);legs(J,[42,9,24],10,[.3,1,.3])}else{trunk(J,[22,55,0],-84,-100);legs(J,[60,9,26],12,[.3,1,.4])}
    J.g=[];const feet=mul(J.up,-1);for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],top=norm(add(add(J.fwd,mul(feet,.14)),[0,0,-.1*z])),bot=norm(add(add(mul(J.fwd,-.14),mul(feet,.12)),[0,0,z])),d=norm(lerp3(top,bot,ease(t)));
      J.g.push(grip(J,k,add(S,mul(d,61)),add(add(mul(J.fwd,-.35),mul(feet,.35)),[0,0,1*z])))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P,J,v){if(v==="inc")return [...flr(P,-70,70),...box(P,-14,18,38,44,-14,14,"pad"),...box(P,-3,3,0,38,-4,4,"bench"),...box(P,-36,24,0,3,-14,14,"bench"),...obox(P,add(add(J.pelvis,mul(J.up,30)),mul(J.back,17)),J.up,J.fwd,[0,0,1],31,3,13,"pad")];
    return [...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")]}},
facePull:{cam:{yaw:-40,pitch:6,s:.86,cx:92,cy:192},
  tl:[[.5,0,"Arms long, rope at face height"],[1.0,1,"Pull to the face, elbows high"],[.5,1,"Hands beside the ears"],[1.5,0,"Return slowly"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t,upback:.2+.7*t}),
  pose(t,v){const J={};stand(J,v==="band"?2:-4,0);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];
      const bd=norm(lerp3([1,-.03,-.18],[.08,-.03,1],t)),G=v==="band"?add(S,[57*bd[0],57*bd[1],57*bd[2]*z]):lerp3([S[0]+58,S[1]+4,6*z],[S[0]+4,S[1]+26,30*z],t);
      J.g.push(grip(J,k,G,v==="band"?[0,-1,0]:[-.3,.6,1*z]))}
    J.att=add(mid2(J.g[0],J.g[1]),[10,0,0]);return J},
  gear(P,J,v){const o=[];if(v==="band"){o.push(capsule(P,J.g[0],J.g[1],1.4,1.4,"band"));return o}
    for(const g of J.g)o.push(capsule(P,J.att,g,1.5,1.5,"metal"));const c=capsule(P,J.att,[64,150,0],.6,.6,"metal");c.d=P(J.att).d-.3;o.push(c);return o},
  floor(P,J,v){return v==="band"?flr(P):[...flr(P,-60,80),...box(P,64,74,0,190,-7,7,"bench")]}},
revFly:{cam:{yaw:-62,pitch:12,s:.95,cx:100,cy:186},
  tl:[[.5,0,"Hinge forward, flat back"],[1.0,1,"Raise the arms out wide"],[.4,1,"Squeeze the shoulder blades"],[1.6,0,"Lower slowly"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t,upback:.3+.7*t}),
  pose(t){const J={};trunk(J,[-24,84,0],65,45);legs(J,[0,9,15],8,[1,0,.3]);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.05,-1,.08],[0,-.12,1],t));J.g.push(grip(J,k,add(S,[55*d[0],55*d[1],55*d[2]*z]),[0,1,0]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return flr(P)}},
frontRaise:{cam:{yaw:-40,pitch:8,s:.92,cx:100,cy:190},
  tl:[[.5,0,"Dumbbells in front of the thighs"],[1.1,1,"Raise to shoulder height"],[.4,1,"Pause"],[1.7,0,"Lower slowly, 2 s"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t}),
  pose(t){const J={};stand(J,3);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.12,-1,.05],[1,.05,.05],t));J.g.push(grip(J,k,add(S,[60*d[0],60*d[1],60*d[2]*z]),[0,-.3,1*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o},
  floor(P){return flr(P)}},
shrug:{cam:{yaw:-42,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.5,0,"Arms long, stand tall"],[.8,1,"Shrug straight up"],[.6,1,"Hold"],[1.2,0,"Lower slowly"]],
  hlFor:t=>({trapL:.3+.7*t,trapR:.3+.7*t}),
  pose(t,v){const J={};stand(J,3);for(const k of ["L","R"])J["sh"+k]=add(J["sh"+k],[0,6*t,0]);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,v==="bb"?[S[0]+11,S[1]-63,24*z]:[S[0]+3,S[1]-63,24*z],[-1,0,.3*z]))}J.bar=mid2(J.g[0],J.g[1]);return J},
  gear(P,J,v){const o=[];if(v==="bb")return barbell(P,J.bar,o);for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return flr(P)}},
skull:{cam:{yaw:-62,pitch:22,s:.9,cx:100,cy:166,dy:1},
  tl:[[.5,0,"Arms straight over the shoulders"],[1.8,1,"Bend the elbows, bar to the forehead, 2 s"],[.3,1,"Upper arms stay still"],[1.1,0,"Straighten the arms"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t,v){const J={};trunk(J,[22,55,0],-84,-100);legs(J,[60,9,26],12,[.3,1,.4]);const ps=rad(lerp(0,112,t));J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],ua=norm([-.18,1,-.12*z]),E=add(S,mul(ua,31)),d=[ua[0]*Math.cos(ps)-ua[1]*Math.sin(ps),ua[0]*Math.sin(ps)+ua[1]*Math.cos(ps),ua[2]],W=add(E,mul(d,27));
      J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}J.bar=mid2(J.g[0],J.g[1]);return J},
  gear(P,J,v){const o=[];if(v==="db"){for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o}
    const b=J.bar;for(let i=0;i<10;i++)o.push(capsule(P,add(b,[0,0,-40+i*8]),add(b,[0,0,-32+i*8]),1.3,1.3,"metal"));for(const z of [1,-1])o.push(disc(P,add(b,[0,0,34*z]),[0,0,1],12,4,"plate"));return o},
  floor(P){return [...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")]}},
ohExt:{cam:{yaw:-28,pitch:8,s:.88,cx:100,cy:192},
  tl:[[.5,0,"Arms up, elbows close to the head"],[1.8,1,"Lower behind the head, 2 s"],[.3,1,"Feel the triceps stretch"],[1.1,0,"Straighten the arms"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t,v){const J={};stand(J,2);const bb=v==="bb",ps=rad(lerp(0,148,t));J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],ua=norm([.08,1,(bb?-.2:-.36)*z]),E=add(S,mul(ua,31)),d=norm([-Math.sin(ps),Math.cos(ps),bb?0:-.27*z]),W=add(E,mul(d,27));
      J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}J.G=mid2(J.g[0],J.g[1]);J.d=norm([-Math.sin(ps),Math.cos(ps),0]);return J},
  gear(P,J,v){const o=[];if(v==="bb"){const b=J.G;for(let i=0;i<8;i++)o.push(capsule(P,add(b,[0,0,-32+i*8]),add(b,[0,0,-24+i*8]),1.3,1.3,"metal"));for(const z of [1,-1])o.push(disc(P,add(b,[0,0,27*z]),[0,0,1],11,4,"plate"));return o}
    return dumbbell(P,add(J.G,mul(J.d,4)),J.d,o)},
  floor(P){return flr(P)}},
preacher:{cam:{yaw:-38,pitch:10,s:.98,cx:96,cy:186},
  tl:[[.5,0,"Upper arms flat on the pad"],[1.1,1,"Curl up"],[.4,1,"Squeeze"],[1.8,0,"Lower slowly, almost straight"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t,foreL:.2*t,foreR:.2*t}),
  pose(t){const J={};trunk(J,[-16,52,0],15,15);legs(J,[22,9,16],8,[1,.6,.2]);const ua=norm([.72,-.69,0]),al=rad(lerp(-52,96,t)),d=[Math.cos(al),Math.sin(al),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],E=add(S,add(mul(ua,31),[0,0,-3*z])),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}
    J.bar=mid2(J.g[0],J.g[1]);J.ua=ua;return J},
  gear(P,J){const o=[],b=J.bar;for(let i=0;i<8;i++)o.push(capsule(P,add(b,[0,0,-32+i*8]),add(b,[0,0,-24+i*8]),1.3,1.3,"metal"));for(const z of [1,-1])o.push(disc(P,add(b,[0,0,27*z]),[0,0,1],11,4,"plate"));
    const S=mid2(J.shL,J.shR),n=[.69,.72,0],c=add(add(S,mul(J.ua,20)),mul(n,-7));const pad=obox(P,c,J.ua,n,[0,0,1],15,3,17,"pad");for(const f of pad)f.d=P(J.mid).d+.05;o.push(...pad);return o},
  floor(P,J){const S=mid2(J.shL,J.shR),c=add(add(S,mul(J.ua,20)),[-5,-10,0]);return [...flr(P,-60,70),...box(P,-30,0,40,46,-15,15,"pad"),...box(P,-18,-12,0,40,-4,4,"bench"),...box(P,c[0]-3,c[0]+3,0,c[1],-4,4,"bench")]}},
calf:{cam:{yaw:-40,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.5,0,"Stand tall, weight on the balls of the feet"],[.9,1,"Rise as high as you can"],[.6,1,"Pause at the top"],[1.4,0,"Lower slowly, 2 s"]],
  hlFor:t=>({shinL:.3+.7*t,shinR:.3+.7*t}),
  pose(t,v){const J={};const h=7*t;stand(J,2,2,h);for(const k of ["L","R"])J["ft"+k]=norm([1,-.42*t,J["ft"+k][2]]);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+3,S[1]-63,24*z],[-1,0,.3*z]))}return J},
  gear(P,J,v){const o=[];if(v==="db")for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return flr(P)}},
pushup:{cam:{yaw:-22,pitch:14,s:.98,cx:104,cy:178},
  tl:[[.5,0,"Hands under the shoulders, body straight"],[1.6,1,"Lower the chest, 2 s"],[.25,1,"Elbows about 45°"],[1.0,0,"Push the floor away"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,upperL:.2+.5*t,upperR:.2+.5*t,deltL:.3*t,deltR:.3*t,abs:.4}),
  pose(t,v){if(v==="scap")t*=.1;const J={},knee=v==="knee",fY=v==="dec"?44:0,hY=v==="inc"?44:0,close=v==="close";
    const A=knee?[-20,6,10]:[-60,fY+13,10],len=knee?92:135,s0=(hY+67-A[1])/len,s1=(hY+30-A[1])/len,b0=Math.asin(Math.min(.98,s0)),b=lerp(b0,Math.asin(Math.max(-.6,s1)),t);
    const pc=add([A[0],A[1],0],[(len-48)*Math.cos(b),(len-48)*Math.sin(b),0]);trunk(J,pc,90-b*180/Math.PI,90-b*180/Math.PI-8);
    for(const z of [1,-1]){const k=z>0?"L":"R";if(knee){const K=[A[0],A[1],10*z];J["kn"+k]=K;J["an"+k]=add(K,[-34,26,0]);J["fp"+k]=[J["an"+k],add(J["an"+k],[-14,6,0])]}
      else{const An=[A[0],A[1],10*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])]}}
    const hx=A[0]+(len-2)*Math.cos(b0)-1;for(const z of [1,-1])grip(J,z>0?"L":"R",[hx,hY+2,(close?13:26)*z],[-1,.2,.9*z]);return J},
  gear(){return[]},
  floor(P,J,v){const o=flr(P,-80,80);if(v==="inc")o.push(...box(P,46,80,0,44,-30,30,"pad"));if(v==="dec")o.push(...box(P,-84,-44,0,44,-20,20,"pad"));return o}},
dips:{cam:{yaw:-38,pitch:8,s:.92,cx:100,cy:186},
  tl:[[.5,0,"Arms straight, shoulders down"],[1.6,1,"Lower until the upper arms are level, 2 s"],[.3,1,"Stay tight"],[1.0,0,"Press back up"]],
  hlFor:(t,v)=>v==="tri"?{upperL:.3+.7*t,upperR:.3+.7*t,pecL:.3*t,pecR:.3*t}:{pecL:.3+.7*t,pecR:.3+.7*t,upperL:.2+.5*t,upperR:.2+.5*t},
  pose(t,v){const J={},lean=v==="tri"?lerp(3,8,t):lerp(8,24,t),a=rad(lean),u=[Math.sin(a),Math.cos(a),0],S=[lerp(0,-4,t)-2,lerp(170,134,t),0];
    trunk(J,sub(S,mul(u,48)),lean,lean*.6);const pc=J.pelvis;
    J.anL=add(pc,[-24,-64,-2]);J.anR=add(pc,[-26,-62,3]);J.ftL=J.ftR=norm([.3,-1,0]);for(const k of ["L","R"])J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,[1,0,0])[0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",[2,112,26*z],[-1,0,.25*z]);return J},
  gear(P){const o=[];for(const z of [1,-1])for(let i=0;i<8;i++)o.push(capsule(P,[-34+i*9,110,28*z],[-25+i*9,110,28*z],1.8,1.8,"metal"));return o},
  floor(P){return [...flr(P,-60,70),...box(P,-36,-30,0,110,25,31,"bench"),...box(P,-36,-30,0,110,-31,-25,"bench"),...box(P,36,42,0,110,25,31,"bench"),...box(P,36,42,0,110,-31,-25,"bench")]}},
benchDip:{cam:{yaw:-40,pitch:10,s:1.0,cx:100,cy:184},
  tl:[[.5,0,"Hands on the bench, legs long"],[1.4,1,"Bend the elbows straight back"],[.3,1,"Shoulders down"],[1.0,0,"Press up"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t){const J={},S=[lerp(-22,-25,t),lerp(106,78,t),0];trunk(J,sub(S,[0,48,0]),-3,0);legs(J,[48,9,12],0,[0,1,0]);
    for(const z of [1,-1]){const k=z>0?"L":"R";J["ft"+k]=norm([.3,1,0]);grip(J,k,[-27,46,18*z],[-1,0,.15*z])}return J},
  gear(){return[]},
  floor(P){return [...flr(P,-70,80),...box(P,-56,-22,0,44,-26,26,"pad")]}},
plank:{cam:{yaw:-22,pitch:14,s:.98,cx:106,cy:178},
  tl:[[1.6,0,"Elbows under the shoulders"],[1.2,1,"Squeeze the glutes and brace"],[2.6,1,"Hold and breathe"],[1.0,0,"Stay long"]],
  hlFor:t=>({abs:.3+.7*t,glute:.2+.5*t,deltL:.3,deltR:.3}),
  pose(t){const J={},A=[-62,13,10],b=rad(lerp(9.5,10.5,t)),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,90-b*180/Math.PI,80-b*180/Math.PI);
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],10*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])];
      const S=J["sh"+k],E=[S[0]+1,6,15*z];J["el"+k]=E;J["wr"+k]=add(E,[24,-1,-4*z])}return J},
  gear(){return[]},
  floor(P){return [...flr(P,-80,80),...box(P,-76,70,0,1.6,-24,24,"mat")]}},
sidePlank:{cam:{yaw:-6,pitch:10,s:1.0,cx:104,cy:178},
  tl:[[1.2,0,"Elbow under the shoulder, feet stacked"],[1.2,1,"Lift the hips into a straight line"],[2.4,1,"Hold and breathe"],[1.0,0,"Lower gently"]],
  hlFor:t=>({abs:.3+.7*t,glute:.3*t}),
  pose(t){const build=b=>{const J={};trunk(J,[0,0,0],0,0);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[0,-44,0]);J["an"+k]=add(H,[0,-87,0]);J["ft"+k]=[1,0,0]}
      const lay=v=>[-v[1],-v[2],v[0]],tilt=rotZ(-b);xform(J,v=>tilt(lay(v)),[0,0,0]);return J};
    // lay the standing figure on its left side (head toward -x, chest toward the viewer); tilt so the left shoulder sits 31 above the elbow with the left ankle on the floor
    let lo=0,hi=.7;for(let i=0;i<30;i++){const m=(lo+hi)/2,K=build(m);if(K.shL[1]-K.anL[1]<28)lo=m;else hi=m}
    const J=build((lo+hi)/2);xform(J,v=>v,[58-J.anL[0],9-J.anL[1],0]);
    const sag=lerp(16,0,ss(0,1,t));for(const k of ["pelvis","hpL","hpR"])J[k]=add(J[k],[0,-sag,0]);J.mid=add(J.mid,[0,-sag*.5,0]);
    J.anR=add(J.anL,[3,9,0]);for(const k of ["L","R"])J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,J.fwd)[0];
    const E=[J.shL[0],6,J.shL[2]];J.elL=E;J.wrL=add(E,[0,-1,24]);reach(J,"R",[0,1,0],[1,0,0]);J.ftL=J.ftR=norm([.3,0,1]);return J},
  gear(){return[]},
  floor(P){return [...flr(P,-80,80),...box(P,-76,70,0,1.6,-30,30,"mat")]}},
bridge:{cam:{yaw:-38,pitch:16,s:1.0,cx:104,cy:178,dy:1},
  tl:[[.5,0,"Feet flat, knees bent"],[1.0,1,"Drive the hips up"],[.8,1,"Squeeze the glutes"],[1.3,0,"Lower slowly"]],
  hlFor:t=>({glute:.3+.7*t,thighL:.3*t,thighR:.3*t}),
  pose(t,v){const J={},C=[-40,15,0],ph=lerp(3.5,-24,t),pc=add(C,[50*Math.cos(rad(ph)),-50*Math.sin(rad(ph)),0]),a=ph-90;trunk(J,pc,a,a-6);
    legs(J,[30,9,14],8,[.3,1,.2]);
    if(v==="one"){const d=norm(sub(J.knR,J.hpR));J.knL=add(J.hpL,mul(d,44));J.anL=add(J.knL,mul(d,43));J.ftL=norm([d[1]*-1,d[0],0])}
    if(v==="bb"){J.bar=add(pc,mul(J.fwd,15));for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.bar,[0,0,30*z]),[-1,.5,.5*z])}
    else for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];reach(J,k,[1,(5-S[1])/60,.18*z],[0,1,0])}return J},
  gear(P,J,v){return v==="bb"?barbell(P,J.bar,[]):[]},
  floor(P){return [...flr(P,-80,80),...box(P,-76,60,0,1.6,-26,26,"mat")]}},
bwSquat:{cam:{yaw:-48,pitch:9,s:1.0,cx:102,cy:190},
  tl:[[.6,0,"Feet shoulder-width"],[1.7,1,"Sit down and back, arms forward"],[.3,1,"Chest up"],[1.1,0,"Stand tall"]],
  hlFor:t=>({thighL:t,thighR:t,glute:t}),
  pose(t){const J={};trunk(J,[lerp(-3,-21,t),lerp(95,43,t),0],lerp(4,38,t),lerp(3,14,t));legs(J,[0,9,15],16,[1,0,.42]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.08,-1,.05],[1,.02,.02],t));grip(J,k,add(S,[58*d[0],58*d[1],58*d[2]*z]),[0,-.3,1*z])}return J},
  gear(){return[]},
  floor(P){return flr(P)}},
stepUp:{cam:{yaw:-30,pitch:10,s:.86,cx:96,cy:190},
  tl:[[.5,0,"Whole foot on the box"],[1.4,1,"Drive up through the top leg"],[.5,1,"Stand tall on the box"],[1.6,0,"Step down slowly"]],
  hlFor:t=>({thighR:.3+.7*t,glute:.3+.6*t}),
  pose(t,v){const J={};trunk(J,[lerp(-4,26,t),lerp(92,140,t),0],lerp(12,3,t),lerp(8,2,t));
    const AR=[30,54,-12];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,.3,0])[0];
    const s2=ss(.15,.85,t),AL=add(lerp3([-2,9,12],[30,54,12],s2),[0,14*bump(.15,.85,t),0]);J.anL=AL;J.ftL=toe(6,1);J.knL=ik(J.hpL,AL,L.thigh,L.shin,[1,.3,0])[0];
    J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+2,S[1]-63,22*z],[-1,0,.3*z]))}return J},
  gear(P,J,v){const o=[];if(v==="db")for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P){return [...flr(P,-60,80),...box(P,14,50,0,45,-24,24,"pad")]}},
ausRow:{cam:{yaw:-40,pitch:10,s:.82,cx:112,cy:186},
  tl:[[.5,0,"Body straight, heels down"],[1.0,1,"Pull the chest to the bar"],[.4,1,"Squeeze the shoulder blades"],[1.5,0,"Lower slowly"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.3+.7*t,upperL:.4*t,upperR:.4*t}),
  pose(t){const J={},A=[50,9,12],Sy=lerp(35,79,t),b=Math.asin((Sy-A[1])/135),pc=add([A[0],A[1],0],[-87*Math.cos(b),87*Math.sin(b),0]),a=b*180/Math.PI-90;
    trunk(J,pc,a,a);for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],A[2]*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,1,0])[0];J["fp"+k]=[add(An,[-1,-5,0]),add(An,[3,13,0])]}
    for(const z of [1,-1])grip(J,z>0?"L":"R",[-80,95,26*z],[.3,-1,.5*z]);return J},
  gear(P){const o=[];for(let i=0;i<14;i++)o.push(capsule(P,[-80,95,-56+i*8],[-80,95,-48+i*8],1.6,1.6,"metal"));return o},
  floor(P){return [...flr(P,-110,80),...box(P,-84,-76,0,140,54,62,"bench"),...box(P,-84,-76,0,140,-62,-54,"bench")]}},
deadBug:{cam:{yaw:-26,pitch:22,s:1.0,cx:100,cy:170,dy:1},
  tl:[[.5,0,"Back flat, arms up, knees over hips"],[1.5,1,"Reach the opposite arm and leg away"],[.4,1,"Keep the lower back down"],[1.2,0,"Return"]],
  hlFor:t=>({abs:.4+.6*t}),
  pose(t){const J={};trunk(J,[16,12,0],-90,-96);
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k],ext=k==="L"?t:0,th=rad(lerp(90,10,ext)),sh=rad(lerp(0,10,ext));J["kn"+k]=add(H,[44*Math.cos(th),44*Math.sin(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.cos(sh),43*Math.sin(sh),0]);J["ft"+k]=[0,1,0];
      const S=J["sh"+k],al=rad(lerp(90,168,k==="R"?t:0));grip(J,k,add(S,[60*Math.cos(al),60*Math.sin(al),2*z]),[0,0,1*z])}return J},
  gear(){return[]},
  floor(P){return [...flr(P,-80,90),...box(P,-80,80,0,1.6,-26,26,"mat")]}},
birdDog:{cam:{yaw:-24,pitch:12,s:1.0,cx:100,cy:176},
  tl:[[.5,0,"Hands under shoulders, knees under hips"],[1.4,1,"Reach the opposite arm and leg long"],[.8,1,"Hold, hips level"],[1.2,0,"Return"]],
  hlFor:t=>({glute:.3+.7*t,lowback:.3+.4*t,abs:.3}),
  pose(t){const J={};trunk(J,[-22,52,0],72,64);
    J.knR=[J.hpR[0],6,-10];J.anR=[J.hpR[0]-42,8,-10];J.ftR=[-1,0,0];
    const th=rad(lerp(-90,-176,t)),ps=rad(lerp(180,182,t));J.knL=add(J.hpL,[44*Math.cos(th),44*Math.sin(th),0]);J.anL=add(J.knL,[43*Math.cos(ps),43*Math.sin(ps),0]);J.ftL=norm([lerp(-1,-.3,t),lerp(0,-1,t),0]);
    reach(J,"L",[.03,-1,.04],[-1,0,.3]);const al=rad(lerp(-88,4,t));reach(J,"R",[Math.cos(al),Math.sin(al),-.04*(1-t)],[lerp(-1,0,t),-.2*t,-.3-.7*t]);return J},
  gear(){return[]},
  floor(P){return [...flr(P,-80,90),...box(P,-76,76,0,1.6,-26,26,"mat")]}},
climbers:{cam:{yaw:-22,pitch:12,s:.98,cx:104,cy:178},
  tl:[[.32,1,"Drive the knee to the chest"],[.32,0,"Switch legs fast"]],
  hlFor:t=>({thighL:.2+.6*(1-t),thighR:.2+.6*t,abs:.6}),
  pose(t){const J={},A=[-62,13,10],b=rad(25.5),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,90-25.5,72-25.5);
    for(const z of [1,-1]){const k=z>0?"L":"R",s=k==="L"?1-t:t,H=J["hp"+k],Ae=[A[0],A[1],10*z],At=add(H,[4,-34,0]),T=add(lerp3(Ae,At,s),[0,7*Math.sin(Math.PI*s),0]);
      const [K,An]=ik(H,T,L.thigh,L.shin,[.7,-1,0]);J["kn"+k]=K;J["an"+k]=An;J["ft"+k]=norm([.6,-.8,0]);if(s<.05)J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])]}
    const hx=A[0]+133*Math.cos(b)+2;for(const z of [1,-1])grip(J,z>0?"L":"R",[hx,4,25*z],[-1,.2,.9*z]);return J},
  gear(){return[]},
  floor(P){return flr(P,-80,80)}},
superman:{cam:{yaw:-22,pitch:18,s:1.0,cx:100,cy:172},
  tl:[[.6,0,"Face down, arms long"],[1.0,1,"Lift the chest, arms and legs"],[1.0,1,"Hold, look at the floor"],[1.1,0,"Lower slowly"]],
  hlFor:t=>({lowback:.3+.7*t,glute:.3+.6*t,upback:.3+.5*t}),
  pose(t){const J={},lean=lerp(90,79,t);trunk(J,[-14,12,0],lean,lean-4);const g=rad(lerp(0,9,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[-44*Math.cos(g),44*Math.sin(g),0]);J["an"+k]=add(J["kn"+k],[-43*Math.cos(g),43*Math.sin(g),0]);J["ft"+k]=[-1,-.1,0];
      const al=rad(lerp(4,16,t));grip(J,k,add(J["sh"+k],[60*Math.cos(al),60*Math.sin(al),2*z]),[0,1,0])}return J},
  gear(){return[]},
  floor(P){return [...flr(P,-90,90),...box(P,-86,86,0,1.6,-26,26,"mat")]}},
wallSit:{cam:{yaw:-38,pitch:10,s:1.0,cx:100,cy:184},
  tl:[[1.5,0,"Back flat on the wall"],[1.0,1,"Thighs level, knees over ankles"],[3.0,1,"Hold and breathe"],[1.0,0,"Keep pressing into the floor"]],
  hlFor:t=>({thighL:.5+.5*t,thighR:.5+.5*t,glute:.3}),
  pose(t){const J={};trunk(J,[-12,lerp(52,50,t),0],-2,-2);legs(J,[32,9,14],6,[1,.6,.2]);for(const z of [1,-1])grip(J,z>0?"L":"R",[16,60,15*z],[-.5,-.3,1*z]);return J},
  gear(){return[]},
  floor(P){return [...flr(P,-60,80),...box(P,-34,-26,0,150,-40,40,"pad")]}},
hollow:{cam:{yaw:-26,pitch:20,s:1.0,cx:100,cy:170,dy:1},
  tl:[[.8,0,"Lower back pressed down"],[1.0,1,"Arms and legs long and low"],[2.0,1,"Hold"],[.8,0,"Breathe"]],
  hlFor:t=>({abs:.5+.5*t}),
  pose(t){const J={},lift=lerp(10,16,t);trunk(J,[2,13,0],-90+lift,-90+lift+6);const g=rad(lerp(12,16,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.cos(g),44*Math.sin(g),-2*z]);J["an"+k]=add(J["kn"+k],[43*Math.cos(g),43*Math.sin(g),-2*z]);J["ft"+k]=norm([1,.3,0]);
      const al=rad(180-lerp(18,24,t));grip(J,k,add(J["sh"+k],[60*Math.cos(al),60*Math.sin(al),-4*z]),[0,1,0])}return J},
  gear(){return[]},
  floor(P){return [...flr(P,-90,90),...box(P,-86,86,0,1.6,-26,26,"mat")]}},
catCow:{cam:{yaw:-24,pitch:12,s:1.0,cx:100,cy:176},
  tl:[[.5,0,"Cow: drop the belly, look up"],[1.6,1,"Cat: round the back, chin to chest"],[.5,1,"Breathe out"],[1.6,0,"Back to cow"]],
  hlFor:t=>({lowback:.3+.4*t,upback:.3+.4*t}),
  pose(t){const J={};quad(J,72,lerp(46,120,t));J.mid=add(J.mid,mul(J.back,lerp(-5,8,t)));for(const z of [1,-1])reach(J,z>0?"L":"R",[.03,-1,.04*z],[-1,0,.3*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-80,90),...box(P,-76,76,0,1.6,-26,26,"mat")]}},
thread:{cam:{yaw:-24,pitch:14,s:1.0,cx:100,cy:176},
  tl:[[.6,0,"Reach the top arm up"],[1.6,1,"Slide it under, shoulder to the floor"],[1.0,1,"Hold and breathe"],[1.4,0,"Open back up"]],
  hlFor:t=>({upback:.3+.5*t,deltL:.3*t}),
  pose(t){const J={};quad(J,72,lerp(66,95,t));J.shL=add(J.shL,[0,lerp(10,-14,t),0]);reach(J,"R",[.03,-1,-.04],[-1,0,-.3]);
    {const a=rad(lerp(90,-84,Math.min(1,t*2))),s2=Math.max(0,(t-.5)*2),J1={...J},J2={...J},w=ss(.4,.6,t);reach(J1,"L",[Math.cos(a),Math.sin(a),.05],[-1,0,.3]);
      grip(J2,"L",[J.shL[0]+lerp(4,2,s2),6,lerp(J.shL[2],-46,s2)],[0,1,.3]);J.elL=lerp3(J1.elL,J2.elL,w);J.wrL=lerp3(J1.wrL,J2.wrL,w)}return fixLimbs(J)},
  gear(){return[]},floor(P){return [...flr(P,-80,90),...box(P,-76,76,0,1.6,-30,30,"mat")]}},
wgs:{cam:{yaw:-30,pitch:12,s:.92,cx:104,cy:182},
  tl:[[.6,0,"Long lunge, hands down"],[1.4,1,"Rotate and reach to the ceiling"],[1.0,1,"Follow the hand with your eyes"],[1.2,0,"Hand back down"]],
  hlFor:t=>({hipflexL:.6,upback:.3*t}),
  pose(t){const J={};trunk(J,[-4,40,0],lerp(58,48,t),lerp(40,20,t));
    const A=[36,9,-14];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,.4,0])[0];
    const B=[-78,13,12];J.anL=B;J.knL=ik(J.hpL,B,L.thigh,L.shin,[0,-1,0])[0];J.fpL=[add(B,[-2,2,0]),add(B,[7,-10,0])];
    twist(J,rad(-35*t));grip(J,"L",[26,4,-2],[-1,0,.3]);{const a=rad(lerp(8,176,ss(0,1,t)));reach(J,"R",[.1,-Math.cos(a),-Math.sin(a)],[0,0,-1])}return J},
  gear(){return[]},floor(P){return flr(P,-90,80)}},
hipCircles:{cam:{yaw:-55,pitch:9,s:.95,cx:100,cy:190},loop:1,
  tl:[[3.2,1,"Big slow circles with the hips"],[3.2,1,"Then go the other way"]],
  hlFor:()=>({glute:.3,abs:.3}),
  pose(t){const J={},th=t<.5?t*4*Math.PI:-(t-.5)*4*Math.PI,o=[6*Math.cos(th),0,6*Math.sin(th)];trunk(J,add([-1,92,0],o),-o[0]*.9,0);
    for(const k of ["shL","shR","chest","neck","head"])J[k]=sub(J[k],mul(o,.75));legs(J,[0,9,16],8,[1,0,.3]);handsOnHips(J);return J},
  gear(){return[]},floor(P){return flr(P)}},
deepSquat:{cam:{yaw:-50,pitch:9,s:1.0,cx:102,cy:190},
  tl:[[1.6,0,"Heels down, chest up"],[1.6,1,"Elbows push the knees out"],[1.6,0,"Breathe and settle"]],
  hlFor:t=>({glute:.3+.3*t,thighL:.3,thighR:.3}),
  pose(t){const J={};trunk(J,[-12,lerp(42,39,t),0],lerp(26,22,t),10);legs(J,[0,9,19],22,[1,0,lerp(.55,.75,t)]);
    const G=add(add(J.chest,mul(J.fwd,16)),mul(J.up,-10));for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,0,2*z]),[.2,-1,lerp(1.2,1.6,t)*z]);return J},
  gear(){return[]},floor(P){return flr(P)}},
armCircles:{cam:{yaw:-70,pitch:8,s:.9,cx:100,cy:190},loop:1,
  tl:[[2.4,1,"Small circles, getting bigger"],[2.4,1,"Reverse, getting smaller"]],
  hlFor:()=>({deltL:.6,deltR:.6}),
  pose(t){const J={};stand(J,2);const fw=t<.5,u=fw?t*2:(t-.5)*2,us=u-Math.sin(2*Math.PI*u)/(2*Math.PI),th=(fw?us:1-us)*6*Math.PI,r=fw?lerp(.08,.4,u):lerp(.4,.08,u);
    for(const z of [1,-1]){const k=z>0?"L":"R",d=norm([r*Math.cos(th),r*Math.sin(th),1]);reach(J,k,[d[0],d[1],d[2]*z],[0,1,0])}return J},
  gear(){return[]},floor(P){return flr(P)}},
childPose:{cam:{yaw:-28,pitch:12,s:1.08,cx:96,cy:176},
  tl:[[2.2,1,"Sit back on the heels, arms long"],[2.2,0,"Breathe into your back"]],
  hlFor:t=>({lowback:.3+.3*t,latL:.3,latR:.3}),
  pose(t){const J={};trunk(J,[-24,26,0],lerp(98,102,t),112);for(const z of [1,-1]){const k=z>0?"L":"R";J["kn"+k]=[14,6,12*z];J["an"+k]=[-30,8,10*z];J["ft"+k]=[-1,0,0];
    {const S=J["sh"+k],h=S[1]-5;reach(J,k,[Math.sqrt(Math.max(1,3900-h*h)),-h,2*z],[0,1,0])}}return J},
  gear(){return[]},floor(P){return [...flr(P,-80,100),...box(P,-56,96,0,1.6,-30,30,"mat")]}},
quadStretch:{cam:{yaw:-24,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.6,0,"Stand tall"],[1.2,1,"Heel to your bum, knees together"],[2.0,1,"Hold, hips tucked under"],[1.0,0,"Release"]],
  hlFor:t=>({thighL:.3+.7*t}),
  pose(t){const J={};trunk(J,[-1,95,0],2,2);const AR=[0,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const th=rad(lerp(-10,4,t)),K=add(J.hpL,[44*Math.sin(th),-44*Math.cos(th),-3]),ps=rad(lerp(150,24,t));J.knL=K;J.anL=add(K,[-43*Math.sin(rad(180)-ps)*-1*0-43*Math.sin(ps)*-1*0+ -43*Math.cos(rad(90)-ps)*0,0,0]);
    const sd=[-Math.sin(rad(lerp(118,150,t))),-Math.cos(rad(lerp(118,150,t))),0];J.anL=add(K,mul(sd,43));J.ftL=norm([-sd[1],sd[0],0]).map(x=>-x);
    grip(J,"L",add(J.anL,[0,2,5]),[-1,0,.4]);reach(J,"R",[.25,-.3,-1],[0,-1,0]);return J},
  gear(){return[]},floor(P){return flr(P)}},
hamStretch:{cam:{yaw:-30,pitch:10,s:.95,cx:96,cy:188},
  tl:[[.6,0,"Heel on the step, leg straight"],[1.6,1,"Hinge forward with a flat back"],[1.8,1,"Hold and breathe"],[1.0,0,"Stand back up"]],
  hlFor:t=>({thighL:.3+.7*t}),
  pose(t){const J={};trunk(J,[lerp(-20,-26,t),lerp(95,92,t),0],lerp(4,48,t),lerp(4,34,t));
    const A=[40,39,10];J.anL=A;J.ftL=norm([.45,.9,0]);J.knL=ik(J.hpL,A,L.thigh,L.shin,[0,1,0])[0];
    const B=[-22,9,-12];J.anR=B;J.ftR=toe(6,-1);J.knR=ik(J.hpR,B,L.thigh,L.shin,[1,0,0])[0];
    const G=lerp3(add(J.knL,[0,7,0]),lerp3(J.knL,A,.45),t);for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,2,10+8*z]),[0,-.3,1*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,80),...box(P,28,62,0,30,-20,30,"pad")]}},
pigeon:{cam:{yaw:-34,pitch:16,s:.98,cx:110,cy:178},
  tl:[[.8,0,"Front shin across, back leg long"],[1.8,1,"Fold forward over the front leg"],[2.2,1,"Hold and breathe"],[1.4,0,"Walk the hands back up"]],
  hlFor:t=>({glute:.3+.6*t}),
  pose(t){const J={};trunk(J,[0,22,0],lerp(5,78,t),lerp(5,95,t));
    J.knR=[38,8,-22];J.anR=[30,8,20];J.ftR=[0,0,1];J.knL=[-42,8,11];J.anL=[-85,8,11];J.ftL=[-1,0,0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",[lerp(18,68,t),4,22*z],[-1,.3,.3*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-100,90),...box(P,-96,86,0,1.6,-30,30,"mat")]}},
calfStretch:{cam:{yaw:-32,pitch:8,s:.92,cx:98,cy:190},
  tl:[[.6,0,"Hands on the wall, back leg straight"],[1.4,1,"Press the back heel down"],[2.0,1,"Hold"],[1.0,0,"Ease off"]],
  hlFor:t=>({shinL:.3+.7*t}),
  pose(t){const J={};trunk(J,[lerp(-4,2,t),84,0],lerp(22,28,t),18);
    const B=[-42,9,12];J.anL=B;J.ftL=toe(4,1);J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,0,0])[0];
    const A=[30,9,-12];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,0,0])[0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",[48,J.shL[1]+4,22*z],[0,-1,.6*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,80),...box(P,50,56,0,170,-40,40,"pad")]}},
chestStretch:{cam:{yaw:-56,pitch:8,s:.88,cx:110,cy:190},
  tl:[[.6,0,"Forearm on the frame, elbow at shoulder height"],[1.4,1,"Step through gently"],[2.0,1,"Hold"],[1.0,0,"Step back"]],
  hlFor:t=>({pecR:.3+.7*t,deltR:.3*t}),
  pose(t){const J={};trunk(J,[lerp(-6,6,t),94,0],lerp(2,6,t),2);
    const A=[lerp(10,22,t),9,12];J.anL=A;J.ftL=toe(6,1);J.knL=ik(J.hpL,A,L.thigh,L.shin,[1,0,0])[0];
    const B=[-20,9,-12];J.anR=B;J.ftR=toe(6,-1);J.knR=ik(J.hpR,B,L.thigh,L.shin,[1,0,0])[0];
    const E=[0,J.shR[1],-46];J.elR=E;J.wrR=add(E,[0,26,0]);handsOnHips(J);J.elR=E;J.wrR=add(E,[0,26,0]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,70),...box(P,-6,2,0,200,-56,-48,"pad")]}},
crossBody:{cam:{yaw:-66,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.6,0,"Arm across the chest"],[1.2,1,"Pull it in above the elbow"],[2.0,1,"Hold, shoulder down"],[1.0,0,"Release"]],
  hlFor:t=>({deltR:.3+.7*t}),
  pose(t){const J={};stand(J,2);const G=add(J.chest,[lerp(26,16,t),2,lerp(26,34,t)]);grip(J,"R",G,[1,0,0]);
    const E=J.elR;grip(J,"L",add(E,[3,1,0]),[0,-1,1]);return J},
  gear(){return[]},floor(P){return flr(P)}},
latStretch:{cam:{yaw:-30,pitch:8,s:.9,cx:96,cy:190},
  tl:[[.6,0,"Hold the post, arms long"],[1.4,1,"Sit the hips back, let the chest drop"],[2.0,1,"Hold and breathe"],[1.0,0,"Stand up"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t}),
  pose(t){const J={},H=[58,98,0],lean=lerp(64,86,t);trunk(J,[0,lerp(86,80,t),0],lean,lean+6);const S0=mid2(J.shL,J.shR),dy=H[1]-S0[1],dx=Math.sqrt(Math.max(0,62*62-dy*dy));
    xform(J,v=>v,[H[0]-dx-S0[0],0,0]);legs(J,[0,9,14],8,[1,0,.3]);for(const z of [1,-1])grip(J,z>0?"L":"R",[H[0],H[1],7*z],[0,1,.4*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,80),...box(P,60,68,0,200,-5,5,"bench")]}},
neckSide:{cam:{yaw:-74,pitch:6,s:1.1,cx:100,cy:212},
  tl:[[.6,0,"Shoulders relaxed down"],[1.2,1,"Ear towards the shoulder"],[2.0,1,"Hold and breathe"],[1.0,0,"Back to the middle"]],
  hlFor:t=>({trapL:.3+.7*t}),
  pose(t){const J={};stand(J,1);const a=rad(lerp(0,24,t));J.neck=add(J.chest,[0,6*Math.cos(a/2),-6*Math.sin(a/2)]);J.head=add(J.neck,[0,12*Math.cos(a),-12*Math.sin(a)]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];grip(J,k,[S[0]+3,S[1]-62,24*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
wrist:{cam:{yaw:-40,pitch:8,s:1.0,cx:92,cy:206},
  tl:[[.6,0,"Arm straight, palm out"],[1.4,1,"Gently pull the fingers back"],[1.4,1,"Hold"],[1.4,0,"Then down"]],
  hlFor:t=>({foreR:.3+.6*t}),
  pose(t){const J={};stand(J,2);grip(J,"R",add(J.shR,[62,-4,2]),[0,-1,0]);const W=J.wrR,a=rad(lerp(-20,70,t));J.hand=[W,add(W,[7*Math.cos(a),7*Math.sin(a),0])];
    grip(J,"L",add(J.hand[1],[1,0,6]),[0,-1,1]);return J},
  gear(P,J){return[capsule(P,J.hand[0],J.hand[1],3.2,2.6,"bd f")]},floor(P){return flr(P)}},
chinTuck:{cam:{yaw:-16,pitch:4,s:1.5,cx:110,cy:300},
  tl:[[.6,0,"Sit or stand tall"],[1.0,1,"Glide the head straight back"],[1.2,1,"Hold"],[1.0,0,"Relax forward"]],
  hlFor:t=>({trapL:.2+.3*t,trapR:.2+.3*t}),
  pose(t){const J={};stand(J,1);J.head=add(J.head,[lerp(3,-3,t),0,0]);J.neck=add(J.neck,[lerp(2,-1,t),0,0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];grip(J,k,[S[0]+3,S[1]-62,24*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
shoulderRolls:{cam:{yaw:-40,pitch:8,s:1.0,cx:100,cy:196},loop:1,
  tl:[[2.6,1,"Up, back and down"],[2.6,1,"Big slow circles"]],
  hlFor:()=>({trapL:.5,trapR:.5}),
  pose(t){const J={};stand(J,2);const th=t*4*Math.PI;for(const k of ["shL","shR"])J[k]=add(J[k],[-4*Math.cos(th),4*Math.sin(th),0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];grip(J,k,[S[0]+3,S[1]-62,24*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
seatedTwist:{cam:{yaw:-56,pitch:10,s:1.0,cx:100,cy:186},
  tl:[[.6,0,"Sit tall"],[1.4,1,"Rotate from the middle of the back"],[1.6,1,"Breathe out as you turn"],[1.2,0,"Back to the middle"]],
  hlFor:t=>({abs:.3+.4*t}),
  pose(t){const J={};trunk(J,[-8,52,0],0,0);legs(J,[38,9,16],8,[1,1,.15]);twist(J,rad(-38*t));
    grip(J,"L",lerp3(add(J.knL,[0,8,0]),add(J.knR,[-2,8,4]),t),[0,-1,1]);grip(J,"R",lerp3(add(J.knR,[-4,8,0]),[-30,48,-14],t),[0,-1,-1]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,70),...box(P,-28,22,40,46,-18,18,"pad"),...box(P,-14,8,0,40,-12,12,"bench")]}},
standingHf:{cam:{yaw:-28,pitch:10,s:.9,cx:106,cy:192},
  tl:[[.6,0,"Split stance"],[1.4,1,"Tuck the hips, reach up"],[2.0,1,"Hold, squeeze the back glute"],[1.0,0,"Relax"]],
  hlFor:t=>({hipflexL:.3+.7*t}),
  pose(t){const J={};trunk(J,[lerp(-6,0,t),lerp(84,80,t),0],lerp(2,-6,t),-2);
    const A=[30,9,-12];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,0,0])[0];
    const B=[-46,14,12];J.anL=B;J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,-.4,0])[0];J.fpL=[add(B,[-3,1,0]),add(B,[10,-10,0])];
    handsOnHips(J);{const a=rad(lerp(12,168,t));reach(J,"L",[.12,-Math.cos(a),Math.sin(a)],[0,0,1])}return J},
  gear(){return[]},floor(P){return flr(P,-70,70)}},
fold:{cam:{yaw:-34,pitch:10,s:.95,cx:96,cy:190},
  tl:[[.6,0,"Soft knees"],[1.8,1,"Fold forward, let the head hang"],[2.0,1,"Hang heavy and breathe"],[1.8,0,"Roll up slowly"]],
  hlFor:t=>({thighL:.2+.6*t,thighR:.2+.6*t,lowback:.3*t}),
  pose(t){const J={};trunk(J,[lerp(-1,-14,t),lerp(95,90,t),0],lerp(4,122,t),lerp(4,150,t));legs(J,[0,9,14],8,[1,0,.3]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];grip(J,k,[S[0]+lerp(3,6,t),Math.max(6,S[1]-62),lerp(24,14,t)*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
legsWall:{cam:{yaw:-32,pitch:14,s:1.0,cx:92,cy:180,dy:1},
  tl:[[2.4,1,"Legs resting up the wall"],[2.4,0,"Arms relaxed, slow breaths"]],
  hlFor:()=>({}),
  pose(t){const J={};trunk(J,[26,12,0],-90,-94);J.chest=add(J.chest,[0,lerp(0,1.5,t),0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[4,44,0]);J["an"+k]=add(J["kn"+k],[2,43,0]);J["ft"+k]=[1,.2,0];
      grip(J,k,[J["sh"+k][0]+6,4,44*z],[0,1,0])}return J},
  gear(){return[]},floor(P){return [...flr(P,-80,70),...box(P,-76,40,0,1.6,-30,30,"mat"),...box(P,44,50,0,140,-40,40,"pad")]}},
legSwing:{cam:{yaw:-14,pitch:8,s:.9,cx:100,cy:190},
  tl:[[.8,1,"Swing the leg forward"],[.8,0,"And back, relaxed"]],
  hlFor:t=>({thighL:.2+.4*t,glute:.4*(1-t)}),
  pose(t){const J={};trunk(J,[-1,95,0],lerp(-3,5,t),2);const AR=[0,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const th=rad(lerp(-35,58,t)),k2=rad(lerp(-35,50,t));J.knL=add(J.hpL,[44*Math.sin(th),-44*Math.cos(th),2]);J.anL=add(J.knL,[43*Math.sin(k2),-43*Math.cos(k2),0]);J.ftL=norm([Math.cos(k2),Math.sin(k2),0]);
    grip(J,"R",[6,118,-44],[0,-1,-1]);handsOnHips(J);grip(J,"R",[6,118,-44],[0,-1,-1]);return J},
  gear(){return[]},floor(P){return [...flr(P,-70,70),...box(P,4,10,0,190,-52,-46,"bench")]}},
inchworm:{cam:{yaw:-20,pitch:12,s:.8,cx:52,cy:186},
  tl:[[.6,0,"Stand tall"],[1.2,.4,"Fold down, hands to the floor"],[1.6,1,"Walk the hands out to a plank"],[1.6,.4,"Walk the feet in"],[1.0,0,"Roll up"]],
  hlFor:t=>({thighL:.5*Math.min(1,t/.4),thighR:.5*Math.min(1,t/.4),abs:.6*ss(.4,1,t)}),
  pose(t){const J={};const a=Math.min(1,t/.4),b=ss(.4,1,t);
    const pcA=[lerp(-1,-12,a),lerp(95,90,a),0],pcB=[78.5,46.5,0],lean=lerp(lerp(4,125,a),64.5,b);trunk(J,lerp3(pcA,pcB,b),lean,lean+(b>.5?-10:20));
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[0,lerp(9,13,b),12*z];J["an"+k]=An;J["ft"+k]=toe(4,z);J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[1,0,0])[0];if(b>.5)J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])];
      const S=J["sh"+k];if(a<1)grip(J,k,[S[0]+lerp(3,6,a),Math.max(4,S[1]-62),lerp(24,24,a)*z],[-1,0,.3*z]);else grip(J,k,[lerp(36,122,b),4,24*z],[-1,.2,.9*z])}return J},
  gear(){return[]},floor(P){return flr(P,-40,150)}}
};
//after: variants built on earlier drawings
const SEAT=P=>[...flr(P,-60,60),...box(P,-26,26,0,3,-15,15,"bench"),...box(P,-3,3,3,40,-4,4,"bench"),...box(P,-20,24,40,46,-13,13,"pad"),...box(P,-30,-24,30,46,-3,3,"bench"),...box(P,-34,-26,46,120,-12.5,12.5,"pad")];
const FLAT=P=>[...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")];
function pressPath(J,t,one){const S0=mid2(J.shL,J.shR);J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R";if(one&&z<0){continue}
  const W=[S0[0]+lerp(6,5,t),S0[1]+lerp(4,57,t)+Math.sin(t*Math.PI)*2,lerp(35,14,Math.pow(t,1.1))*z];const [E,W2]=ik(J["sh"+k],W,L.upper,L.fore,[.25,-.55,1.1*z]);J["el"+k]=E;J["wr"+k]=W2;J.g.push(W2)}}
Object.assign(EX,{
pressStand:{...EX.press,cam:{yaw:-66,pitch:8,s:.9,cx:100,cy:190},
  pose(t,v){const J={};stand(J,-2,-2);pressPath(J,t,v==="one");if(v==="one"){const [E,W]=ik(J.shR,add(add(J.pelvis,mul(J.up,9)),[3,0,-20.5]),L.upper,L.fore,add(J.back,[0,0,-.9]));J.elR=E;J.wrR=W}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o},floor(P){return flr(P)}},
pressSmith:{...EX.press,
  pose(t){const J={};trunk(J,[-3,52,0],-5,-2);legs(J,[42,9,19],10,[1,1.2,.15]);const S=J.shL,x=J.chest[0]+19;J.g=[];
    for(const z of [1,-1])J.g.push(grip(J,z>0?"L":"R",[x,lerp(S[1]+5,S[1]+58,t),30*z],[.3,-.6,1*z]));J.bar=mid2(J.g[0],J.g[1]);return J},
  gear(P,J,v){const o=[];if(v==="machine"){for(const g of J.g){o.push(capsule(P,add(g,[-5,0,0]),add(g,[6,0,0]),1.8,1.8,"metal"));o.push(capsule(P,add(g,[-5,0,0]),[-30,J.g[0][1]+12,g[2]],1.6,1.6,"metal"))}return o}
    return barbell(P,J.bar,o,18)},
  floor(P,J,v){const o=SEAT(P);if(v!=="machine"){const x=J.chest[0]+12;o.push(...box(P,x-3,x+3,0,180,56,62,"bench"),...box(P,x-3,x+3,0,180,-62,-56,"bench"))}return o}},
zPress:{...EX.ohp,cam:{yaw:-52,pitch:10,s:.95,cx:96,cy:186},
  pose(t){const J={};trunk(J,[-10,12,0],lerp(2,-3,t),-14*bump(.12,.62,t));for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44,-2,3*z]);J["an"+k]=add(J["kn"+k],[43,-1,0]);J["ft"+k]=[0,1,0]}
    const c=J.chest,G=[c[0]+lerp(22,2,ss(.4,1,t)),c[1]+lerp(3,60,t),0];const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[G[0],G[1],25*z],[lerp(1,.4,t),lerp(-1,-.6,t),lerp(.6,1,t)*z]));J.bar=mid2(g[0],g[1]);return J},
  floor(P){return [...flr(P,-60,100),...box(P,-56,96,0,1.6,-26,26,"mat")]}},
latSeated:{...EX.lateral,
  pose(t){const J={};trunk(J,[-6,52,0],5,5);legs(J,[38,9,16],8,[1,1,.15]);const th=rad(lerp(4,82,t));J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+5,Math.max(48,S[1]-60*Math.cos(th)),z*(24+60*Math.sin(th))],[-.3,1,0]))}return J},
  floor(P){return [...flr(P),...box(P,-28,22,40,46,-15,15,"pad"),...box(P,-14,8,0,40,-12,12,"bench")]}},
latCable:{...EX.lateral,cam:{yaw:-70,pitch:8,s:.88,cx:110,cy:190},
  hlFor:t=>({deltL:.3+.7*t}),
  pose(t){const J={};stand(J,4);const S=J.shL,th=rad(lerp(4,82,t));J.G=grip(J,"L",[S[0]+8,S[1]-60*Math.cos(th),18+60*Math.sin(th)],[-.3,1,0]);
    grip(J,"R",[4,120,-52],[0,-1,-1]);return J},
  gear(P,J){const o=[ball(P,J.G,2.6,"metal")];const c=capsule(P,J.G,[4,10,-58],.6,.6,"metal");c.d=P(J.G).d-.3;o.push(c);return o},
  floor(P){return [...flr(P,-60,60),...box(P,-6,10,0,190,-70,-58,"bench")]}},
boxSquat:{...EX.squat,tl:[[.7,0,"Brace"],[1.9,1,"Sit back to the box, 2 s"],[.35,1,"Tap the box, stay tight"],[1.15,0,"Drive up"]],
  pose(t){return EX.squat.pose(t*.86)},floor(P){return [...box(P,-62,62,-2,0,-50,50,"plat"),...box(P,-48,-10,0,38,-20,20,"pad")]}},
hack:{cam:{yaw:-34,pitch:10,s:.92,cx:96,cy:188},
  tl:[[.6,0,"Back and shoulders on the pads"],[1.8,1,"Lower under control, 2 s"],[.3,1,"Knees track over the toes"],[1.1,0,"Drive through the whole foot"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t,glute:.2+.6*t}),
  pose(t){const J={},a=rad(-22),d=[Math.sin(a),Math.cos(a),0],pc=add([-8,96,0],mul(d,-48*t));trunk(J,pc,-22,-16);legs(J,[24,22,16],14,[1,.2,.35]);
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J["sh"+(z>0?"L":"R")],[16,18,6*z]),[0,-1,.5*z]);return J},
  gear(P,J){const o=[];for(const z of [1,-1]){const S=J["sh"+(z>0?"L":"R")];o.push(capsule(P,add(S,[-2,7,-6*z]),add(S,[-2,7,6*z]),4.5,4.5,"pad"))}return o},
  floor(P,J){const a=rad(-22),u=[Math.sin(a),Math.cos(a),0],b=[-Math.cos(a),Math.sin(a),0],c=add(add([-8,96-24,0],mul(u,30)),mul(b,16));
    return [...flr(P,-70,70),...box(P,4,48,0,13,-26,26,"bench"),...obox(P,c,u,mul(b,-1),[0,0,1],62,3,14,"pad"),...box(P,-70,-60,0,160,-20,20,"bench")]}},
beltSquat:{cam:{yaw:-40,pitch:9,s:.98,cx:100,cy:192},
  tl:[[.6,0,"Belt on the hips, hold the rail"],[1.8,1,"Sit straight down, 2 s"],[.3,1,"Chest up"],[1.1,0,"Stand tall"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t,glute:.2+.6*t}),
  pose(t){const J={};trunk(J,[lerp(-2,-8,t),lerp(110,62,t),0],lerp(3,12,t),3);legs(J,[0,24,20],18,[1,0,.5]);
    for(const z of [1,-1])grip(J,z>0?"L":"R",[46,108,22*z],[0,-1,.5*z]);return J},
  gear(P,J){const pc=J.pelvis,w=[pc[0],lerp(18,0,(J.pelvis[1]-62)/48)+2,0];return [capsule(P,add(pc,[0,0,-12]),add(pc,[0,0,12]),2.4,2.4,"metal"),capsule(P,pc,add(w,[0,8,0]),.8,.8,"metal"),...box(P,w[0]-7,w[0]+7,w[1]-2,w[1]+8,-7,7,"plate")]},
  floor(P){return [...flr(P,-60,70),...box(P,-24,24,0,15,10,34,"bench"),...box(P,-24,24,0,15,-34,-10,"bench"),...box(P,42,48,0,110,28,34,"bench"),...box(P,42,48,0,110,-34,-28,"bench"),...box(P,44,48,104,110,-34,34,"bench")]}},
sumo:{...EX.deadlift,
  pose(t){const J={};const al=40*(1-ss(.3,1,t)),g=hinge(J,lerp(22.5,80.6,t),lerp(7,2,ss(.45,1,t)),lerp(8,12,ss(.4,1,t)),al,13,{w:30,toe:35,pole:[.4,0,1],arm:[0,0,.2]});J.bar=mid2(g[0],g[1]);return J},
  hlFor:t=>({glute:.5+.5*t,thighL:.3+.6*(1-t),thighR:.3+.6*(1-t)})},
trap:{...EX.deadlift,
  pose(t){const J={};const al=45*(1-ss(.25,1,t)),g=hinge(J,lerp(26,86,t),lerp(4,0,t),lerp(1,1,t),al,29,{w:13,arm:[0,0,.1]});J.g=g;J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){const o=[],c=J.bar,hx=[[34,0],[17,-29],[-17,-29],[-34,0],[-17,29],[17,29]].map(p=>add(c,[p[0],0,p[1]]));
    for(let i=0;i<6;i++)o.push(capsule(P,hx[i],hx[(i+1)%6],1.4,1.4,"metal"));for(const g of J.g)o.push(capsule(P,add(g,[-7,0,0]),add(g,[7,0,0]),1.6,1.6,"metal"));
    for(const z of [1,-1]){o.push(capsule(P,add(c,[0,0,29*z]),add(c,[0,0,64*z]),1.4,1.4,"metal"));o.push(disc(P,add(c,[0,0,50*z]),[0,0,1],22.5,5.5,"plate"))}return o}},
kbDead:{...EX.deadlift,cam:{yaw:-48,pitch:9,s:1.0,cx:100,cy:190},
  pose(t){const J={};const al=48*(1-ss(.25,1,t)),g=hinge(J,lerp(26,72,t),lerp(6,2,ss(.45,1,t)),lerp(4,6,t),al,5,{w:22,toe:20,pole:[1,0,.5]});J.G=mid2(g[0],g[1]);return J},
  gear(P,J){return kettlebell(P,J.G,[])},floor(P){return flr(P)}},
rackPull:{...EX.deadlift,tl:[[.6,0,"Bar on the pins just below the knees"],[1.0,1,"Drive the hips through"],[.5,1,"Stand tall"],[1.2,0,"Lower to the pins"]],
  pose(t){return EX.deadlift.pose(lerp(.42,1,t))},
  floor(P){const J=EX.deadlift.pose(.42),y=J.bar[1]-2,x=J.bar[0];return [...box(P,-62,62,-2,0,-50,50,"plat"),...box(P,x-14,x-8,0,140,52,58,"bench"),...box(P,x-14,x-8,0,140,-58,-52,"bench"),...box(P,x-16,x+10,y-3,y,52,58,"bench"),...box(P,x-16,x+10,y-3,y,-58,-52,"bench")]}},
rdlOne:{...EX.rdl,cam:{yaw:-24,pitch:9,s:.92,cx:104,cy:190},
  tl:[[.6,0,"Stand on one leg, soft knee"],[1.9,1,"Hinge, back leg in line with the body"],[.4,1,"Hips square"],[1.3,0,"Stand back up"]],
  hlFor:t=>({thighR:.2+.7*t,glute:.4+.5*t}),
  pose(t){const J={},al=lerp(2,78,t);trunk(J,[lerp(-2,-8,t),lerp(92,88,t),0],al,al*.6);const AR=[0,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const d=mul(J.up,-1);J.knL=add(J.hpL,mul(d,44));J.anL=add(J.knL,mul(d,43));J.ftL=J.fwd;J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,[S[0]+3,Math.max(14,S[1]-62),16*z],[-1,0,.3*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},floor(P){return flr(P)}},
rdlB:{...EX.rdl,
  pose(t,v){const J=EX.rdl.pose(t,v),B=[-26,13,12];J.anL=B;J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,0,.2])[0];J.fpL=[add(B,[-3,1,0]),add(B,[10,-10,0])];return J}},
kbRdl:{...EX.rdl,
  pose(t){const J={};const g=hinge(J,lerp(76,30,t),lerp(2,13,t),lerp(8,9,t),lerp(2,68,t),5,{w:16});J.G=mid2(g[0],g[1]);return J},
  gear(P,J){return kettlebell(P,J.G,[])}},
floorPress:{...EX.benchDb,cam:{yaw:-40,pitch:20,s:.98,cx:96,cy:176,dy:1},
  pose(t){const J={};trunk(J,[22,12,0],-90,-96);legs(J,[54,9,18],8,[.2,1,.3]);const c=J.chest;J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,lerp3([S[0]+1,S[1]+58,17*z],[c[0]+10,32,34*z],t),[.3,-1,1.2*z]))}return J},
  floor(P){return [...flr(P,-80,90),...box(P,-76,86,0,1.6,-26,26,"mat")]}},
benchOne:{...EX.benchDb,hlFor:t=>({pecL:.3+.7*t,deltL:.5*t,upperL:.6*t}),
  pose(t){const J=EX.benchDb.pose(t),c=J.chest;J.g=[J.g[0]];grip(J,"R",[J.shR[0]+20,44,-15],[0,-1,-1]);return J}},
pulldownClose:{...EX.pulldown,
  pose(t,v){const J={};const lean=lerp(-10,-20,t);trunk(J,[-3,51,0],lean,lean*.6);legs(J,[34,9,16],8,[1,1,.15]);const S=J.shL,top=[J.chest[0]+8,S[1]+56],bot=[J.chest[0]+21,S[1]+4],one=v==="one";
    const g=[];for(const z of (one?[1]:[1,-1]))g.push(grip(J,z>0?"L":"R",[lerp(top[0],bot[0],t),lerp(top[1],bot[1],t),(one?14:7)*z],[.1,-1,.5*z]));
    if(one){grip(J,"R",add(J.knR,[0,8,0]),[0,-1,-1])}J.g=g;J.bar=one?g[0]:mid2(g[0],g[1]);return J},
  hlFor:(t,v)=>v==="one"?{latL:.25+.75*t,upperL:.4*t}:{latL:.25+.75*t,latR:.25+.75*t,upback:.5*t},
  gear(P,J,v){const o=[],b=J.bar,top=add(b,[0,9,0]);if(v==="one")o.push(capsule(P,add(b,[0,0,-5]),add(b,[0,0,5]),1.6,1.6,"metal"));else for(const g of J.g)o.push(capsule(P,top,g,1.5,1.5,"metal"));
    const cb=capsule(P,v==="one"?b:top,[4,164,0],.6,.6,"metal");cb.d=P(b).d-.5;o.push(cb);
    const k=J.knL,pad=box(P,k[0]-7,k[0]+5,k[1]+6.5,k[1]+13,-19,19,"pad");for(const f of pad)f.d=P(k).d+30;o.push(...pad);return o}},
pullAssist:{...EX.pullup,cam:{yaw:-35,pitch:6,s:.82,cx:100,cy:202},noShadow:0,
  pose(t){const J=EX.pullup.pose(t),pc=J.pelvis;for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[4,-44,0]);J["an"+k]=add(J["kn"+k],[-43,-2,0]);J["ft"+k]=[-1,0,0]}return J},
  gear(P,J){const o=EX.pullup.gear(P,J),K=J.knL;o.push(...box(P,K[0]-26,K[0]+6,K[1]-10,K[1]-5,-16,16,"pad"));o.push(capsule(P,[K[0]-10,K[1]-10,0],[K[0]-10,20,0],1.8,1.8,"metal"));return o},
  floor(P){return [...flr(P,-70,60),...EX.pullup.floor(P)]}},
rowKb:{...EX.rowDb,gear(P,J){return kettlebell(P,add(J.G,[0,2,0]),[])}},
renegade:{cam:{yaw:-22,pitch:14,s:.98,cx:104,cy:178},
  tl:[[.5,0,"High plank on the dumbbells, feet wide"],[1.0,1,"Row one to the hip, hips square"],[.3,1,"Pause"],[1.0,0,"Lower it back down"]],
  hlFor:t=>({latL:.3+.7*t,abs:.6,upperL:.3*t}),
  pose(t){const J={},A=[-60,13,16],b=rad(25),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,65,57);
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],16*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])]}
    const hx=A[0]+133*Math.cos(b)+2;J.gR=grip(J,"R",[hx,12,24*-1],[-1,.2,-.9]);J.gL=grip(J,"L",lerp3([hx,12,24],add(add(J.pelvis,mul(J.up,24)),add(mul(J.fwd,12),[0,0,22])),t),[-.4,1,.4]);return J},
  gear(P,J){const o=[];dumbbell(P,J.gR,[1,0,0],o);dumbbell(P,J.gL,[1,0,0],o);return o},floor(P){return flr(P,-80,80)}},
legPressOne:{...EX.legPress,hlFor:t=>({thighR:.3+.7*t,glute:.2+.6*t}),
  pose(t){const J=EX.legPress.pose(t);J.knL=add(J.hpL,[26,30,6]);J.anL=add(J.knL,[18,-38,4]);J.ftL=[1,0,0];return J}},
legExtOne:{...EX.legExt,hlFor:t=>({thighR:.3+.7*t}),
  pose(t){const J=EX.legExt.pose(t),K=J.knL,a=rad(8);J.anL=add(K,[43*Math.sin(a),-43*Math.cos(a),0]);J.ftL=[Math.cos(a),Math.sin(a),0];return J}},
thrustOne:{...EX.thrust,hlFor:t=>({glute:.3+.7*t,thighR:.35*t}),
  pose(t){const J=EX.thrust.pose(t),d=norm(sub(J.knR,J.hpR));J.knL=add(J.hpL,mul(d,44));J.anL=add(J.knL,mul(d,43));J.ftL=norm([-d[1],d[0],0]);return J}},
benchSmith:{...EX.bench,floor(P){const a=EX.bench.pose(0).bar,b=EX.bench.pose(1).bar,x=(a[0]+b[0])/2;return [...FLAT(P),...box(P,x-3,x+3,0,175,58,64,"bench"),...box(P,x-3,x+3,0,175,-64,-58,"bench")]}},
inclineSmith:{...EX.incline,floor(P,J,v){const a=EX.incline.pose(0,"bb").bar,b=EX.incline.pose(1,"bb").bar,x=(a[0]+b[0])/2;return [...EX.incline.floor(P,J,v),...box(P,x-3,x+3,0,175,58,64,"bench"),...box(P,x-3,x+3,0,175,-64,-58,"bench")]}},
decline:{...EX.bench,cam:{yaw:-60,pitch:20,s:.9,cx:98,cy:166,dy:1},
  pose(t){const J={};trunk(J,[20,64,0],-104,-114);for(const z of [1,-1]){const k=z>0?"L":"R";J["an"+k]=[58,46,13*z];J["ft"+k]=[1,.3,0];J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,[.3,1,0])[0]}
    const c=J.chest,top=[J.shL[0]+2,J.shL[1]+60],bot=[c[0]+15,c[1]+15.5],e=Math.pow(t,.85);const g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(top[0],bot[0],e),lerp(top[1],bot[1],t),40*z],[.7,-1,1.3*z]));J.bar=mid2(g[0],g[1]);return J},
  floor(P){const u=norm([1,.25,0]),n=[-u[1],u[0],0];return [...flr(P,-80,80),...obox(P,[0,46,0],u,n,[0,0,1],58,3,13,"pad"),...box(P,-40,-34,0,36,-9,9,"bench"),...box(P,36,42,0,52,-9,9,"bench"),...box(P,54,64,40,48,-16,16,"pad")]}},
pushPress:{...EX.ohp,tl:[[.6,0,"Bar on the shoulders"],[.35,.1,"Dip the knees"],[.5,1,"Drive with the legs and press"],[.4,1,"Lock out"],[1.4,0,"Lower to the shoulders"]],
  hlFor:t=>({deltL:.4+.6*t,deltR:.4+.6*t,upperL:.6*t,upperR:.6*t,thighL:.6*(t<.3?1:0),thighR:.6*(t<.3?1:0)}),
  pose(t){const d=t<.1?t/.1:Math.max(0,1-(t-.1)/.15),pr=Math.max(0,(t-.1)/.9),J=EX.ohp.pose(pr);xform(J,v=>v,[0,-9*d,0]);legs(J,[0,9,14],8,[1,0,.3]);return J}},
curtsy:{...EX.lunge,
  pose(t){const J={};trunk(J,[lerp(-2,-6,t),lerp(88,54,t),0],lerp(3,10,t),0);
    const A=[20,9,-6];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,.4,0])[0];
    const B=[-34,17,-30];J.anL=B;J.ftL=norm([1,-.5,.3]);J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,-1.5,0])[0];handsOnHips(J);return J}},
curlSeated:{...EX.curl,
  pose(t,v){const J={};trunk(J,[-8,52,0],2,2);legs(J,[36,9,16],8,[1,1,.15]);const ph=rad(lerp(12,135,t)),d=[Math.sin(ph),-Math.cos(ph),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",E=add(J["sh"+k],[3,-31,3*z]),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}J.d=d;return J},
  floor(P){return [...flr(P),...box(P,-28,22,40,46,-15,15,"pad"),...box(P,-14,8,0,40,-12,12,"bench")]}},
zercher:{...EX.frontSquat,
  pose(t){const J={};trunk(J,[lerp(-3,-14,t),lerp(95,42,t),0],lerp(4,24,t),lerp(2,10,t));legs(J,[0,9,16],18,[1,0,.45]);
    for(const z of [1,-1]){const k=z>0?"L":"R",Wt=add(add(J.chest,mul(J.fwd,17)),add(mul(J.up,-2),[0,0,5*z]));const [E,W]=ik(J["sh"+k],Wt,L.upper,L.fore,add(mul(J.up,-1),add(mul(J.fwd,.8),[0,0,.3*z])));J["el"+k]=E;J["wr"+k]=W}
    J.bar=add(mid2(J.elL,J.elR),[0,-1,0]);return J}},
gobletKb:{...EX.goblet,gear(P,J){return kettlebell(P,add(J.G,[0,4,0]),[])}},
sumoDb:{...EX.goblet,
  pose(t){const J={};trunk(J,[lerp(-2,-7,t),lerp(95,52,t),0],lerp(4,14,t),4);legs(J,[0,9,30],35,[.4,0,1]);const S0=mid2(J.shL,J.shR);J.G=[S0[0]+5,S0[1]-60,0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,4*z]),[-1,0,.2*z]);return J},
  gear(P,J){return dumbbell(P,add(J.G,[0,-6,0]),[0,1,0],[])}},
plateRaise:{...EX.frontRaise,
  pose(t){const J={};stand(J,3);const S0=mid2(J.shL,J.shR),d=norm(lerp3([.12,-1,0],[1,.05,0],t)),C=add(S0,mul(d,60));J.C=C;for(const z of [1,-1])grip(J,z>0?"L":"R",add(C,[0,0,11*z]),[0,-.3,1*z]);return J},
  gear(P,J){return [disc(P,J.C,[1,0,0],17,3,"plate")]}},
boxSquatBw:{...EX.bwSquat,pose(t){return EX.bwSquat.pose(t*.86)},floor(P){return [...flr(P),...box(P,-48,-10,0,38,-20,20,"pad")]}},
cableFlyLow:{...EX.cableFly,tl:[[.6,0,"Hands low and wide"],[1.1,1,"Scoop up and together"],[.4,1,"Squeeze the upper chest"],[1.7,0,"Lower slowly"]],
  pose(t){const J={};stand(J,6,4);J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([-.05,-.7,1],[.85,.3,-.25],t));J.g.push(grip(J,k,add(S,[55*d[0],55*d[1],55*d[2]*z]),[-.3,-.5,.8*z]))}return J},
  gear(P,J){const o=[];for(const [i,g] of J.g.entries()){const z=i?-1:1;o.push(ball(P,g,2.6,"metal"));const c=capsule(P,g,[-10,14,70*z],.6,.6,"metal");c.d=P(g).d-.2;o.push(c)}return o}},
ohExtCable:{...EX.ohExt,
  gear(P,J){const o=[],r=J.G;for(const g of J.g)o.push(capsule(P,add(r,[-4,-6,0]),g,1.5,1.5,"metal"));const c=capsule(P,add(r,[-4,-6,0]),[-62,150,0],.6,.6,"metal");c.d=P(r).d-.3;o.push(c);return o},
  floor(P){return [...flr(P,-80,60),...box(P,-72,-62,0,190,-7,7,"bench")]}}
});
//after: machines and remaining gym moves
const SEATED=(J,lean)=>{trunk(J,[-4,52,0],lean||0,lean||0);legs(J,[38,9,16],8,[1,1,.15])};
const PADS=(P,back)=>[...flr(P,-60,80),...box(P,-24,22,40,46,-15,15,"pad"),...box(P,-12,8,0,40,-10,10,"bench"),...(back?box(P,-30,-24,46,124,-13,13,"pad"):[])];
const cab=(P,a,b,o)=>{const c=capsule(P,a,b,.6,.6,"metal");c.d=P(a).d-.3;o.push(c);return o};
Object.assign(EX,{
chestRow:{cam:{yaw:-40,pitch:12,s:.95,cx:96,cy:186},
  tl:[[.5,0,"Chest on the pad, arms long"],[1.0,1,"Row the elbows back"],[.4,1,"Squeeze the shoulder blades"],[1.6,0,"Lower slowly"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.3+.7*t}),
  pose(t){const J={};trunk(J,[-16,76,0],50,40);legs(J,[-40,9,14],8,[1,0,.3]);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,lerp3([S[0]+2,S[1]-62,20*z],add(add(J.mid,mul(J.fwd,8)),[0,0,22*z]),t),[-.4,1,.3*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[1,0,0],o);return o},
  floor(P,J){const c=add(add(J.pelvis,mul(J.up,32)),mul(J.fwd,17));return [...flr(P,-70,80),...obox(P,c,J.up,mul(J.fwd,-1),[0,0,1],28,3,14,"pad"),...box(P,-6,2,0,c[1]-10,-4,4,"bench"),...box(P,-30,40,0,3,-14,14,"bench")]}},
sealRow:{cam:{yaw:-34,pitch:12,s:.9,cx:100,cy:186},
  tl:[[.5,0,"Lie on the bench, arms hanging"],[1.0,1,"Pull the bar to the bench"],[.4,1,"Squeeze"],[1.6,0,"Lower all the way"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.3+.7*t}),
  pose(t){const J={};trunk(J,[-20,82,0],90,100);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[-44,0,0]);J["an"+k]=add(J["kn"+k],[-43,0,0]);J["ft"+k]=[-.2,-1,0]}
    const S=J.shL,g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(S[0]+2,S[0]-12,t),lerp(S[1]-62,64,t),26*z],[-1,.3,.4*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J){return barbell(P,J.bar,[])},
  floor(P){return [...flr(P,-110,80),...box(P,-100,48,64,70,-13,13,"pad"),...box(P,-90,-84,0,64,-9,9,"bench"),...box(P,34,40,0,64,-9,9,"bench")]}},
tbar:{cam:{yaw:-36,pitch:10,s:.86,cx:96,cy:188},
  tl:[[.5,0,"Hinge over the bar, back flat"],[1.0,1,"Row the handle to the chest"],[.4,1,"Squeeze"],[1.6,0,"Lower slowly"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.3+.7*t}),
  pose(t){const J={};trunk(J,[-24,84,0],52,36);legs(J,[0,9,17],10,[1,0,.35]);const S=J.shL,top=add(add(J.pelvis,mul(J.up,32)),mul(J.fwd,15)),g=[];
    for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[lerp(S[0]+4,top[0],t),lerp(S[1]-62,top[1],t),6*z],[-1,.4,.3*z]));J.h=mid2(g[0],g[1]);return J},
  gear(P,J){const o=[],h=J.h,pv=[-92,3,0],d=norm(sub(h,pv)),end=add(h,mul(d,14));for(let i=0;i<8;i++)o.push(capsule(P,lerp3(pv,end,i/8),lerp3(pv,end,(i+1)/8),1.6,1.6,"metal"));
    o.push(disc(P,add(h,mul(d,8)),d,20,5,"plate"));o.push(capsule(P,add(h,[0,0,-7]),add(h,[0,0,7]),1.6,1.6,"metal"));return o},
  floor(P){return box(P,-100,62,-2,0,-50,50,"plat")}},
pecDeck:{cam:{yaw:-64,pitch:8,s:.92,cx:100,cy:190},
  tl:[[.5,0,"Elbows at shoulder height on the pads"],[1.1,1,"Bring the pads together"],[.4,1,"Squeeze the chest"],[1.7,0,"Open slowly"]],
  hlFor:(t,v)=>v==="rev"?{deltL:.3+.7*t,deltR:.3+.7*t,upback:.3+.7*t}:{pecL:.3+.7*t,pecR:.3+.7*t},
  pose(t,v){const J={};SEATED(J,0);J.pads=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];if(v==="rev"){const ps=rad(lerp(8,86,t));J["gp"+k]=grip(J,k,add(S,[60*Math.cos(ps),-3,60*Math.sin(ps)*z]),[0,-1,.3*z])}
      else{const ps=rad(lerp(0,78,t)),ua=[Math.sin(ps),0,Math.cos(ps)*z],E=add(S,mul(ua,31));J["el"+k]=E;J["wr"+k]=add(E,[0,27,0]);J.pads.push([E,J["wr"+k]])}}return J},
  gear(P,J,v){const o=[];if(v==="rev"){for(const k of ["L","R"])o.push(capsule(P,add(J["gp"+k],[0,-6,0]),add(J["gp"+k],[0,6,0]),1.8,1.8,"metal"));return o}
    for(const [E,W] of J.pads){const c=capsule(P,add(E,[2,2,0]),add(W,[2,0,0]),4.4,4.4,"pad");c.d=P(E).d-.05;o.push(c)}return o},
  floor(P,J,v){const o=PADS(P,v!=="rev");if(v==="rev"){const c=add(J.chest,mul(J.fwd,18));o.push(...box(P,c[0]-3,c[0]+3,60,c[1]+10,-13,13,"pad"))}o.push(...box(P,-40,-34,0,170,-4,4,"bench"));return o}},
chestPress:{cam:{yaw:-52,pitch:8,s:.92,cx:100,cy:190},
  tl:[[.5,0,"Handles at chest height"],[1.0,1,"Press forward"],[.3,1,"Soft elbows"],[1.6,0,"Return slowly"]],
  hlFor:t=>({pecL:.3+.7*t,pecR:.3+.7*t,upperL:.5*t,upperR:.5*t}),
  pose(t,v){const J={};SEATED(J,-6);const S0=mid2(J.shL,J.shR),inc=v==="inc",end=inc?add(S0,[48,30,0]):add(S0,[56,-6,0]),st=inc?add(S0,[24,4,0]):add(J.chest,[26,-6,0]);J.g=[];
    for(const z of [1,-1])J.g.push(grip(J,z>0?"L":"R",add(lerp3(st,end,t),[0,0,24*z]),[0,-1,1.1*z]));return J},
  gear(P,J){const o=[];for(const g of J.g){o.push(capsule(P,add(g,[0,-6,0]),add(g,[0,6,0]),1.8,1.8,"metal"));o.push(capsule(P,add(g,[0,6,0]),[-20,g[1]+46,g[2]*1.3],1.6,1.6,"metal"))}return o},
  floor(P){return [...PADS(P,true),...box(P,-40,-32,0,190,-30,30,"bench")]}},
svend:{cam:{yaw:-40,pitch:8,s:.95,cx:96,cy:190},
  tl:[[.5,0,"Squeeze the plate at the chest"],[1.0,1,"Press it straight out"],[.4,1,"Keep squeezing"],[1.3,0,"Bring it back in"]],
  hlFor:()=>({pecL:.8,pecR:.8}),
  pose(t){const J={};stand(J,3);const S0=mid2(J.shL,J.shR);J.C=lerp3(add(J.chest,add(mul(J.fwd,24),[0,-4,0])),add(S0,[56,-6,0]),t);for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.C,[0,0,5*z]),[0,-1,1*z]);return J},
  gear(P,J){return [disc(P,J.C,[0,0,1],15,3,"plate")]},floor(P){return flr(P)}},
straightArm:{cam:{yaw:-36,pitch:8,s:.86,cx:92,cy:192},
  tl:[[.5,0,"Hinge slightly, arms straight"],[1.0,1,"Sweep the bar down to the thighs"],[.4,1,"Squeeze the lats"],[1.5,0,"Let the arms rise slowly"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t}),
  pose(t,v){const J={};if(v==="db"){trunk(J,[22,55,0],-84,-100);legs(J,[60,9,26],12,[.3,1,.4]);const S0=mid2(J.shL,J.shR),b=rad(lerp(100,0,t)),G=add(S0,[-62*Math.sin(b),62*Math.cos(b),0]);J.G=G;
      for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,0,5*z]),[0,0,1*z]);J.d=norm([-Math.sin(b),Math.cos(b),0]);return J}
    stand(J,24,14);const S0=mid2(J.shL,J.shR),a=rad(lerp(52,-72,t)),G=add(S0,[62*Math.cos(a),62*Math.sin(a),0]);J.bar=G;for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,0,18*z]),[0,1,0]);return J},
  gear(P,J,v){if(v==="db")return dumbbell(P,add(J.G,mul(J.d,4)),J.d,[]);const o=[capsule(P,add(J.bar,[0,0,-24]),add(J.bar,[0,0,24]),1.4,1.4,"metal")];return cab(P,J.bar,[54,182,0],o)},
  floor(P,J,v){return v==="db"?[...flr(P,-80,80),...box(P,-50,-44,0,38,-9,9,"bench"),...box(P,36,42,0,38,-9,9,"bench"),...box(P,-58,48,38,44,-13,13,"pad")]:[...flr(P,-60,80),...box(P,58,68,0,190,-7,7,"bench"),...box(P,48,68,182,188,-3,3,"bench")]}},
machineRow:{cam:{yaw:-40,pitch:8,s:.9,cx:96,cy:190},
  tl:[[.5,0,"Chest on the pad, arms long"],[1.0,1,"Row the elbows back"],[.4,1,"Squeeze"],[1.6,0,"Return slowly"]],
  hlFor:t=>({latL:.3+.7*t,latR:.3+.7*t,upback:.3+.7*t}),
  pose(t,v){const J={};SEATED(J,6);const S0=mid2(J.shL,J.shR),hi=v==="high",st=hi?add(S0,[44,40,0]):add(S0,[58,-6,0]),en=hi?add(S0,[18,0,0]):add(S0,[18,-16,0]);J.g=[];
    for(const z of [1,-1])J.g.push(grip(J,z>0?"L":"R",add(lerp3(st,en,t),[0,0,(hi?26:18)*z]),[-1,.2,.6*z]));return J},
  gear(P,J){const o=[];for(const g of J.g){o.push(capsule(P,add(g,[0,-6,0]),add(g,[0,6,0]),1.8,1.8,"metal"));o.push(capsule(P,add(g,[0,6,0]),[70,g[1]+40,g[2]],1.6,1.6,"metal"))}return o},
  floor(P,J){const c=add(J.chest,mul(J.fwd,19));return [...PADS(P,false),...box(P,c[0]-3,c[0]+3,60,c[1]+12,-13,13,"pad"),...box(P,66,74,0,190,-26,26,"bench")]}},
cableRowOne:{...EX.cableRow,hlFor:t=>({latL:.3+.7*t,upback:.5*t}),
  pose(t){const J=EX.cableRow.pose(t);J.h=J.g[0];grip(J,"R",add(J.knR,[-8,9,0]),[0,-1,-1]);return J},
  gear(P,J){const o=[capsule(P,add(J.h,[0,-5,0]),add(J.h,[0,5,0]),1.8,1.8,"metal")];return cab(P,J.h,[66,18,0],o)}},
backExt:{cam:{yaw:-30,pitch:10,s:.9,cx:96,cy:188},
  tl:[[.5,0,"Hips on the pad, body straight"],[1.6,1,"Hinge down slowly"],[.3,1,"Flat back"],[1.1,0,"Lift back to a straight line"]],
  hlFor:t=>({lowback:.4+.6*(1-t),glute:.3+.5*(1-t),thighL:.3,thighR:.3}),
  pose(t){const J={},A=[-44,20,0],d=[Math.cos(rad(42)),Math.sin(rad(42)),0],H=add(A,mul(d,87)),al=lerp(48,150,t);trunk(J,H,al,al+10);
    for(const z of [1,-1]){const k=z>0?"L":"R",Hk=J["hp"+k];J["kn"+k]=add(Hk,mul(d,-44));J["an"+k]=add(J["kn"+k],mul(d,-43));J["ft"+k]=[-.3,-1,0];grip(J,k,add(J["sh"+(z>0?"R":"L")],mul(J.fwd,12)),[0,-1,.6*z])}return J},
  gear(){return[]},
  floor(P){const d=[Math.cos(rad(42)),Math.sin(rad(42)),0],n=[-d[1],d[0],0],c=add(add([-44,20,0],mul(d,70)),mul(n,-12));
    return [...flr(P,-90,80),...obox(P,c,d,n,[0,0,1],15,3,16,"pad"),...box(P,-58,-50,0,30,-18,18,"bench"),...box(P,10,18,0,c[1]-8,-6,6,"bench"),...box(P,-62,20,0,4,-18,18,"bench")]}},
lyingCurl:{cam:{yaw:-30,pitch:12,s:.92,cx:104,cy:182},
  tl:[[.5,0,"Hips down on the pad"],[1.0,1,"Curl the heels up"],[.4,1,"Squeeze the hamstrings"],[1.7,0,"Lower slowly, 2 s"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t}),
  pose(t,v){const J={};trunk(J,[-14,70,0],90,100);J.K=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k],K=add(H,[-44,-1,0]),ph=rad((v==="one"&&z<0)?178:lerp(178,88,t)),A=add(K,[43*Math.cos(ph),43*Math.sin(ph),0]);J["kn"+k]=K;J["an"+k]=A;J["ft"+k]=norm([Math.cos(ph+1.57),Math.sin(ph+1.57),0]);J.K.push([K,A,ph])}
    for(const z of [1,-1])grip(J,z>0?"L":"R",[J.shL[0]+20,56,20*z],[0,-1,.4*z]);return J},
  gear(P,J){const o=[],[K,A,ph]=J.K[0],r=add(A,[6*Math.cos(ph+1.57),6*Math.sin(ph+1.57),0]);o.push(capsule(P,add(r,[0,0,-15]),add(r,[0,0,15]),4.5,4.5,"pad"));
    for(const z of [1,-1])o.push(capsule(P,[K[0],K[1],22*z],add(r,[0,0,17*z]),1.8,1.8,"metal"));return o},
  floor(P){return [...flr(P,-110,80),...box(P,-58,40,52,58,-15,15,"pad"),...box(P,-50,-44,0,52,-8,8,"bench"),...box(P,26,32,0,52,-8,8,"bench")]}},
slideCurl:{cam:{yaw:-38,pitch:16,s:1.0,cx:104,cy:178,dy:1},
  tl:[[.5,0,"Hips up, heels on the sliders"],[1.6,1,"Slide the heels away slowly"],[.3,1,"Hips stay up"],[1.2,0,"Curl them back in"]],
  hlFor:t=>({thighL:.4+.6*t,thighR:.4+.6*t,glute:.4}),
  pose(t,v){const J={},C=[-40,15,0],ph=lerp(-22,-6,t),pc=add(C,[50*Math.cos(rad(ph)),-50*Math.sin(rad(ph)),0]),a=ph-90;trunk(J,pc,a,a-6);
    const ay=v==="ball"?40:9;legs(J,[lerp(28,70,t),ay,14],4,[.3,1,.2]);for(const k of ["L","R"])J["ft"+k]=norm([.3,1,0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];reach(J,k,[1,(5-S[1])/60,.18*z],[0,1,0])}return J},
  gear(P,J,v){if(v==="ball")return [ball(P,[J.anL[0]+4,30,0],30,"mat")];return [disc(P,add(J.anL,[2,-8,0]),[0,1,0],6,1.5,"metal"),disc(P,add(J.anR,[2,-8,0]),[0,1,0],6,1.5,"metal")]},
  floor(P){return [...flr(P,-80,110),...box(P,-76,40,0,1.6,-26,26,"mat")]}},
kickback:{cam:{yaw:-20,pitch:10,s:.95,cx:100,cy:188},
  tl:[[.5,0,"Hinge, upper arm along the body"],[.9,1,"Straighten the elbow back"],[.5,1,"Squeeze the triceps"],[1.3,0,"Bend back down slowly"]],
  hlFor:t=>({upperL:.3+.7*t}),
  pose(t,v){const J={};trunk(J,[-22,86,0],62,44);legs(J,[0,9,15],8,[1,0,.3]);const ua=norm(add(mul(J.up,-1),[0,-.15,0])),E=add(J.shL,mul(ua,31)),a=rad(lerp(0,1,t)),d=norm(lerp3([0,-1,0],ua,t));
    J.elL=E;J.wrL=add(E,mul(d,27));J.G=add(J.wrL,mul(d,6));J.d=d;grip(J,"R",add(J.knR,[2,8,-4]),[-1,0,-.3]);return J},
  gear(P,J,v){const o=[];if(v==="cable"){o.push(ball(P,J.G,2.6,"metal"));return cab(P,J.G,[70,12,10],o)}return dumbbell(P,J.G,[1,0,0],o)},
  floor(P,J,v){return v==="cable"?[...flr(P,-60,90),...box(P,70,80,0,190,4,16,"bench")]:flr(P)}},
cableKick:{cam:{yaw:-12,pitch:10,s:.9,cx:100,cy:190},
  tl:[[.5,0,"Hold the frame, hips square"],[1.0,1,"Kick the leg straight back"],[.5,1,"Squeeze the glute"],[1.2,0,"Return slowly"]],
  hlFor:t=>({glute:.3+.7*t}),
  pose(t){const J={};trunk(J,[-4,92,0],24,14);const AR=[2,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const th=rad(lerp(6,-42,t)),k2=rad(lerp(-6,-40,t));J.knL=add(J.hpL,[44*Math.sin(th),-44*Math.cos(th),2]);J.anL=add(J.knL,[43*Math.sin(k2),-43*Math.cos(k2),0]);J.ftL=norm([Math.cos(k2),Math.sin(k2),0]);
    for(const z of [1,-1])grip(J,z>0?"L":"R",[46,112,10*z],[0,-1,.5*z]);return J},
  gear(P,J){return cab(P,J.anL,[52,10,10],[])},
  floor(P){return [...flr(P,-70,80),...box(P,50,60,0,190,-14,14,"bench")]}},
abductor:{cam:{yaw:-70,pitch:12,s:.95,cx:100,cy:186},
  tl:[[.5,0,"Back on the pad, pads on the knees"],[1.0,1,"Push the knees out"],[.5,1,"Squeeze"],[1.3,0,"Return slowly"]],
  hlFor:(t,v)=>v==="add"?{thighL:.3+.7*(1-t),thighR:.3+.7*(1-t)}:{glute:.3+.7*t},
  pose(t,v){const J={};trunk(J,[-4,52,0],-12,-8);const s=v==="add"?lerp(.75,.1,t):lerp(.1,.75,t);
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k],K=add(H,mul(norm([1,0,s*z]),44));J["kn"+k]=K;J["an"+k]=add(K,[4,-40,4*z]);J["ft"+k]=[1,0,.2*z]}
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.pelvis,[4,0,27*z]),[-1,0,.6*z]);return J},
  gear(P,J,v){const o=[];for(const z of [1,-1]){const K=J["kn"+(z>0?"L":"R")],off=(v==="add"?-7:7)*z;o.push(capsule(P,add(K,[0,-14,off]),add(K,[0,8,off]),4.2,4.2,"pad"))}return o},
  floor(P,J){return [...flr(P,-60,80),...box(P,-24,40,42,48,-15,15,"pad"),...box(P,-20,30,0,42,-8,8,"bench"),...obox(P,add(add(J.pelvis,mul(J.up,28)),mul(J.back,16)),J.up,J.fwd,[0,0,1],25,3,14,"pad")]}},
nordic:{cam:{yaw:-28,pitch:10,s:.95,cx:96,cy:186},
  tl:[[.5,0,"Kneel tall, ankles anchored"],[2.2,1,"Lower forward as slowly as you can"],[.4,1,"Catch yourself"],[1.2,0,"Push back up and reset"]],
  hlFor:t=>({thighL:.4+.6*t,thighR:.4+.6*t,glute:.3}),
  pose(t){const J={},th=rad(lerp(0,64,t)),K=[0,7,0],pc=add(K,[44*Math.sin(th),44*Math.cos(th),0]);trunk(J,pc,th*180/Math.PI,th*180/Math.PI-6);
    for(const z of [1,-1]){const k=z>0?"L":"R";J["kn"+k]=[0,7,11*z];J["an"+k]=[-42,8,11*z];J["ft"+k]=[-1,0,0];const S=J["sh"+k];grip(J,k,add(S,[40,-30-14*t,6*z]),[0,-1,.5*z])}return J},
  gear(P){return [capsule(P,[-40,15,-16],[-40,15,16],4,4,"pad")]},
  floor(P){return [...flr(P,-70,100),...box(P,-56,40,0,2.5,-22,22,"pad")]}},
goodMorning:{cam:{yaw:-40,pitch:9,s:.98,cx:100,cy:190},
  tl:[[.6,0,"Soft knees, brace"],[1.8,1,"Push the hips back, flat back"],[.3,1,"Feel the hamstrings"],[1.2,0,"Drive the hips forward"]],
  hlFor:t=>({thighL:.2+.7*t,thighR:.2+.7*t,lowback:.3+.4*t,glute:.3+.5*t}),
  pose(t,v){const J={},al=lerp(2,72,t);trunk(J,[lerp(-1,-24,t),lerp(95,90,t),0],al,al*.6);legs(J,[0,9,15],10,[1,0,.3]);
    if(v==="bw"){handsOnHips(J);return J}const bar=add(add(J.chest,mul(J.back,7.5)),mul(J.up,1));J.bar=bar;
    for(const z of [1,-1]){const k=z>0?"L":"R";const [E,W]=ik(J["sh"+k],add(bar,[0,0,40*z]),L.upper,L.fore,add(J.back,mul(J.up,-1.1)));J["el"+k]=E;J["wr"+k]=W}return J},
  gear(P,J,v){return v==="bw"?[]:barbell(P,J.bar,[])},floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
uprightRow:{cam:{yaw:-48,pitch:8,s:.95,cx:100,cy:190},
  tl:[[.5,0,"Bar at the thighs, hands shoulder-width"],[1.0,1,"Lead with the elbows to chest height"],[.4,1,"Elbows above the hands"],[1.5,0,"Lower slowly"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t,trapL:.3+.5*t,trapR:.3+.5*t}),
  pose(t){const J={};stand(J,3);const S0=mid2(J.shL,J.shR),g=[];for(const z of [1,-1])g.push(grip(J,z>0?"L":"R",[S0[0]+lerp(9,15,t),lerp(S0[1]-62,S0[1]-18,t),14*z],[0,1,1*z]));J.bar=mid2(g[0],g[1]);return J},
  gear(P,J,v){if(v==="cable"){const o=[capsule(P,add(J.bar,[0,0,-20]),add(J.bar,[0,0,20]),1.4,1.4,"metal")];return cab(P,J.bar,[46,8,0],o)}return barbell(P,J.bar,[],17)},
  floor(P,J,v){return v==="cable"?[...flr(P,-60,70),...box(P,46,56,0,190,-7,7,"bench")]:box(P,-62,62,-2,0,-50,50,"plat")}},
calfSeated:{cam:{yaw:-40,pitch:10,s:1.0,cx:96,cy:186},
  tl:[[.5,0,"Pad on the knees, balls of the feet on the block"],[.9,1,"Rise up high"],[.6,1,"Pause"],[1.4,0,"Lower for a stretch"]],
  hlFor:t=>({shinL:.3+.7*t,shinR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-6,52,0],4,4);const h=lerp(-3,6,t);for(const z of [1,-1]){const k=z>0?"L":"R",A=[34,17+h,14*z];J["an"+k]=A;J["ft"+k]=norm([1,lerp(.25,-.4,t),0]);J["kn"+k]=ik(J["hp"+k],A,L.thigh,L.shin,[1,1,.1*z])[0]}
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J["kn"+(z>0?"L":"R")],[-4,10,0]),[0,-1,.5*z]);return J},
  gear(P,J){return [capsule(P,add(J.knL,[-2,8,8]),add(J.knR,[-2,8,-8]),4,4,"pad")]},
  floor(P){return [...flr(P,-60,80),...box(P,-28,22,40,46,-15,15,"pad"),...box(P,-14,8,0,40,-12,12,"bench"),...box(P,36,52,0,8,-22,22,"bench")]}},
concCurl:{cam:{yaw:-48,pitch:12,s:1.0,cx:100,cy:186},
  tl:[[.5,0,"Elbow braced on the inner thigh"],[1.0,1,"Curl up"],[.5,1,"Squeeze"],[1.6,0,"Lower slowly, 2 s"]],
  hlFor:t=>({upperL:.3+.7*t}),
  pose(t){const J={};trunk(J,[-6,52,0],32,40);legs(J,[34,9,24],16,[1,1,.4]);const E=add(J.knL,[-12,10,-8]),ph=rad(lerp(8,140,t)),d=[Math.sin(ph)*.9,-Math.cos(ph),-.25];J.elL=E;J.wrL=add(E,mul(norm(d),27));J.G=add(J.wrL,mul(norm(d),6));
    grip(J,"R",add(J.knR,[-2,9,0]),[0,-1,-1]);return J},
  gear(P,J){return dumbbell(P,J.G,[0,0,1],[])},floor(P){return [...flr(P),...box(P,-28,22,40,46,-15,15,"pad"),...box(P,-14,8,0,40,-12,12,"bench")]}},
inclineCurl:{cam:{yaw:-40,pitch:12,s:.95,cx:100,cy:184},
  tl:[[.5,0,"Arms hanging straight down"],[1.1,1,"Curl without moving the elbows"],[.4,1,"Squeeze"],[1.8,0,"Lower all the way"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t){const J={};trunk(J,[0,50,0],-48,-30);legs(J,[42,9,22],10,[.3,1,.3]);const ph=rad(lerp(4,125,t)),d=[Math.sin(ph),-Math.cos(ph),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",E=add(J["sh"+k],[-3,-31,3*z]),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o},
  floor(P,J){return [...flr(P,-70,70),...box(P,-14,18,38,44,-14,14,"pad"),...box(P,-3,3,0,38,-4,4,"bench"),...box(P,-36,24,0,3,-14,14,"bench"),...obox(P,add(add(J.pelvis,mul(J.up,30)),mul(J.back,17)),J.up,J.fwd,[0,0,1],31,3,13,"pad")]}},
landmine:{cam:{yaw:-36,pitch:10,s:.82,cx:76,cy:190},
  tl:[[.5,0,"Bar end at the shoulder"],[1.0,1,"Press up and forward"],[.4,1,"Reach long"],[1.4,0,"Lower to the shoulder"]],
  hlFor:t=>({deltL:.3+.7*t,pecL:.3+.5*t,upperL:.5*t}),
  pose(t){const J={};trunk(J,[-2,88,0],8,6);const A=[18,9,-12];J.anR=A;J.ftR=toe(6,-1);J.knR=ik(J.hpR,A,L.thigh,L.shin,[1,0,0])[0];const B=[-30,12,12];J.anL=B;J.knL=ik(J.hpL,B,L.thigh,L.shin,[1,0,.2])[0];J.fpL=[add(B,[-3,1,0]),add(B,[10,-9,0])];
    const pv=[130,3,0],th=rad(lerp(126,114,t)),E=add(pv,[185*Math.cos(th),185*Math.sin(th),8]);J.E=E;J.pv=pv;grip(J,"L",E,[0,-1,1]);handsOnHips(J);grip(J,"L",E,[0,-1,1]);return J},
  gear(P,J){const o=[],d=norm(sub(J.E,J.pv));for(let i=0;i<10;i++)o.push(capsule(P,lerp3(J.pv,add(J.E,mul(d,4)),i/10),lerp3(J.pv,add(J.E,mul(d,4)),(i+1)/10),1.6,1.6,"metal"));o.push(disc(P,sub(J.E,mul(d,14)),d,18,5,"plate"));return o},
  floor(P){return box(P,-50,140,-2,0,-40,40,"plat")}},
curlCable:{...EX.curl,
  gear(P,J,v){const o=[],c=mid2(J.g[0],J.g[1]);if(v==="rope"){const top=add(c,[0,-6,0]);for(const g of J.g)o.push(capsule(P,top,g,1.5,1.5,"metal"));return cab(P,top,[60,8,0],o)}
    o.push(capsule(P,add(c,[0,0,-20]),add(c,[0,0,20]),1.4,1.4,"metal"));return cab(P,c,[60,8,0],o)},
  pose(t,v){const J=EX.curl.pose(t,v==="rope"?"hammer":"bb");if(v==="rope"){J.g=J.g.map((g,i)=>add(g,[0,0,i?6:-6]))}return J},
  floor(P){return [...flr(P,-60,80),...box(P,60,70,0,190,-7,7,"bench")]}},
pushdownOne:{...EX.pushdown,hlFor:t=>({upperL:.3+.7*t}),
  pose(t){const J=EX.pushdown.pose(t,"");J.h=J.g[0];const S=J.shR;grip(J,"R",add(J.pelvis,[3,9,-21]),add(J.back,[0,0,-.9]));return J},
  gear(P,J){const o=[capsule(P,add(J.h,[0,0,-5]),add(J.h,[0,0,5]),1.6,1.6,"metal")];return cab(P,J.h,[16,186,0],o)}},
legCurlOne:{...EX.legCurl,hlFor:t=>({thighL:.3+.7*t}),
  pose(t){const J=EX.legCurl.pose(t),K=J.knR,a=rad(80);J.anR=add(K,[43*Math.sin(a),-43*Math.cos(a),0]);J.ftR=[Math.cos(a),Math.sin(a),0];return J}},
calfOne:{...EX.calf,hlFor:t=>({shinL:.3+.7*t}),
  pose(t,v){const J=EX.calf.pose(t,v);J.knR=add(J.hpR,[-4,-44,0]);J.anR=add(J.knR,[-30,30,0]);J.ftR=[-1,0,0];return J}},
squatSmith:{...EX.squat,floor(P){const a=EX.squat.pose(0).bar,b=EX.squat.pose(1).bar,x=(a[0]+b[0])/2;return [...box(P,-62,62,-2,0,-50,50,"plat"),...box(P,x-3,x+3,0,180,64,70,"bench"),...box(P,x-3,x+3,0,180,-70,-64,"bench")]}},
declineDb:{...EX.decline,
  pose(t){const J={};trunk(J,[20,64,0],-104,-114);for(const z of [1,-1]){const k=z>0?"L":"R";J["an"+k]=[58,46,13*z];J["ft"+k]=[1,.3,0];J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,[.3,1,0])[0]}
    const c=J.chest;J.g=[];for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,lerp3([S[0]+1,S[1]+58,17*z],[c[0]+9,c[1]+12,42*z],t),[.4,-1,1.2*z]))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o}}
});
//after: core and conditioning
// walking/running legs: ph 0..1 per stride, A = thigh swing (deg), B = knee bend in swing, fy = floor height under the feet
function gait(J,ph,A,B,fy,back){for(const z of [1,-1]){const k=z>0?"L":"R",f=2*Math.PI*(ph+(z>0?0:.5)),th=rad(A*Math.sin(f))*(back?-1:1),kb=rad(B*Math.max(0,Math.cos(f)*(back?-1:1))),ps=th-kb*(back?-1:1)*(back?-1:1);
  const H=J["hp"+k],K=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);let An=add(K,[43*Math.sin(th-kb),-43*Math.cos(th-kb),0]);
  if(An[1]<fy+9){An=[An[0],fy+9,An[2]];J["kn"+k]=ik(H,An,L.thigh,L.shin,[1,0,0])[0]}else J["kn"+k]=K;J["an"+k]=An;J["ft"+k]=[1,0,0]}}
// treadmill gait (Dec 2026): each foot follows one smooth closed path. Stance = flat on the belt, moving back at constant belt speed;
// swing = Hermite curve whose speed matches the belt at both ends (no snap), with a heel lift (bump) that peaks early for running.
// Hip height is a smooth bounce (running: lowest at mid-stance; walking: highest), the stance heel only rises when the leg can't reach.
function stride(J,ph,o){const fy=o.fy||(()=>0),run=!!o.run,st=run?.38:.62,xf=run?16:21,xb=run?30:21,D=xf+xb,Lm=run?84.5:86.2,H=run?29:11,
    hh=p=>(run?85.5:84.5)+(run?-4.5:1.5)*Math.cos(4*Math.PI*(p-st/2)),hx=(J.hpL[0]+J.hpR[0])/2,dy=fy(hx)+9+hh(((ph%1)+1)%1)-(J.hpL[1]+J.hpR[1])/2;
  xform(J,v=>v,[0,dy,0]);
  const stance=q=>{const p=q*st,x=xf-D*q,fl=fy(hx+x)+9,reach=Math.sqrt(Math.max(0,Lm*Lm-x*x));let lift=Math.max(0,(fy(hx)+9+hh(p))-fl-reach);
      if(!run)lift+=7*ss(.72,1,q);return {x,lift}},
    s0=stance(0),s1=stance(1),dl0=(stance(.02).lift-s0.lift)/.02,dl1=(s1.lift-stance(.98).lift)/.02,
    herm=(a,b,ma,mb,q)=>{const q2=q*q,q3=q2*q;return (2*q3-3*q2+1)*a+(q3-2*q2+q)*ma+(-2*q3+3*q2)*b+(q3-q2)*mb},
    ang=(q,lift)=>(run?0:12*(1-ss(0,.16,q)))-Math.asin(Math.min(.95,lift/16))*180/Math.PI;
  const legs={};for(const z of [1,-1]){const k=z>0?"L":"R",p=((ph+(z>0?0:.5))%1+1)%1;let x,lift,a;
    if(p<st){const q=p/st,r=stance(q);x=r.x;lift=r.lift;a=ang(q,lift)}
    else{const q=(p-st)/(1-st),m=-D/st*(1-st),m1=m*(run?.45:.6),b=run?q*q*Math.pow(1-q,4.5)/.01807:q*q*(1-q)*(1-q)/.0625;
      x=herm(-xb,xf,m,m1,q);lift=herm(s1.lift,s0.lift,dl1/st*(1-st),dl0/st*(1-st),q)+H*b;a=lerp(ang(1,s1.lift),ang(0,s0.lift),ss(0,1,q))+(run?6:8)*Math.sin(Math.PI*q)}
    const Hp=J["hp"+k];let A=[hx+x,fy(hx+x)+9+Math.max(0,lift),Hp[2]];const d=sub(A,Hp),dl=len(d);if(dl>Lm+.3)A=add(Hp,mul(d,(Lm+.3)/dl));
    const [K,A2]=ik(Hp,A,L.thigh,L.shin,[1,0,0]);J["kn"+k]=K;J["an"+k]=A2;const sl=Math.atan((fy(A2[0]+1)-fy(A2[0]-1))/2)+rad(a);J["ft"+k]=[Math.cos(sl),Math.sin(sl),0];legs[k]=p}
  J._legs=legs;J._st=st}
// arms matched to the legs: the arm swings forward as the same-side foot goes back
function armRun(J,A,bend,run){for(const z of [1,-1]){const k=z>0?"L":"R",p=J._legs[k],c=Math.cos(2*Math.PI*(p+.02)),a=rad(-A*c),S=J["sh"+k],
    E=add(S,[31*Math.sin(a),-31*Math.cos(a),2*z]),b=a+rad(bend+(run?12:8)*Math.max(0,-c));
    J["el"+k]=E;J["wr"+k]=add(E,[27*Math.sin(b),-27*Math.cos(b),run?-6*z:0])}}
function armSwing(J,ph,A,bend){for(const z of [1,-1]){const k=z>0?"L":"R",f=2*Math.PI*(ph+(z>0?.5:0)),a=rad(A*Math.sin(f)),S=J["sh"+k],E=add(S,[31*Math.sin(a),-31*Math.cos(a),2*z]),b=a+rad(Math.abs(bend));J["el"+k]=E;J["wr"+k]=add(E,[27*Math.sin(b),-27*Math.cos(b),0])}}
function fixLimbs(J){const off=(a,m,b)=>{const d=norm(sub(b,a)),v=sub(m,a),q=dot(v,d);return sub(v,mul(d,q))};
  for(const k of ["L","R"]){if(J["hp"+k]&&J["kn"+k]&&J["an"+k]){let o=off(J["hp"+k],J["kn"+k],J["an"+k]);if(len(o)<1)o=J.fwd;const [K,A]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,o);J["kn"+k]=K;J["an"+k]=A}
    if(J["sh"+k]&&J["el"+k]&&J["wr"+k]){let o=off(J["sh"+k],J["el"+k],J["wr"+k]);if(len(o)<1)o=mul(J.up,-1);const [E,W]=ik(J["sh"+k],J["wr"+k],L.upper,L.fore,o);J["el"+k]=E;J["wr"+k]=W}}return J}
// explicit foot points (fpL/fpR, toes on the floor) blend when both poses have them; otherwise they travel with the ankle and are dropped halfway, so feet never stay behind
const lerpJ=(A,B,s)=>{const J={};for(const k in A){const a=A[k],b=B[k];if(Array.isArray(a)&&a.length===3&&typeof a[0]==="number"&&b)J[k]=lerp3(a,b,s);else if(!/^fp[LR]$/.test(k))J[k]=a}
  for(const k of ["fpL","fpR"]){const a=A[k],b=B[k],an="an"+k[2];if(a&&b)J[k]=a.map((p,i)=>lerp3(p,b[i],s));else if(a&&s<.5)J[k]=a.map(p=>add(p,sub(J[an],A[an])));else if(b&&s>=.5)J[k]=b.map(p=>add(p,sub(J[an],B[an])))}
  for(const k of ["ftL","ftR"])if(!J[k])J[k]=B[k]||A[k]||[1,0,0];return fixLimbs(J)};
const rotX=(c,p,a)=>{const d=sub(p,c),co=Math.cos(a),si=Math.sin(a);return add(c,[d[0],d[1]*co-d[2]*si,d[1]*si+d[2]*co])};
const TREAD=P=>[...flr(P,-80,80),...box(P,-70,60,0,16,-26,26,"bench"),...box(P,-66,56,16,17,-20,20,"mat"),...box(P,50,56,16,120,22,28,"bench"),...box(P,50,56,16,120,-28,-22,"bench"),...box(P,46,60,112,118,-28,28,"bench")];
Object.assign(EX,{
hangRaise:{cam:{yaw:-35,pitch:6,s:.82,cx:100,cy:202},noShadow:1,
  tl:[[.5,0,"Hang, shoulders active"],[1.0,1,"Raise the knees to the chest"],[.4,1,"Curl the pelvis up"],[1.4,0,"Lower with control"]],
  hlFor:t=>({abs:.3+.7*t,thighL:.3*t,thighR:.3*t}),
  pose(t,v){const J={};const S=[-3,154,0];trunk(J,sub(S,[0,48,0]),-2,-2);const st=v==="straight",th=rad(lerp(4,st?88:108,t)),ps=st?th:rad(lerp(4,108,t)-lerp(4,96,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.sin(ps),-43*Math.cos(ps),0]);J["ft"+k]=norm([Math.cos(ps),Math.sin(ps),0]);grip(J,k,[0,215,32*z],[.3,-1,1*z])}return J},
  gear(P){const o=[];for(let i=0;i<19;i++)o.push(capsule(P,[0,215,-76+i*8],[0,215,-68+i*8],1.6,1.6,"metal"));return o},
  floor(P){return [...box(P,-3,3,0,219,72,78,"bench"),...box(P,-3,3,0,219,-78,-72,"bench")]}},
revCrunch:{cam:{yaw:-28,pitch:20,s:1.0,cx:100,cy:172,dy:1},
  tl:[[.5,0,"Knees over the hips"],[1.0,1,"Curl the hips off the floor"],[.4,1,"Squeeze"],[1.3,0,"Lower slowly"]],
  hlFor:t=>({abs:.4+.6*t}),
  pose(t){const J={};trunk(J,[10,lerp(12,18,t),0],lerp(-90,-78,t),-96);const ph=rad(lerp(90,128,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.cos(ph),44*Math.sin(ph),0]);J["an"+k]=add(J["kn"+k],[43*Math.cos(ph-1.57),43*Math.sin(ph-1.57),0]);J["ft"+k]=[0,1,0];{const S=J["sh"+k];reach(J,k,[1,(5-S[1])/60,.18*z],[0,1,0])}}return J},
  gear(){return[]},floor(P){return [...flr(P,-90,80),...box(P,-86,60,0,1.6,-26,26,"mat")]}},
cableCrunch:{cam:{yaw:-34,pitch:10,s:.95,cx:96,cy:188},
  tl:[[.5,0,"Kneel, rope beside the head"],[1.0,1,"Crunch the ribs to the hips"],[.4,1,"Squeeze the abs"],[1.4,0,"Rise slowly"]],
  hlFor:t=>({abs:.3+.7*t}),
  pose(t){const J={};trunk(J,[2,50,0],lerp(18,82,t),lerp(18,112,t));for(const z of [1,-1]){const k=z>0?"L":"R";J["kn"+k]=[4,6,12*z];J["an"+k]=[-38,8,10*z];J["ft"+k]=[-1,0,0];grip(J,k,add(J.head,add(mul(J.fwd,7),[0,-5,10*z])),[0,-.3,1*z])}
    J.h=add(J.neck,mul(J.fwd,10));return J},
  gear(P,J){return cab(P,J.h,[44,182,0],[])},floor(P){return [...flr(P,-60,70),...box(P,-50,30,0,1.6,-22,22,"mat"),...box(P,44,54,0,190,-7,7,"bench")]}},
floorCrunch:{cam:{yaw:-30,pitch:18,s:1.0,cx:100,cy:174,dy:1},
  tl:[[.5,0,"Knees bent, feet flat"],[.9,1,"Curl the shoulders up"],[.4,1,"Squeeze"],[1.2,0,"Lower slowly"]],
  hlFor:t=>({abs:.3+.7*t}),
  pose(t){const J={};trunk(J,[-4,12,0],lerp(-90,-56,t),lerp(-96,-50,t));legs(J,[32,9,14],8,[.3,1,.2]);J.C=add(J.chest,mul(J.fwd,21));for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.C,[0,0,12*z]),[0,-1,1*z]);return J},
  gear(P,J){return [disc(P,J.C,J.fwd,13,3,"plate")]},floor(P){return [...flr(P,-90,70),...box(P,-86,50,0,1.6,-26,26,"mat")]}},
abWheel:{cam:{yaw:-24,pitch:12,s:.95,cx:96,cy:178},
  tl:[[.5,0,"Kneel, hips tucked"],[1.6,1,"Roll out long, back flat"],[.3,1,"Brace"],[1.2,0,"Pull back in with the abs"]],
  hlFor:t=>({abs:.4+.6*t,latL:.3*t,latR:.3*t}),
  pose(t){const J={},th=rad(lerp(12,62,t)),K=[0,7,0],pc=add(K,[44*Math.sin(th),44*Math.cos(th),0]);trunk(J,pc,lerp(64,88,t),lerp(64,96,t));
    for(const z of [1,-1]){const k=z>0?"L":"R";J["kn"+k]=[0,7,11*z];J["an"+k]=[-40,8,11*z];J["ft"+k]=[-1,0,0]}const S=mid2(J.shL,J.shR),dy=S[1]-10,dx=Math.sqrt(Math.max(9,62*62-dy*dy));J.W=[S[0]+dx,10,0];
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.W,[0,0,9*z]),[0,1,.3*z]);return J},
  gear(P,J){return [disc(P,J.W,[0,0,1],9,5,"plate"),capsule(P,add(J.W,[0,0,-13]),add(J.W,[0,0,13]),1.6,1.6,"metal")]},
  floor(P){return [...flr(P,-60,120),...box(P,-50,110,0,1.6,-22,22,"mat")]}},
russianTwist:{cam:{yaw:-50,pitch:14,s:1.0,cx:100,cy:180},
  tl:[[.8,1,"Rotate to one side"],[.8,0,"And the other, chest tall"]],
  hlFor:()=>({abs:.8}),
  pose(t,v){const J={};if(v==="side"){stand(J,0);const a=rad(lerp(-14,14,t)),c=J.pelvis;for(const k of ["mid","chest","shL","shR","neck","head"])J[k]=rotX(c,J[k],a);
      grip(J,"L",[J.shL[0]+3,J.shL[1]-62,26],[-1,0,.3]);grip(J,"R",add(J.head,[-4,4,-12]),[0,1,-1]);J.G=J.g0=add(J.wrL,[0,-6,0]);J.side=1;return J}
    trunk(J,[-6,14,0],-36,-20);const ph=rad(lerp(-34,34,t));twist(J,ph);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[30,32,6*z]);J["an"+k]=add(J["kn"+k],[36,-8,4*z]);J["ft"+k]=[1,.2,0]}
    const f=mul(J.fwd,24),G=add(J.chest,[f[0]*Math.cos(ph),f[1]-6,f[0]*Math.sin(ph)]);J.G=G;for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,0,5*z]),[0,-1,1*z]);return J},
  gear(P,J){return J.side?dumbbell(P,J.G,[1,0,0],[]):[disc(P,J.G,[1,0,0],12,3,"plate")]},floor(P){return [...flr(P,-60,90),...box(P,-50,80,0,1.6,-26,26,"mat")]}},
pallof:{cam:{yaw:-48,pitch:8,s:.9,cx:110,cy:190},
  tl:[[.5,0,"Side-on to the cable, hands at the chest"],[1.0,1,"Press straight out"],[1.2,1,"Hold, don't let it turn you"],[1.0,0,"Bring it back in"]],
  hlFor:()=>({abs:.8}),
  pose(t){const J={};trunk(J,[-1,90,0],2,2);legs(J,[0,9,20],10,[1,0,.4]);const S0=mid2(J.shL,J.shR);J.G=lerp3(add(J.chest,add(mul(J.fwd,24),[0,-4,0])),add(S0,[56,-6,0]),t);
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,4*z]),[0,-1,1*z]);return J},
  gear(P,J){return cab(P,J.G,[J.G[0],J.G[1],-72],[ball(P,J.G,2.6,"metal")])},floor(P){return [...flr(P,-60,70),...box(P,-8,8,0,190,-84,-72,"bench")]}},
kbSwing:{cam:{yaw:-30,pitch:9,s:.95,cx:96,cy:190},
  tl:[[.5,.05,"Hike the bell back"],[.6,1,"Snap the hips forward"],[.2,1,"Float to chest height"],[.6,0,"Let it fall, hinge back"]],
  hlFor:t=>({glute:.3+.7*t,thighL:.3+.3*(1-t),thighR:.3+.3*(1-t)}),
  pose(t,v){const J={};trunk(J,[lerp(-20,-1,t),lerp(86,95,t),0],lerp(58,-2,t),lerp(40,0,t));legs(J,[0,9,18],15,[1,0,.4]);const S0=mid2(J.shL,J.shR),a=rad(lerp(-115,-2,t));J.G=add(S0,[62*Math.cos(a),62*Math.sin(a),0]);
    for(const z of [1,-1]){if(v==="one"&&z<0){handsOnHips(J);continue}grip(J,z>0?"L":"R",add(J.G,[0,0,(v==="one"?0:4)*z]),[0,1,.3*z])}if(v==="one")grip(J,"L",J.G,[0,1,.3]);return J},
  gear(P,J){return kettlebell(P,J.G,[])},floor(P){return flr(P)}},
burpee:{cam:{yaw:-24,pitch:10,s:.86,cx:96,cy:190},cyc:1,
  tl:[[.5,0,"Stand tall"],[.5,.25,"Squat, hands down"],[.4,.45,"Jump the feet back"],[.4,.65,"Jump them in"],[.8,1,"Jump up, arms overhead"]],
  hlFor:t=>({thighL:.5,thighR:.5,abs:.4}),
  pose(t){const st=()=>{const J={};stand(J,2);for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];grip(J,k,[S[0]+3,S[1]-62,24*z],[-1,0,.3*z])}return J};
    const sq=()=>{const J={};trunk(J,[-14,46,0],55,40);legs(J,[0,9,15],12,[1,0,.4]);for(const z of [1,-1])grip(J,z>0?"L":"R",[30,4,20*z],[-1,0,.3*z]);return J};
    const pl=()=>{const J={},A=[-90,13,12],b=rad(22),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,68,60);for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],12*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])];grip(J,k,[30,4,20*z],[-1,.2,.9*z])}return J};
    const up=()=>{const J={};stand(J,0,0,14);for(const z of [1,-1]){const k=z>0?"L":"R";reach(J,k,[.06,1,.1*z],[0,0,1*z])}for(const k of ["L","R"])J["ft"+k]=norm([1,-.6,0]);return J};
    if(t<=.25)return lerpJ(st(),sq(),t/.25);if(t<=.45)return lerpJ(sq(),pl(),(t-.25)/.2);if(t<=.65)return lerpJ(pl(),sq(),(t-.45)/.2);
    {const u=(t-.65)/.35,J=u<.5?lerpJ(sq(),up(),ss(0,.5,u)):lerpJ(up(),st(),ss(.5,1,u)),a=rad(u<.5?lerp(30,176,ss(0,.5,u)):lerp(176,4,ss(.5,1,u))),w=ss(0,.15,u)*(1-ss(.85,1,u)),R={};
      for(const k of ["elL","wrL","elR","wrR"])R[k]=J[k];for(const z of [1,-1])reach(J,z>0?"L":"R",[Math.sin(a),-Math.cos(a),.12*z],[0,0,1*z]);for(const k in R)J[k]=lerp3(R[k],J[k],w);return fixLimbs(J)}},
  gear(){return[]},floor(P){return flr(P,-110,70)}},
rower:{cam:{yaw:-30,pitch:12,s:.82,cx:96,cy:186},
  tl:[[1.0,1,"Legs, then lean back, then arms"],[1.6,0,"Arms, body, then slide forward"]],
  hlFor:t=>({thighL:.3+.6*t,thighR:.3+.6*t,latL:.2+.6*t,latR:.2+.6*t}),
  pose(t){const J={};const x=lerp(-2,-34,ss(0,.7,t));trunk(J,[x,34,0],lerp(24,-22,ss(.3,.85,t)),lerp(20,-12,t));const A=[50,24,12];
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],A[2]*z];J["an"+k]=An;J["ft"+k]=norm([.4,1,0]);J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,1,.1*z])[0]}
    const S0=mid2(J.shL,J.shR),catchP=[S0[0]+58,S0[1]-16,0],fin=add(add(J.pelvis,mul(J.up,28)),mul(J.fwd,16)),G=lerp3(catchP,fin,ss(.55,1,t));J.G=G;for(const z of [1,-1])grip(J,z>0?"L":"R",add(G,[0,0,10*z]),[-1,-.2,.6*z]);J.seat=[x,22,0];return J},
  gear(P,J){const o=[capsule(P,add(J.G,[0,0,-14]),add(J.G,[0,0,14]),1.6,1.6,"metal"),...box(P,J.seat[0]-12,J.seat[0]+12,J.seat[1]-3,J.seat[1]+1,-12,12,"pad")];return cab(P,J.G,[86,34,0],o)},
  floor(P){return [...flr(P,-90,110),...box(P,-84,72,14,19,-6,6,"bench"),...box(P,-84,-78,0,14,-10,10,"bench"),...box(P,60,100,0,14,-14,14,"bench"),disc(P,[86,34,0],[0,0,1],20,8,"plate"),...box(P,52,56,14,38,-18,18,"bench")]}},
bike:{cam:{yaw:-30,pitch:8,s:.9,cx:96,cy:190},loop:1,
  tl:[[.9,1,"Smooth, steady pedalling"],[.9,1,"Stay tall through the chest"]],
  hlFor:()=>({thighL:.6,thighR:.6}),
  pose(t){const J={};trunk(J,[-4,96,0],38,30);const c=[30,36,0],th=-2*Math.PI*t*2;
    for(const z of [1,-1]){const k=z>0?"L":"R",a=th+(z>0?0:Math.PI),An=add(c,[17*Math.cos(a),17*Math.sin(a)+6,12*z]);J["an"+k]=An;J["ft"+k]=norm([1,-.12-.12*Math.sin(a+.6),0]);J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[1,.3,.1*z])[0];grip(J,k,[56,118,18*z],[0,-1,.6*z])}J.c=c;J.th=th;return J},
  gear(P,J){const o=[],c=J.c;for(const s of [0,Math.PI])o.push(capsule(P,c,add(c,[17*Math.cos(J.th+s),17*Math.sin(J.th+s),0]),1.6,1.6,"metal"));return o},
  floor(P){return [...flr(P,-60,90),disc(P,[30,36,0],[0,0,1],24,8,"plate"),...box(P,-30,74,0,6,-14,14,"bench"),capsule(P,[-6,90,0],[24,30,0],2.6,2.6,"metal"),capsule(P,[56,116,0],[40,30,0],2.6,2.6,"metal"),capsule(P,[56,118,-22],[56,118,22],2,2,"metal"),...box(P,-16,8,88,93,-7,7,"pad")]}},
walk:{cam:{yaw:-20,pitch:9,s:.9,cx:96,cy:192},loop:1,
  tl:[[1.05,1,"Tall posture, relaxed arms"],[1.05,1,"Even strides"]],
  hlFor:()=>({thighL:.4,thighR:.4,shinL:.3,shinR:.3}),
  pose(t,v){v=v||"";const J={},run=/run/.test(v),inc=/incline/.test(v),ph=t*(run?3:2),g=inc?Math.tan(rad(8)):0,out=/out/.test(v),fy=x=>(out?0:17)+x*g;trunk(J,[0,110,0],run?10:inc?8:3,run?8:inc?6:2);
    stride(J,ph,{run,fy});armRun(J,run?32:inc?20:17,run?84:16,run);return J},
  gear(){return[]},floor(P,J,v){v=v||"";if(/out/.test(v))return flr(P,-90,90);if(!/incline/.test(v))return TREAD(P);const a=rad(8),u=[Math.cos(a),Math.sin(a),0],n=[-Math.sin(a),Math.cos(a),0];
    return [...flr(P,-80,80),...obox(P,[-5,8,0],u,n,[0,0,1],66,8,26,"bench"),...obox(P,[-5,16.5,0],u,n,[0,0,1],62,.6,20,"mat"),...box(P,50,56,22,128,22,28,"bench"),...box(P,50,56,22,128,-28,-22,"bench"),...box(P,46,60,120,126,-28,28,"bench")]}},

sled:{cam:{yaw:-24,pitch:10,s:.86,cx:84,cy:190},loop:1,
  tl:[[.9,1,"Low body angle, drive the legs"],[.9,1,"Short powerful steps"]],
  hlFor:()=>({thighL:.7,thighR:.7,glute:.6}),
  pose(t,v){const J={},pull=v==="pull",ph=t*2;trunk(J,[pull?10:0,86,0],pull?-12:46,pull?-6:30);gait(J,ph,pull?24:30,pull?40:60,0,pull);
    for(const z of [1,-1]){const k=z>0?"L":"R";grip(J,k,pull?add(J.chest,[40,-30,14*z]):[J.shL[0]+46,J.shL[1]+4,22*z],[0,-1,.5*z])}return J},
  gear(P,J,v){if(v!=="pull")return [];const o=[];for(const z of [1,-1]){const g=J["wr"+(z>0?"L":"R")];o.push(capsule(P,g,[118,24,10*z],.8,.8,"band"))}return o},
  floor(P,J,v){return v==="pull"?[...flr(P,-60,150),...box(P,110,150,0,22,-20,20,"bench"),...box(P,120,140,22,34,-12,12,"plate")]:[...flr(P,-60,150),...box(P,66,108,0,16,-24,24,"bench"),...box(P,70,104,16,30,-12,12,"plate"),...box(P,66,70,16,120,18,22,"bench"),...box(P,66,70,16,120,-22,-18,"bench")]}},
ropes:{cam:{yaw:-26,pitch:10,s:.82,cx:72,cy:190},loop:1,
  tl:[[.6,1,"Half squat, fast alternating waves"],[.6,1,"Drive from the shoulders"]],
  hlFor:()=>({deltL:.7,deltR:.7,thighL:.4,thighR:.4}),
  pose(t){const J={};trunk(J,[-6,74,0],22,14);legs(J,[0,9,22],15,[1,0,.5]);const ph=2*Math.PI*t*3;J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];J.g.push(grip(J,k,add(S,[40,-34+16*Math.sin(ph+(z>0?0:Math.PI)),2*z]),[-.5,-1,.4*z]))}J.ph=ph;return J},
  gear(P,J){const o=[];for(const [i,g] of J.g.entries()){const z=i?-1:1;let p=g;for(let s=1;s<=10;s++){const x=lerp(g[0],150,s/10),amp=16*(1-s/10)*(1-s/10)+2,y=lerp(g[1],8,s/10)+amp*Math.sin(J.ph+(z>0?0:Math.PI)-s*.9),q=[x,y,lerp(g[2],12*z,s/10)];o.push(capsule(P,p,q,1.6,1.6,"band"));p=q}}return o},
  floor(P){return [...flr(P,-50,160),...box(P,148,160,0,14,-18,18,"bench")]}},
carry:{cam:{yaw:-24,pitch:9,s:.9,cx:96,cy:192},loop:1,
  tl:[[1,1,"Tall, shoulders back"],[1,1,"Short, steady steps"]],
  hlFor:(t,v)=>v==="oh"?{deltL:.6,deltR:.6,abs:.5}:{foreL:.6,foreR:.6,trapL:.5,trapR:.5,abs:.3},
  pose(t,v){const J={},ph=t*2;trunk(J,[0,95,0],2,2);gait(J,ph,18,26,0);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k];if(v==="suit"&&z<0){grip(J,k,add(S,[4,-58,10*z]),[-1,0,.3*z]);continue}if(v==="sand"){J.g.push(grip(J,k,add(J.chest,add(mul(J.fwd,22),[0,-10,10*z])),[0,-1,1*z]));continue}
      J.g.push(grip(J,k,v==="oh"?add(S,[2,62,0]):[S[0]+3,S[1]-63,24*z],v==="oh"?[0,0,1*z]:[-1,0,.3*z]))}return J},
  gear(P,J,v){const o=[];if(v==="sand"){o.push(capsule(P,add(mid2(J.g[0],J.g[1]),[4,0,-18]),add(mid2(J.g[0],J.g[1]),[4,0,18]),11,11,"plate"));return o}
    for(const g of J.g)dumbbell(P,g,v==="oh"?[0,0,1]:[1,0,0],o);return o},
  floor(P){return flr(P,-80,80)}},
boxJump:{cam:{yaw:-26,pitch:10,s:.8,cx:96,cy:192},cyc:1,
  tl:[[.5,.14,"Arms back, quarter squat"],[.45,.36,"Jump, swing the arms"],[.35,.5,"Land soft on the box"],[.55,.62,"Stand tall"],[1.3,1,"Step down, one foot at a time"]],
  hlFor:t=>{const a=.4+.5*bump(.08,.55,t);return {thighL:a,thighR:a,glute:.5}},
  // feet: X0/F0 = ankle on the floor in front of the box, X1/F1 = ankle on the 44-high box; P = pelvis
  pose(t){const J={},X0=-8,X1=26,F0=9,F1=53;let P,lean,aL,aR,arm,toes=0;
    if(t<.14){const u=ss(0,.14,t);aL=aR=[X0,F0];P=[X0-2-8*u,F0+86-24*u];lean=lerp(4,32,u);arm=lerp(-4,-42,u)}
    else if(t<.36){const u=(t-.14)/.22;aL=aR=[lerp(X0,X1,ss(.25,.95,u)),lerp(F0,F1,ss(.05,.6,u))+18*bump(.2,.95,u)];toes=bump(0,1,u);
      P=[lerp(X0-10,X1-10,ss(0,1,u)),lerp(F0+62,F1+58,ss(0,1,u))+26*bump(0,1,u)];lean=lerp(32,30,u)-14*bump(0,.7,u);arm=lerp(-42,122,ss(0,.62,u))-lerp(0,77,ss(.55,1,u))}
    else if(t<.5){const u=(t-.36)/.14;aL=aR=[X1,F1];P=[X1-10+2*u,F1+58-4*bump(0,1,u)];lean=30;arm=45-10*u}
    else if(t<.62){const u=ss(.5,.62,t);aL=aR=[X1,F1];P=[lerp(X1-8,X1-2,u),lerp(F1+58,F1+86,u)];lean=lerp(30,4,u);arm=lerp(35,-4,u)}
    else{const u=(t-.62)/.38;aR=[lerp(X1,X0,ss(0,.32,u)),lerp(F1,F0,ss(.24,.46,u))+10*bump(0,.28,u)];aL=[lerp(X1,X0,ss(.5,.78,u)),lerp(F1,F0,ss(.62,.86,u))+10*bump(.5,.74,u)];
      P=u<.46?[lerp(X1-2,6,ss(0,.46,u)),lerp(F1+86,92,ss(0,.46,u))]:[lerp(6,X0-2,ss(.46,.92,u)),lerp(92,F0+86,ss(.5,.95,u))];lean=4+20*bump(0,.9,u);arm=-4+22*bump(0,.9,u)}
    trunk(J,[P[0],P[1],0],lean,lean*.4+3);
    for(const z of [1,-1]){const k=z>0?"L":"R",A=z>0?aL:aR,[K,A2]=ik(J["hp"+k],[A[0],A[1],13*z],L.thigh,L.shin,[1,.2,.2*z]);J["kn"+k]=K;J["an"+k]=A2;J["ft"+k]=norm([1,-.5*toes,0])}
    for(const z of [1,-1]){const k=z>0?"L":"R",a=rad(arm);reach(J,k,[Math.sin(a),-Math.cos(a),.07*z],[0,-1,.3*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-80,80),...box(P,6,46,0,44,-26,26,"pad")]}},
jumpSquat:{cam:{yaw:-48,pitch:9,s:.92,cx:102,cy:192},cyc:1,
  tl:[[.5,0,"Stand tall"],[.8,.4,"Squat down"],[.35,.72,"Explode up"],[.3,.86,"Land soft"],[.55,1,"Stand back up"]],
  hlFor:t=>({thighL:.6,thighR:.6,glute:.6}),
  pose(t){const sq=t<.4?t/.4:t<.55?1-(t-.4)/.15:t<.74?0:t<.86?.5*ss(.74,.86,t):.5*(1-ss(.86,1,t)),air=bump(.55,.74,t)*18,J={};
    trunk(J,[lerp(-3,-18,sq),lerp(95,48,sq)+air,0],lerp(4,36,sq),lerp(3,14,sq));legs(J,[0,9+air,15],16,[1,0,.42]);if(air>1)for(const k of ["L","R"])J["ft"+k]=norm([1,-.5,0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.08,-1,.05],[1,.02,.02],sq));grip(J,k,add(S,[58*d[0],58*d[1],58*d[2]*z]),[0,-.3,1*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
jacks:{cam:{yaw:-74,pitch:8,s:.9,cx:100,cy:192},loop:1,
  tl:[[1,1,"Jump out, arms up"],[1,1,"Jump in, arms down"]],
  hlFor:()=>({deltL:.5,deltR:.5,shinL:.4,shinR:.4}),
  pose(t,v){const J={},s=(1-Math.cos(2*Math.PI*t*2))/2,hop=Math.abs(Math.sin(2*Math.PI*t*2))*5;
    if(v==="rope"){const h=Math.abs(Math.sin(2*Math.PI*t*4))*6;stand(J,2,2,h);for(const z of [1,-1])grip(J,z>0?"L":"R",add(J["sh"+(z>0?"L":"R")],[12,-50,14*z]),[-1,0,.6*z]);J.ra=2*Math.PI*t*4;return J}
    trunk(J,[-1,95+hop,0],2,2);legs(J,[0,9+hop,lerp(12,34,s)],8,[1,0,.3]);for(const z of [1,-1]){const k=z>0?"L":"R",a=rad(lerp(8,168,s));reach(J,k,[.07,-Math.cos(a),Math.sin(a)*z],[1,0,0])}return J},
  gear(P,J,v){if(v!=="rope")return[];const o=[],c=[J.pelvis[0],J.pelvis[1]+10,0];let p=null;for(let i=0;i<=16;i++){const a=J.ra+i/16*Math.PI*2*0+(-Math.PI/2+i/16*Math.PI),r=[c[0]+70*Math.cos(J.ra)*Math.sin(i/16*Math.PI)*0+0,0,0];
      const ang=J.ra,u=i/16,q=[c[0]+38*Math.cos(ang)*Math.sin(u*Math.PI),c[1]+105*Math.sin(ang)*Math.sin(u*Math.PI)*.0+(-95+0)*0+ (c[1]*0),lerp(-36,36,u)];
      const pt=[J.wrL[0]+ (38*Math.cos(ang))*Math.sin(u*Math.PI), J.wrL[1]+ (60*Math.sin(ang)-10)*Math.sin(u*Math.PI)*1.6, lerp(J.wrL[2]+4,J.wrR[2]-4,u)];if(p)o.push(capsule(P,p,pt,.7,.7,"metal"));p=pt}return o},
  floor(P){return flr(P)}},
highKnees:{cam:{yaw:-24,pitch:9,s:.92,cx:98,cy:192},loop:1,
  tl:[[.6,1,"Drive the knees to hip height"],[.6,1,"Quick feet, pump the arms"]],
  hlFor:()=>({thighL:.6,thighR:.6,abs:.4}),
  pose(t){const J={},ph=t*2;trunk(J,[0,96+2*Math.abs(Math.sin(2*Math.PI*ph)),0],2,2);for(const z of [1,-1]){const k=z>0?"L":"R",f=2*Math.PI*(ph+(z>0?0:.5)),s=Math.pow(Math.max(0,Math.sin(f)),1.6),th=rad(88*s),kb=rad(95*s),H=J["hp"+k];
    J["kn"+k]=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.sin(th-kb),-43*Math.cos(th-kb),0]);if(J["an"+k][1]<9){J["an"+k][1]=9;J["kn"+k]=ik(H,J["an"+k],L.thigh,L.shin,[1,0,0])[0]}J["ft"+k]=norm([1,-.3*s,0])}armSwing(J,ph,40,-90);return J},
  gear(){return[]},floor(P){return flr(P)}},
declineSitup:{cam:{yaw:-40,pitch:16,s:.9,cx:100,cy:180,dy:1},
  tl:[[.5,0,"Feet hooked, lie back"],[1.1,1,"Sit all the way up"],[.3,1,"Tall at the top"],[1.4,0,"Lower slowly"]],
  hlFor:t=>({abs:.4+.6*t}),
  pose(t){const J={};trunk(J,[16,60,0],lerp(-104,-12,t),lerp(-110,-6,t));for(const z of [1,-1]){const k=z>0?"L":"R";J["an"+k]=[58,44,13*z];J["ft"+k]=[1,.3,0];J["kn"+k]=ik(J["hp"+k],J["an"+k],L.thigh,L.shin,[.3,1,0])[0];grip(J,k,add(J["sh"+(z>0?"R":"L")],mul(J.fwd,12)),[0,-1,.6*z])}return J},
  gear(){return[]},
  floor(P){const u=norm([1,.25,0]),n=[-u[1],u[0],0];return [...flr(P,-80,80),...obox(P,[0,42,0],u,n,[0,0,1],58,3,13,"pad"),...box(P,-40,-34,0,32,-9,9,"bench"),...box(P,36,42,0,52,-9,9,"bench"),...box(P,54,64,38,46,-16,16,"pad")]}},
woodchop:{cam:{yaw:-66,pitch:8,s:.88,cx:104,cy:192},
  tl:[[.5,0,"Hands high by one shoulder"],[1.0,1,"Chop down across the body"],[.3,1,"Pivot the back foot"],[1.3,0,"Return with control"]],
  hlFor:()=>({abs:.8}),
  pose(t,v){const J={};trunk(J,[-1,lerp(94,86,t),0],lerp(2,12,t),4);legs(J,[0,9,22],12,[1,0,.4]);twist(J,rad(lerp(-30,34,t)));J.G=add(mid2(J.shL,J.shR),mul(norm(lerp3([.3,.75,-.6],[.4,-.85,.5],t)),60));
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,4*z]),[0,-1,.6*z]);return J},
  gear(P,J,v){return v==="cable"?cab(P,J.G,[4,186,-80],[ball(P,J.G,2.6,"metal")]):dumbbell(P,J.G,[0,1,0],[])},
  floor(P,J,v){return v==="cable"?[...flr(P,-60,70),...box(P,-4,10,0,192,-92,-80,"bench")]:flr(P)}},
thruster:{cam:{yaw:-48,pitch:9,s:.88,cx:102,cy:192},cyc:1,
  tl:[[.5,0,"Bar in the front rack"],[1.0,.35,"Front squat down"],[.9,.75,"Drive up and press overhead"],[1.1,1,"Back to the rack"]],
  hlFor:t=>({thighL:.6,thighR:.6,deltL:.3+.6*ss(.5,1,t),deltR:.3+.6*ss(.5,1,t)}),
  pose(t,v){const sq=t<.35?t/.35:Math.max(0,1-(t-.35)/.25),pr=t<.75?ss(.45,.75,t):1-ss(.75,1,t),J=EX.frontSquat.pose(sq);const rack=J.bar,S0=mid2(J.shL,J.shR),G=add(lerp3(rack,add(S0,[2,62,0]),pr),[9*bump(0,1,pr),0,0]);J.bar=G;
    for(const z of [1,-1]){const k=z>0?"L":"R";const [E,W]=ik(J["sh"+k],add(G,[0,0,22*z]),L.upper,L.fore,lerp3([1,.7,.3*z],[.2,.3,1*z],ss(0,.25,pr)));J["el"+k]=E;J["wr"+k]=W}J.v=v;return J},
  gear(P,J,v){return v==="ball"?[ball(P,add(J.bar,[0,J.pelvis[1]>80?ss(.85,1,1)*0:0,0]),11,"plate")]:barbell(P,J.bar,[])},floor(P){return box(P,-62,62,-2,0,-50,50,"plat")}},
slam:{cam:{yaw:-40,pitch:9,s:.88,cx:100,cy:192},
  tl:[[.6,0,"Ball overhead, rise on the toes"],[.45,1,"Slam it into the floor"],[.6,1,"Squat to pick it up"],[.7,0,"Lift it back overhead"]],
  hlFor:t=>({abs:.6,latL:.4,latR:.4}),
  pose(t){const J={};trunk(J,[lerp(-1,-16,t),lerp(97,58,t),0],lerp(-4,52,t),lerp(-4,40,t));legs(J,[0,9,16],14,[1,0,.4]);const S0=mid2(J.shL,J.shR);{const d=norm(lerp3([.12,1,0],[.65,-1,0],t));J.G=add(S0,mul(d,62));if(J.G[1]<11)J.G[1]=11}
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,9*z]),[0,-1,.6*z]);return J},
  gear(P,J){return [ball(P,J.G,10,"plate")]},floor(P){return flr(P)}},
kbClean:{cam:{yaw:-42,pitch:9,s:.95,cx:98,cy:190},
  tl:[[.5,0,"Hike the bell back"],[.8,1,"Drive the hips, pull the elbow back"],[.6,1,"Bell rests on the forearm"],[.9,0,"Drop it back between the legs"]],
  hlFor:t=>({glute:.3+.6*t,upback:.4*t}),
  pose(t,v){const J={};trunk(J,[lerp(-20,-1,t),lerp(86,95,t),0],lerp(56,0,t),lerp(40,0,t));legs(J,[0,9,18],15,[1,0,.4]);const S=J.shL,snatch=v==="snatch"||v==="db";
    const arc=(a,r,z)=>add(S,[r*Math.cos(rad(a)),r*Math.sin(rad(a)),z]);const G=snatch?arc(lerp(-118,88,t),62,lerp(4,-4,t)+16*bump(0,1,t)):t<.6?arc(lerp(-118,-62,t/.6),62,lerp(4,12,t/.6)):lerp3(arc(-62,62,12),add(S,[20,-4,-8]),(t-.6)/.4);J.G=G;grip(J,"L",G,snatch?[0,0,1]:[0,-1,.5]);handsOnHips(J);grip(J,"L",G,snatch?[0,0,1]:[0,-1,.5]);return J},
  gear(P,J,v){return v==="db"?dumbbell(P,J.G,[0,0,1],[]):v==="sand"?[capsule(P,add(J.G,[4,-4,-14]),add(J.G,[4,-4,14]),10,10,"plate")]:kettlebell(P,add(J.G,[0,2,0]),[])},floor(P){return flr(P)}},
bear:{cam:{yaw:-24,pitch:12,s:1.0,cx:100,cy:176},loop:1,
  tl:[[.7,1,"Knees hover just off the floor"],[.7,1,"Opposite hand and foot step together"]],
  hlFor:()=>({abs:.6,deltL:.4,deltR:.4,thighL:.4,thighR:.4}),
  pose(t,v){const J={};trunk(J,[-22,54,0],86,72);const ph=2*Math.PI*t*2;
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k],sw=(v==="static"?0:1)*Math.sin(ph+(z>0?0:Math.PI)),A=[H[0]-14+8*sw,9+3*Math.max(0,Math.cos(ph+(z>0?0:Math.PI)))*(v==="static"?0:1),12*z];J["an"+k]=A;J["kn"+k]=ik(H,A,L.thigh,L.shin,[1,0,0])[0];J["fp"+k]=[add(A,[-2,2,0]),add(A,[8,-9,0])];
      const sw2=(v==="static"?0:1)*Math.sin(ph+(z>0?Math.PI:0));grip(J,k,[J["sh"+k][0]+2+8*sw2,4+3*Math.max(0,Math.cos(ph+(z>0?Math.PI:0)))*(v==="static"?0:1),18*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return flr(P,-80,80)}},
taps:{cam:{yaw:-22,pitch:14,s:.98,cx:104,cy:178},
  tl:[[.5,1,"Tap the opposite shoulder"],[.5,0,"Hand down"],[.5,-1,"Now the other side"],[.5,0,"Hips stay still"]],
  hlFor:()=>({abs:.7,deltL:.4,deltR:.4}),
  pose(t){const J={},A=[-60,13,16],b=rad(25.5),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,64.5,56);
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],16*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])]}
    const hx=A[0]+133*Math.cos(b)+2;for(const z of [1,-1]){const k=z>0?"L":"R",s=Math.max(0,z>0?t:-t);grip(J,k,lerp3([hx,4,24*z],add(J["sh"+(z>0?"R":"L")],[4,-6,0]),s),[-1,.2,.9*z])}return J},
  gear(){return[]},floor(P){return flr(P,-80,80)}},
vup:{cam:{yaw:-26,pitch:18,s:1.0,cx:100,cy:172,dy:1},
  tl:[[.5,0,"Long and flat"],[.8,1,"Fold up, reach for the toes"],[.3,1,"Balance"],[1.0,0,"Lower slowly"]],
  hlFor:t=>({abs:.4+.6*t}),
  pose(t,v){const J={};if(v==="flutter"){const J2=EX.hollow.pose(.6),ph=2*Math.PI*t*2;for(const z of [1,-1]){const k=z>0?"L":"R",H=J2["hp"+k],g=rad(14+9*Math.sin(ph+(z>0?0:Math.PI)));J2["kn"+k]=add(H,[44*Math.cos(g),44*Math.sin(g),-2*z]);J2["an"+k]=add(J2["kn"+k],[43*Math.cos(g),43*Math.sin(g),-2*z])}return J2}
    trunk(J,[4,12,0],lerp(-86,-38,t),lerp(-90,-30,t));const g=rad(lerp(4,52,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.cos(g),44*Math.sin(g),-2*z]);J["an"+k]=add(J["kn"+k],[43*Math.cos(g),43*Math.sin(g),-2*z]);J["ft"+k]=norm([1,.3,0]);
      {const S=J["sh"+k],d1=norm(sub(J["kn"+k],S)),a=rad(lerp(176,Math.atan2(d1[1],d1[0])*180/Math.PI+360*(d1[1]<0?1:0)*0,t));reach(J,k,[Math.cos(a),Math.sin(a),-.04*z],[0,1,0])}}return J},
  gear(){return[]},floor(P){return [...flr(P,-90,90),...box(P,-86,86,0,1.6,-26,26,"mat")]}},
latLunge:{cam:{yaw:-74,pitch:8,s:.88,cx:100,cy:192},
  tl:[[.5,0,"Wide stance"],[1.4,1,"Sit into one hip, other leg straight"],[.4,1,"Chest up, heel down"],[1.1,0,"Push back to the middle"]],
  hlFor:t=>({thighL:.3+.7*t,glute:.3+.5*t}),
  pose(t,v){const J={},deep=v==="cossack";trunk(J,[lerp(-2,-10,t),lerp(92,deep?40:56,t),lerp(0,deep?36:30,t)],lerp(4,deep?24:30,t),10);
    for(const z of [1,-1]){const k=z>0?"L":"R",A=[0,9,44*z];J["an"+k]=A;J["ft"+k]=toe(z>0?18:10,z);J["kn"+k]=ik(J["hp"+k],A,L.thigh,L.shin,[1,0,.2*z])[0]}
    if(deep&&t>.5)J.ftR=norm([.2,.95,-.2]);J.G=add(J.chest,add(mul(J.fwd,24),[0,-12,0]));for(const z of [1,-1])grip(J,z>0?"L":"R",add(J.G,[0,0,3*z]),[0,-1,.8*z]);return J},
  gear(){return[]},floor(P){return flr(P)}}
});
//after: calisthenics and leftovers
const BAR=(P,y,w)=>{const o=[];for(let i=0;i<19;i++)o.push(capsule(P,[0,y,-76+i*8],[0,y,-68+i*8],1.6,1.6,"metal"));return o};
const POSTS=(P,y)=>[...box(P,-3,3,0,y+4,72,78,"bench"),...box(P,-3,3,0,y+4,-78,-72,"bench")];
const flip=v=>[-v[0],-v[1],v[2]];
Object.assign(EX,{
t2b:{...EX.hangRaise,tl:[[.5,0,"Hang, shoulders active"],[1.0,1,"Swing the toes up to the bar"],[.3,1,"Touch"],[1.3,0,"Lower with control"]],
  pose(t){const J={};const S=[lerp(-3,-12,t),154,0],lean=lerp(-2,-24,t),a=rad(lean),u=[Math.sin(a),Math.cos(a),0];trunk(J,sub(S,mul(u,48)),lean,lean);const th=rad(lerp(4,150,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.sin(th),-43*Math.cos(th),0]);J["ft"+k]=norm([Math.cos(th),Math.sin(th),0]);grip(J,k,[0,215,32*z],[.3,-1,1*z])}return J}},
muscleUp:{cam:{yaw:-34,pitch:6,s:.6,cx:100,cy:198},noShadow:1,
  tl:[[.5,0,"Hang, slight hollow"],[.9,.4,"Pull hard to the lower chest"],[.5,.65,"Lean over the bar"],[.8,1,"Press out to straight arms"],[1.6,0,"Lower back to a hang"]],
  hlFor:t=>({latL:.3+.6*t,latR:.3+.6*t,upperL:.6*t,upperR:.6*t,pecL:.4*t,pecR:.4*t}),
  pose(t){const P0=EX.pullup.pose(0),P1=EX.pullup.pose(1);
    const mk=(S,lean,leg)=>{const J={},a=rad(lean),u=[Math.sin(a),Math.cos(a),0];trunk(J,sub(S,mul(u,48)),lean,lean*.6);const th=rad(leg);
      for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.sin(th),-43*Math.cos(th),0]);J["ft"+k]=norm([.4,-1,0]);grip(J,k,[0,215,32*z],[-1,-.3,.4*z])}return J};
    const P2=mk([12,224,0],48,14),P3=mk([3,272,0],8,6);
    return t<=.4?lerpJ(P0,P1,t/.4):t<=.65?lerpJ(P1,P2,(t-.4)/.25):lerpJ(P2,P3,(t-.65)/.35)},
  gear(P){return BAR(P,215)},floor(P){return [...flr(P,-60,60),...POSTS(P,215)]}},
frontLever:{cam:{yaw:-28,pitch:8,s:.74,cx:56,cy:196},noShadow:1,
  tl:[[.8,0,"Straight arms, pull the bar down"],[1.2,1,"Body flat, hips up"],[1.6,1,"Hold"],[1.0,0,"Lower to a hang"]],
  hlFor:t=>({latL:.4+.6*t,latR:.4+.6*t,abs:.5+.5*t}),
  pose(t,v){const J={},B=[0,150,0],aa=rad(lerp(10,28,t)),S=[62*Math.sin(aa),150-62*Math.cos(aa),0],tilt=lerp(-32,0,t),ta=rad(tilt);
    trunk(J,add(S,[48*Math.cos(ta),48*Math.sin(ta),0]),-90+tilt,-90+tilt);const d=[Math.cos(ta),Math.sin(ta),0];
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];if(v==="tuck"){J["kn"+k]=add(H,[-30,-32,4*z]);J["an"+k]=add(J["kn"+k],[36,-24,0]);J["ft"+k]=[1,0,0]}else{J["kn"+k]=add(H,mul(d,44));J["an"+k]=add(J["kn"+k],mul(d,43));J["ft"+k]=d}
      grip(J,k,[0,150,30*z],[0,-1,.5*z])}return J},
  gear(P){return BAR(P,150)},floor(P){return [...flr(P,-80,180),...POSTS(P,150)]}},
handstand:{cam:{yaw:-20,pitch:8,s:.92,cx:100,cy:194},
  tl:[[1.2,0,"Hands shoulder-width, push tall"],[1.6,1,"Squeeze the legs together"],[1.6,0,"Breathe and hold"]],
  hlFor:(t,v)=>v==="hspu"?{deltL:.4+.6*t,deltR:.4+.6*t,upperL:.4+.6*t,upperR:.4+.6*t}:{deltL:.6,deltR:.6,abs:.5},
  pose(t,v){const J={};trunk(J,[0,0,0],v==="wall"?-4:0,0);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[0,-44,0]);J["an"+k]=add(H,[0,-87,0]);J["ft"+k]=[0,-1,0]}
    const ext=v==="hspu"?lerp(1,.5,t):lerp(1,.97,t),G=[];for(const z of [1,-1]){const k=z>0?"L":"R";G.push(grip(J,k,add(J["sh"+k],[3,60*ext,4*z]),[1,0,.4*z]))}
    const T=[0,4+G[0][1],0];xform(J,flip,T);J.wall=v==="wall"||v==="hspu";return J},
  gear(){return[]},floor(P,J){const o=flr(P,-70,70);if(J.wall)o.push(...box(P,J.pelvis[0]+14,J.pelvis[0]+20,0,190,-40,40,"pad"));return o}},
pike:{cam:{yaw:-24,pitch:12,s:.96,cx:96,cy:180},
  tl:[[.5,0,"Hips high, head between the arms"],[1.4,1,"Lower the head towards the floor"],[.3,1,"Elbows back"],[1.0,0,"Press back up"]],
  hlFor:t=>({deltL:.4+.6*t,deltR:.4+.6*t,upperL:.3+.5*t,upperR:.3+.5*t}),
  pose(t){const J={};trunk(J,[lerp(-8,-10,t),lerp(90,82,t),0],lerp(130,142,t),lerp(150,170,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",A=[-48,13,12*z];J["an"+k]=A;J["kn"+k]=ik(J["hp"+k],A,L.thigh,L.shin,[1,0,0])[0];J["fp"+k]=[add(A,[-2,2,0]),add(A,[7,-10,0])];grip(J,k,[38,4,22*z],[-1,.2,.6*z])}return J},
  gear(){return[]},floor(P){return flr(P,-80,80)}},
lsit:{cam:{yaw:-30,pitch:10,s:1.05,cx:96,cy:186},
  tl:[[1.0,0,"Press the floor away, shoulders down"],[1.4,1,"Legs straight and level"],[1.4,0,"Hold"]],
  hlFor:t=>({abs:.5+.5*t,thighL:.4,thighR:.4,upperL:.4,upperR:.4}),
  pose(t){const J={};trunk(J,[0,lerp(24,27,t),0],-4,-2);const g=rad(lerp(-3,5,t));
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[44*Math.cos(g),44*Math.sin(g),-2*z]);J["an"+k]=add(J["kn"+k],[43*Math.cos(g),43*Math.sin(g),-2*z]);J["ft"+k]=norm([1,.4,0]);grip(J,k,[J.pelvis[0]+2,14,25*z],[-1,0,.3*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-50,110),...box(P,-6,10,0,10,21,29,"bench"),...box(P,-6,10,0,10,-29,-21,"bench")]}},
dragonFlag:{cam:{yaw:-30,pitch:12,s:.86,cx:96,cy:190},
  tl:[[.6,0,"Grip the bench, body straight up"],[2.0,1,"Lower as one straight line"],[.3,1,"Don't let the hips bend"],[1.0,0,"Raise back up"]],
  hlFor:t=>({abs:.5+.5*t}),
  pose(t){const J={},C=[-30,58,0],ph=rad(lerp(78,10,t)),d=[Math.cos(ph),Math.sin(ph),0],pc=add(C,mul(d,50)),a=Math.atan2(-d[0],-d[1])*180/Math.PI;trunk(J,pc,a,a-6);
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,mul(d,44));J["an"+k]=add(J["kn"+k],mul(d,43));J["ft"+k]=norm([-d[1],d[0],0]);grip(J,k,[C[0]-30,46,12*z],[0,1,.6*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-90,110),...box(P,-80,40,38,44,-13,13,"pad"),...box(P,-70,-64,0,38,-9,9,"bench"),...box(P,28,34,0,38,-9,9,"bench")]}},
planche:{cam:{yaw:-22,pitch:12,s:1.0,cx:100,cy:178},
  tl:[[.8,0,"Straight arms, lean the shoulders forward"],[1.2,1,"Push the floor away"],[1.4,1,"Hold"],[.8,0,"Ease back"]],
  hlFor:t=>({deltL:.5+.5*t,deltR:.5+.5*t,abs:.5}),
  pose(t,v){const J={};if(v==="tuck"){const S=[lerp(10,16,t),62,0];trunk(J,sub(S,[48,0,0]),90,80);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[28,-34,4*z]);J["an"+k]=add(J["kn"+k],[-39,17,0]);J["ft"+k]=[-1,0,0];grip(J,k,[0,4,20*z],[-1,0,.4*z])}return J}
    const pp=v==="pp",A=[-60,13,12],Sy=pp?lerp(64,26,t):lerp(62,60,t),b=Math.asin((Sy-A[1])/135),pc=add([A[0],A[1],0],[87*Math.cos(b),87*Math.sin(b),0]);trunk(J,pc,90-b*180/Math.PI,80-b*180/Math.PI);
    for(const z of [1,-1]){const k=z>0?"L":"R",An=[A[0],A[1],12*z];J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[0,-1,0])[0];J["fp"+k]=[add(An,[-2,2,0]),add(An,[7,-10,0])]}
    const hx=A[0]+133*Math.cos(Math.asin((64-13)/135))-(pp?14:lerp(8,18,t));for(const z of [1,-1])grip(J,z>0?"L":"R",[hx,4,22*z],[-1,.2,.9*z]);return J},
  gear(){return[]},floor(P){return flr(P,-80,80)}},
pistol:{cam:{yaw:-28,pitch:9,s:.95,cx:100,cy:190},
  tl:[[.6,0,"Stand on one leg, other leg forward"],[2.0,1,"Sit all the way down, 2 s"],[.3,1,"Heel stays down"],[1.2,0,"Drive up"]],
  hlFor:t=>({thighR:.3+.7*t,glute:.3+.6*t}),
  pose(t){const J={};trunk(J,[lerp(-1,-20,t),lerp(95,36,t),0],lerp(4,40,t),lerp(4,20,t));const AR=[0,9,-8];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const th=rad(lerp(24,86,t));J.knL=add(J.hpL,[44*Math.sin(th),-44*Math.cos(th),2]);J.anL=add(J.knL,[43*Math.sin(th),-43*Math.cos(th),0]);J.ftL=norm([Math.cos(th),Math.sin(th),0]);
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.6,-.8,0],[1,.05,0],t));grip(J,k,add(S,[58*d[0],58*d[1],2*z]),[0,-.3,1*z])}return J},
  gear(){return[]},floor(P){return flr(P)}},
shrimp:{cam:{yaw:-24,pitch:9,s:.95,cx:100,cy:190},
  tl:[[.6,0,"Hold the back foot behind you"],[1.8,1,"Lower until the back knee touches"],[.3,1,"Chest forward"],[1.2,0,"Drive up"]],
  hlFor:t=>({thighR:.3+.7*t,glute:.3+.6*t}),
  pose(t){const J={};trunk(J,[lerp(-1,-12,t),lerp(95,48,t),0],lerp(6,34,t),lerp(4,20,t));const AR=[0,9,-9];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const AL=add(J.pelvis,[-26,-8,11]);J.anL=AL;J.knL=ik(J.hpL,AL,L.thigh,L.shin,[0,-1,0])[0];J.ftL=[0,1,0];grip(J,"L",add(AL,[0,4,4]),[-1,0,.4]);grip(J,"R",add(J.shR,[56,-12,-4]),[0,-.3,-1]);return J},
  gear(){return[]},floor(P){return flr(P)}},
bicycle:{cam:{yaw:-30,pitch:18,s:1.0,cx:100,cy:174,dy:1},
  tl:[[.7,1,"Elbow to the opposite knee"],[.7,0,"Switch sides, slow and controlled"]],
  hlFor:()=>({abs:.8}),
  pose(t){const J={};trunk(J,[-4,12,0],-64,-58);twist(J,rad(lerp(-24,24,t)));for(const z of [1,-1]){const k=z>0?"L":"R",s=k==="L"?1-t:t,H=J["hp"+k],th=rad(lerp(18,112,s)),ps=rad(lerp(18,22,s));
      J["kn"+k]=add(H,[44*Math.cos(th),44*Math.sin(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.cos(ps),43*Math.sin(ps)*.3+6*s,0]);J["ft"+k]=[1,.2,0];grip(J,k,add(J.head,add(add(mul(J.back,7),mul(J.up,3)),[0,0,8*z])),[0,0,1*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-90,90),...box(P,-86,86,0,1.6,-26,26,"mat")]}},
standCurl:{cam:{yaw:-14,pitch:8,s:.92,cx:100,cy:190},
  tl:[[.5,0,"Stand tall, hold on"],[1.0,1,"Curl the heel up behind you"],[.4,1,"Squeeze the hamstring"],[1.3,0,"Lower slowly"]],
  hlFor:t=>({thighL:.3+.7*t}),
  pose(t){const J={};trunk(J,[-1,95,0],6,4);const AR=[0,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const K=add(J.hpL,[1,-44,1]),a=rad(lerp(4,110,t));J.knL=K;J.anL=add(K,[-43*Math.sin(a),-43*Math.cos(a),0]);J.ftL=norm([Math.cos(a),-Math.sin(a),0]);
    for(const z of [1,-1])grip(J,z>0?"L":"R",[44,110,16*z],[0,-1,.5*z]);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,70),...box(P,44,50,0,112,-24,24,"bench")]}}
});
//after: the last few
const rotYabout=(c,p,a)=>{const d=sub(p,c),co=Math.cos(a),si=Math.sin(a);return add(c,[d[0]*co-d[2]*si,d[1],d[0]*si+d[2]*co])};
Object.assign(EX,{
revHyper:{cam:{yaw:-30,pitch:12,s:.9,cx:100,cy:186},
  tl:[[.5,0,"Hips at the edge, legs hanging"],[1.0,1,"Swing the legs up behind you"],[.4,1,"Squeeze the glutes"],[1.2,0,"Lower with control"]],
  hlFor:t=>({glute:.3+.7*t,lowback:.3+.4*t,thighL:.3,thighR:.3}),
  pose(t){const J={};trunk(J,[-10,92,0],90,100);const a=rad(lerp(8,88,t)),d=[-Math.sin(a),-Math.cos(a),0];
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,mul(d,44));J["an"+k]=add(J["kn"+k],mul(d,43));J["ft"+k]=norm([d[1]*-1,d[0],0]);grip(J,k,[J.shL[0]+26,78,18*z],[0,-1,.4*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-110,80),...box(P,-12,54,78,84,-14,14,"pad"),...box(P,10,18,0,78,-8,8,"bench")]}},
yRaise:{...EX.chestRow,tl:[[.5,0,"Chest on the pad, arms hanging"],[1.0,1,"Raise the arms into a Y"],[.5,1,"Thumbs up, squeeze"],[1.4,0,"Lower slowly"]],
  hlFor:t=>({deltL:.3+.7*t,deltR:.3+.7*t,upback:.3+.7*t,trapL:.4*t,trapR:.4*t}),
  pose(t){const J={};trunk(J,[-16,76,0],50,40);legs(J,[-40,9,14],8,[1,0,.3]);J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",S=J["sh"+k],d=norm(lerp3([.05,-1,.1],add(mul(J.up,1),[0,0,.55]),t));J.g.push(grip(J,k,add(S,[58*d[0],58*d[1],58*d[2]*z]),[0,1,0]))}return J}},
spiderCurl:{...EX.chestRow,tl:[[.5,0,"Chest on the pad, arms hanging straight"],[1.0,1,"Curl up"],[.4,1,"Squeeze"],[1.6,0,"Lower all the way"]],
  hlFor:t=>({upperL:.3+.7*t,upperR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-16,76,0],50,40);legs(J,[-40,9,14],8,[1,0,.3]);const ph=rad(lerp(4,130,t)),d=[Math.sin(ph),-Math.cos(ph),0];J.g=[];
    for(const z of [1,-1]){const k=z>0?"L":"R",E=add(J["sh"+k],[2,-31,2*z]),W=add(E,mul(d,27));J["el"+k]=E;J["wr"+k]=W;J.g.push(add(W,mul(d,6)))}return J},
  gear(P,J){const o=[];for(const g of J.g)dumbbell(P,g,[0,0,1],o);return o}},
donkeyCalf:{...EX.calf,cam:{yaw:-24,pitch:9,s:.92,cx:96,cy:190},
  pose(t){const J={};const h=7*t;trunk(J,[-14,95+h,0],78,64);legs(J,[0,9+h,14],6,[1,0,.3]);for(const k of ["L","R"])J["ft"+k]=norm([1,-.42*t,J["ft"+k][2]]);
    for(const z of [1,-1])grip(J,z>0?"L":"R",[J.shL[0]+20,96,20*z],[-1,0,.4*z]);return J},
  floor(P){return [...flr(P,-70,90),...box(P,40,72,0,94,-26,26,"pad")]}},
tibRaise:{cam:{yaw:-30,pitch:9,s:.95,cx:96,cy:190},
  tl:[[.5,0,"Back on the wall, heels out in front"],[.8,1,"Pull the toes up high"],[.5,1,"Squeeze the shins"],[1.0,0,"Lower slowly"]],
  hlFor:t=>({shinL:.3+.7*t,shinR:.3+.7*t}),
  pose(t){const J={};trunk(J,[-20,94,0],-14,-8);legs(J,[18,9,14],8,[1,0,.2]);for(const k of ["L","R"])J["ft"+k]=norm([1,lerp(-.05,.8,t),J["ft"+k][2]]);handsOnHips(J);return J},
  gear(){return[]},floor(P){return [...flr(P,-60,70),...box(P,-40,-34,0,170,-40,40,"pad")]}},
landRot:{cam:{yaw:-40,pitch:10,s:.82,cx:76,cy:190},
  tl:[[.9,1,"Arc the bar to one hip"],[.9,0,"And across to the other, arms long"]],
  hlFor:()=>({abs:.8,deltL:.3,deltR:.3}),
  pose(t){const J={};trunk(J,[-2,92,0],8,6);legs(J,[0,9,22],12,[1,0,.4]);const ps=rad(lerp(-42,42,t));twist(J,ps*.6);const pv=[130,3,0],E=add(pv,[-150*Math.cos(rad(30))*Math.cos(ps),150*Math.sin(rad(30)),150*Math.cos(rad(30))*Math.sin(ps)]);J.E=E;J.pv=pv;
    for(const z of [1,-1])grip(J,z>0?"L":"R",add(E,[0,0,3*z]),[0,-1,.6*z]);return J},
  gear(P,J){const o=[],d=norm(sub(J.E,J.pv));for(let i=0;i<10;i++)o.push(capsule(P,lerp3(J.pv,add(J.E,mul(d,4)),i/10),lerp3(J.pv,add(J.E,mul(d,4)),(i+1)/10),1.6,1.6,"metal"));o.push(disc(P,sub(J.E,mul(d,14)),d,18,5,"plate"));return o},
  floor(P){return box(P,-50,140,-2,0,-50,50,"plat")}},
windmill:{cam:{yaw:-66,pitch:8,s:.86,cx:104,cy:196},
  tl:[[.6,0,"Bell locked out overhead, eyes on it"],[1.6,1,"Push the hip out, slide the hand down"],[.4,1,"Arm stays vertical"],[1.2,0,"Rise back up"]],
  hlFor:t=>({abs:.4+.5*t,glute:.3+.5*t,deltR:.6}),
  pose(t){const J={};stand(J,lerp(2,20,t),0);const a=rad(lerp(0,52,t)),c=J.pelvis;for(const k of ["mid","chest","shL","shR","neck","head"])J[k]=rotX(c,J[k],a);
    J.pelvis=add(J.pelvis,[0,0,-6*t]);J.G=add(J.shR,[0,62,0]);grip(J,"R",J.G,[0,0,-1]);grip(J,"L",lerp3([J.shL[0]+3,J.shL[1]-62,26],[6,30,26],t),[-1,0,.3]);return J},
  gear(P,J){return kettlebell(P,add(J.G,[0,14,0]),[])},floor(P){return flr(P)}},
ropeClimb:{cam:{yaw:-30,pitch:6,s:.8,cx:100,cy:202},noShadow:1,loop:1,
  tl:[[1.0,1,"Reach high, pull, clamp the rope with the feet"],[1.0,1,"Hand over hand"]],
  hlFor:()=>({latL:.7,latR:.7,upperL:.5,upperR:.5}),
  pose(t){const J={};const ph=2*Math.PI*t*2,rise=4*Math.sin(ph);const S=[-6,170+rise,0];trunk(J,sub(S,[0,48,0]),-6,-2);
    for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k],up=(z>0?1:-1)*Math.sin(ph);J["kn"+k]=add(H,[30,-30,-4*z]);J["an"+k]=[8,H[1]-60,2*z];J["kn"+k]=ik(H,J["an"+k],L.thigh,L.shin,[1,0,0])[0];J["ft"+k]=[1,0,0];
      grip(J,k,[8,lerp(204,226,(up+1)/2)+rise,0],[0,-1,.6*z])}return J},
  gear(P){const o=[];for(let i=0;i<12;i++)o.push(capsule(P,[8,i*22,0],[8,(i+1)*22,0],2.4,2.4,"band"));return o},floor(P){return flr(P,-50,60)}},
typewriter:{...EX.pullup,tl:[[.6,0,"Pull to the top"],[1.2,1,"Slide across to one hand"],[1.2,-1,"Then to the other"],[.6,0,"Back to the middle"]],
  pose(t){const J=EX.pullup.pose(1),o=[0,-6*Math.abs(t),40*t];for(const k in J){const v=J[k];if(Array.isArray(v)&&v.length===3&&typeof v[0]==="number"&&!/^(up|back|fwd|look|ft)/.test(k))J[k]=add(v,o)}
    for(const z of [1,-1])grip(J,z>0?"L":"R",[0,215,58*z],[.3,-1,1*z]);return J}},
skinCat:{...EX.pullup,cam:{yaw:-35,pitch:6,s:.58,cx:100,cy:196},tl:[[.6,0,"Hang, arms straight"],[1.6,1,"Tuck and roll the legs through the arms"],[.6,1,"Hang upside down"],[1.6,0,"Roll back slowly"]],
  hlFor:t=>({latL:.5,latR:.5,abs:.6}),
  pose(t){const J=EX.pullup.pose(0),Sm=mid2(J.shL,J.shR),B=[Sm[0],Sm[1],0],a=rad(lerp(0,140,ss(.12,1,t))),tu=ss(0,.5,t),M=v=>{const d=sub(v,B),c=Math.cos(a),s=Math.sin(a);return add(B,[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]])};
    for(const k of ["L","R"]){const H=J["hp"+k],th=rad(lerp(0,135,tu)),sh=th-rad(lerp(0,145,tu));J["kn"+k]=add(H,[44*Math.sin(th),-44*Math.cos(th),0]);J["an"+k]=add(J["kn"+k],[43*Math.sin(sh),-43*Math.cos(sh),0]);J["ft"+k]=norm([Math.cos(sh)+.3,Math.sin(sh)-.4,0])}
    const rot=v=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};for(const k in J){const v=J[k];if(Array.isArray(v)&&v.length===3&&typeof v[0]==="number")J[k]=/^(up|back|fwd|look|ft)/.test(k)?rot(v):M(v)}
    for(const z of [1,-1])grip(J,z>0?"L":"R",[0,215,32*z],[.3,-1,1*z]);return fixLimbs(J)}},
wipers:{...EX.t2b,tl:[[.8,1,"Legs up, sweep to one side"],[.8,-1,"And over to the other"]],
  pose(t){const J=EX.t2b.pose(1),c=J.pelvis,a=rad(60*t);for(const k of ["knL","knR","anL","anR"])J[k]=rotYabout(c,J[k],a);return J}},
sissy:{cam:{yaw:-24,pitch:9,s:.95,cx:96,cy:190},
  tl:[[.6,0,"Hold on, rise onto the toes"],[1.8,1,"Knees forward, lean back in a straight line"],[.3,1,"Squeeze the quads"],[1.2,0,"Drive the knees back"]],
  hlFor:t=>({thighL:.3+.7*t,thighR:.3+.7*t}),
  pose(t){const J={};const A=[0,15,0],Kt=[lerp(4,40,t),lerp(56,26,t),0],K=add(A,mul(norm(sub(Kt,A)),43)),th=Math.atan2(-(K[0]-A[0]),0)*0,dirUp=norm([lerp(-.05,-.75,t),1,0]),pc=add(K,mul(dirUp,44)),lean=Math.atan2(dirUp[0],dirUp[1])*180/Math.PI;
    trunk(J,pc,lean,lean*.5+4);for(const z of [1,-1]){const k=z>0?"L":"R";J["an"+k]=[A[0],A[1],13*z];J["kn"+k]=add(K,[0,0,13*z]);J["ft"+k]=norm([1,-.6,0]);grip(J,k,[48,110,18*z],[0,-1,.6*z])}return J},
  gear(){return[]},floor(P){return [...flr(P,-60,70),...box(P,48,54,0,112,-24,24,"bench")]}},
cableAbd:{cam:{yaw:-74,pitch:8,s:.9,cx:106,cy:192},
  tl:[[.5,0,"Side-on to the cable, strap on the outside ankle"],[1.0,1,"Lift the leg out to the side"],[.4,1,"Squeeze the side of the hip"],[1.2,0,"Return slowly"]],
  hlFor:t=>({glute:.3+.7*t}),
  pose(t){const J={};trunk(J,[-1,95,lerp(0,-3,t)],2,2);const AR=[0,9,-11];J.anR=AR;J.ftR=toe(6,-1);J.knR=ik(J.hpR,AR,L.thigh,L.shin,[1,0,0])[0];
    const a=rad(lerp(2,38,t)),d=[0,-Math.cos(a),Math.sin(a)];J.knL=add(J.hpL,mul(d,44));J.anL=add(J.knL,mul(d,43));J.ftL=[1,0,0];grip(J,"R",[4,118,-50],[0,-1,-1]);handsOnHips(J);grip(J,"R",[4,118,-50],[0,-1,-1]);return J},
  gear(P,J){return cab(P,J.anL,[4,10,-60],[])},floor(P){return [...flr(P,-60,60),...box(P,-6,12,0,190,-74,-60,"bench")]}},
lpCalf:{...EX.legPress,hlFor:t=>({shinL:.3+.7*t,shinR:.3+.7*t}),tl:[[.5,0,"Legs straight, balls of the feet on the edge"],[.8,1,"Push through the toes"],[.6,1,"Pause"],[1.2,0,"Lower for a stretch"]],
  pose(t){const J=EX.legPress.pose(0),s=lerp(-3,6,t);J.A=add(J.A,mul(J.d,s));for(const z of [1,-1]){const k=z>0?"L":"R",An=add(J.A,[0,0,16*z]);J["an"+k]=An;J["kn"+k]=ik(J["hp"+k],An,L.thigh,L.shin,[-.1,1,.3*z])[0];J["ft"+k]=norm(add(J.n,mul(J.d,lerp(-.3,.6,t))))}return J}},
tgu:{cam:{yaw:-36,pitch:12,s:.8,cx:100,cy:190},
  tl:[[.6,0,"Lie down, bell straight up"],[1.0,.33,"Roll onto the elbow, then the hand"],[1.0,.66,"Sweep the leg through to a kneel"],[1.0,1,"Stand up, bell overhead"],[2.4,0,"Reverse it slowly"]],
  hlFor:t=>({abs:.6,deltR:.7,glute:.4}),
  pose(t){const arm=J=>{J.G=add(J.shR,[0,62,0]);grip(J,"R",J.G,[0,0,-1]);return J};
    const P0=(()=>{const J={};trunk(J,[10,12,0],-90,-96);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[30,30,0]);J["an"+k]=[44,9,14*z];J["ft"+k]=[1,0,0]}grip(J,"L",add(J.shL,[20,-8,30]),[0,1,0]);return arm(J)})();
    const P1=(()=>{const J={};trunk(J,[10,14,0],-40,-30);for(const z of [1,-1]){const k=z>0?"L":"R",H=J["hp"+k];J["kn"+k]=add(H,[30,30,0]);J["an"+k]=[46,9,14*z];J["ft"+k]=[1,0,0]}grip(J,"L",[J.shL[0]-6,4,34],[-1,0,.3]);return arm(J)})();
    const P2=(()=>{const J={};trunk(J,[-2,52,0],4,0);J.knL=[-10,6,12];J.anL=[-50,8,12];J.ftL=[-1,0,0];J.anR=[34,9,-14];J.ftR=toe(6,-1);J.knR=ik(J.hpR,J.anR,L.thigh,L.shin,[1,.4,0])[0];handsOnHips(J);return arm(J)})();
    const P3=(()=>{const J={};stand(J,2,0);handsOnHips(J);return arm(J)})();
    return t<=.33?lerpJ(P0,P1,t/.33):t<=.66?lerpJ(P1,P2,(t-.33)/.33):lerpJ(P2,P3,(t-.66)/.34)},
  gear(P,J){return kettlebell(P,add(J.G,[0,14,0]),[])},floor(P){return [...flr(P,-80,90),...box(P,-76,86,0,1.6,-30,30,"mat")]}}
});
const ORDER={};
function frame(name,t,v){const X=EX[name],P=cam(X.cam),build=t=>{const J=X.pose(t,v);return{J,items:[...body(P,J,X.hlFor(t,v)),...X.gear(P,J,v)]}};
  const ok=name+"|"+(v||"");if(!ORDER[ok]){const mid=build(.5).items;ORDER[ok]=mid.map((o,i)=>[o.d,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
  const B=build(t),J=B.J,bg=X.floor(P,J,v),items=ORDER[ok].map(i=>B.items[i]);
  const pc=J.pelvis,sh=P([pc[0]+4,0,0]);
  return bg.sort((a,b)=>a.d-b.d).map(o=>o.svg).join("")+(X.noShadow?"":`<ellipse class="shadow" cx="${f1(sh.x)}" cy="${f1(sh.y)}" rx="${f1(48*P.s)}" ry="${f1(9*P.s)}"/>`)+items.map(o=>o.svg).join("")}
// cyc: moves that run one way and restart (burpee, box jump, jump squat, thruster) start each loop from t=0 instead of running back from the end
function timeline(name,clock){const tl=EX[name].tl,tot=tl.reduce((s,x)=>s+x[0],0);let c=clock%tot,prev=EX[name].cyc?0:tl[tl.length-1][1];
  if(EX[name].loop){let acc=0;for(const x of tl){acc+=x[0];if(c<acc)return{t:c/tot,cue:x[2]}}return{t:c/tot,cue:tl[0][2]}}
  for(const [dur,to,cue] of tl){if(c<dur){return{t:lerp(prev,to,ease(c/dur)),cue}}c-=dur;prev=to}return{t:prev,cue:tl[0][2]}}
return{frame,timeline,EX};
})();
// which demos use the new drawing (fits = names the drawing really shows, e.g. dumbbells not a Smith machine)
const ND_MAP={"ex:squat":{k:n=>/box/i.test(n)?"boxSquat":/pendulum|v-squat|hack/i.test(n)?"hack":/belt/i.test(n)?"beltSquat":/smith/i.test(n)?"squatSmith":"squat",fits:()=>true},
  "ex:ohpSeated":{k:n=>/smith|machine/i.test(n)?"pressSmith":/z press/i.test(n)?"zPress":/standing|single|one-arm/i.test(n)?"pressStand":"press",fits:n=>!/kettlebell/i.test(n),v:n=>/machine/i.test(n)&&!/smith/i.test(n)?"machine":/single|one-arm/i.test(n)?"one":""},
  "hip flexor stretch":{k:"hip",fits:()=>true},
  "ex:bench":{k:n=>/smith/i.test(n)?"benchSmith":"bench",fits:n=>!/dumbbell|incline|decline/i.test(n)&&(!/machine/i.test(n)||/smith/i.test(n))},
  "ex:deadlift":{k:n=>/sumo/i.test(n)?"sumo":/trap|hex/i.test(n)?"trap":/kettlebell/i.test(n)?"kbDead":"deadlift",fits:n=>!/single|dumbbell/i.test(n)},
  "ex:rdl":{k:n=>/single|one-leg/i.test(n)?"rdlOne":/b-stance/i.test(n)?"rdlB":/kettlebell|pull-through/i.test(n)?"kbRdl":"rdl",fits:()=>true,v:n=>/dumbbell/i.test(n)?"db":""},
  "ex:ohp":{k:n=>/push press/i.test(n)?"pushPress":/kettlebell/i.test(n)?"pressStand":"ohp",fits:n=>!/dumbbell|seated/i.test(n),v:n=>/kettlebell/i.test(n)?"one":""},
  "ex:row":{k:n=>/seal/i.test(n)?"sealRow":/chest-supported/i.test(n)?"chestRow":/t-bar|meadows|landmine/i.test(n)?"tbar":"row",fits:()=>true},
  "ex:pulldown":{k:n=>/single|one-arm|neutral|close|v-bar/i.test(n)?"pulldownClose":"pulldown",fits:n=>/pulldown|pull-down/i.test(n)&&!/straight/i.test(n),v:n=>/single|one-arm/i.test(n)?"one":""},
  "ex:lunge":{k:n=>/curtsy/i.test(n)?"curtsy":"lunge",fits:n=>!/lateral|side|cossack/i.test(n),v:n=>/dumbbell/i.test(n)?"db":/barbell/i.test(n)?"bb":""},
  "ex:hipThrust":{k:n=>/single|one-leg/i.test(n)?"thrustOne":"thrust",fits:()=>true},
  "ex:benchDb":{k:n=>/floor/i.test(n)?"floorPress":/single|one-arm/i.test(n)?"benchOne":/decline/i.test(n)?"declineDb":"benchDb",fits:()=>true},
  "ex:inclineDb":{k:"incline",fits:n=>!/single|one-arm/i.test(n)},
  "ex:incline":{k:n=>/smith/i.test(n)?"inclineSmith":"incline",fits:n=>!/machine/i.test(n)||/smith/i.test(n),v:()=>"bb"},
  "ex:pullup":{k:n=>/assisted/i.test(n)?"pullAssist":/rope climb/i.test(n)?"ropeClimb":/typewriter/i.test(n)?"typewriter":"pullup",fits:()=>true,v:n=>/scapular/i.test(n)?"scap":""},
  "ex:cableRow":{k:n=>/single|one-arm/i.test(n)?"cableRowOne":/machine/i.test(n)?"machineRow":"cableRow",fits:()=>true,v:n=>/high row/i.test(n)?"high":""},
  "ex:lateral":{k:n=>/seated|machine/i.test(n)?"latSeated":/cable/i.test(n)?"latCable":"lateral",fits:()=>true},
  "ex:curl":{k:n=>/seated/i.test(n)?"curlSeated":"curl",fits:n=>!/incline|concentration|spider|preacher/i.test(n),v:n=>/hammer/i.test(n)?"hammer":""},
  "ex:curlBar":{k:"curl",fits:()=>true,v:()=>"bb"},
  "ex:pushdown":{k:n=>/kickback/i.test(n)?"kickback":/single|one-arm/i.test(n)?"pushdownOne":"pushdown",fits:()=>true,v:n=>/cable triceps kickback|cable kickback/i.test(n)?"cable":/rope/i.test(n)?"rope":""},
  "ex:legPress":{k:n=>/single|one-leg/i.test(n)?"legPressOne":"legPress",fits:n=>!/calf/i.test(n)},
  "ex:legExt":{k:n=>/single|one-leg/i.test(n)?"legExtOne":"legExt",fits:()=>true},
  "ex:legCurlSeated":{k:n=>/standing/i.test(n)?"standCurl":/single|one-leg/i.test(n)?"legCurlOne":"legCurl",fits:()=>true},
  "ex:gobletSquat":{k:n=>/sumo/i.test(n)?"sumoDb":"goblet",fits:()=>true},
  "ex:frontSquat":{k:n=>/zercher/i.test(n)?"zercher":/kettlebell/i.test(n)?"gobletKb":"frontSquat",fits:()=>true},
  "ex:bulgarian":{k:"bulgarian",fits:()=>true},
  "ex:splitSquat":{k:"lunge",fits:()=>true,v:n=>/dumbbell/i.test(n)?"db":/barbell|smith/i.test(n)?"bb":""},
  "ex:rowDb":{k:n=>/kettlebell/i.test(n)?"rowKb":/renegade/i.test(n)?"renegade":"rowDb",fits:()=>true},
  "ex:cableFly":{k:n=>/incline/i.test(n)?"fly":"cableFly",fits:()=>true,v:n=>/incline/i.test(n)?"inc":""},
  "ex:fly":{k:n=>/machine|pec deck/i.test(n)?"pecDeck":"fly",fits:()=>true,v:n=>/incline/i.test(n)?"inc":""},
  "ex:facePull":{k:"facePull",fits:()=>true,v:n=>/band/i.test(n)?"band":""},
  "ex:revFly":{k:n=>/pec deck|machine/i.test(n)?"pecDeck":"revFly",fits:()=>true,v:n=>/pec deck|machine/i.test(n)?"rev":""},
  "ex:frontRaise":{k:n=>/plate/i.test(n)?"plateRaise":/incline|y-raise/i.test(n)?"yRaise":"frontRaise",fits:()=>true},
  "ex:shrug":{k:"shrug",fits:()=>true,v:n=>/barbell/i.test(n)?"bb":""},
  "ex:skull":{k:"skull",fits:()=>true,v:n=>/dumbbell|tate/i.test(n)?"db":""},
  "ex:ohExt":{k:n=>/cable/i.test(n)?"ohExtCable":"ohExt",fits:()=>true,v:n=>/ez|french/i.test(n)?"bb":""},
  "ex:preacher":{k:n=>/spider/i.test(n)?"spiderCurl":"preacher",fits:()=>true},
  "ex:calfRaise":{k:n=>/single/i.test(n)?"calfOne":/donkey/i.test(n)?"donkeyCalf":/tibialis/i.test(n)?"tibRaise":/leg press/i.test(n)?"lpCalf":"calf",fits:n=>!/seated/i.test(n),v:n=>/dumbbell/i.test(n)?"db":""},
  "ex:pushup":{k:"pushup",fits:()=>true,v:n=>/knee/i.test(n)?"knee":/close|diamond/i.test(n)?"close":""},
  "ex:pushupIncline":{k:"pushup",fits:()=>true,v:()=>"inc"},
  "ex:pushupDecline":{k:"pushup",fits:()=>true,v:()=>"dec"},
  "ex:dip":{k:"dips",fits:()=>true},
  "ex:dipTri":{k:"dips",fits:()=>true,v:()=>"tri"},
  "ex:benchDip":{k:"benchDip",fits:()=>true},
  "ex:plank":{k:n=>/inchworm/i.test(n)?"inchworm":/bear/i.test(n)?"bear":/shoulder tap/i.test(n)?"taps":"plank",fits:()=>true,v:n=>/bear/i.test(n)?"static":""},
  "ex:sidePlank":{k:"sidePlank",fits:()=>true},
  "ex:bridge":{k:"bridge",fits:()=>true,v:n=>/barbell/i.test(n)?"bb":/march/i.test(n)?"one":""},
  "ex:bridge1":{k:"bridge",fits:()=>true,v:()=>"one"},
  "ex:bwSquat":{k:n=>/box/i.test(n)?"boxSquatBw":/sissy/i.test(n)?"sissy":"bwSquat",fits:()=>true},
  "ex:stepUp":{k:"stepUp",fits:()=>true,v:n=>/dumbbell/i.test(n)?"db":""},
  "ex:ausRow":{k:"ausRow",fits:()=>true},
  "ex:deadBug":{k:"deadBug",fits:()=>true},
  "ex:birdDog":{k:"birdDog",fits:()=>true},
  "ex:climbers":{k:"climbers",fits:()=>true},
  "ex:superman":{k:"superman",fits:()=>true},
  "ex:wallSit":{k:"wallSit",fits:()=>true},
  "ex:hollow":{k:n=>/v-up|flutter/i.test(n)?"vup":"hollow",fits:()=>true,v:n=>/flutter/i.test(n)?"flutter":""},
  "glute bridge":{k:"bridge",fits:()=>true},
  "bodyweight squat":{k:"bwSquat",fits:()=>true},
  "cat-cow":{k:"catCow",fits:()=>true},
  "thread the needle":{k:"thread",fits:()=>true},
  "world's greatest stretch":{k:"wgs",fits:()=>true},
  "hip circles":{k:"hipCircles",fits:()=>true},
  "deep squat":{k:"deepSquat",fits:()=>true},
  "arm circles":{k:"armCircles",fits:()=>true},
  "child's pose":{k:"childPose",fits:()=>true},
  "quad stretch":{k:"quadStretch",fits:()=>true},
  "hamstring stretch":{k:"hamStretch",fits:()=>true},
  "pigeon":{k:"pigeon",fits:()=>true},
  "calf stretch":{k:"calfStretch",fits:()=>true},
  "chest stretch":{k:"chestStretch",fits:()=>true},
  "cross-body shoulder":{k:"crossBody",fits:()=>true},
  "lat stretch":{k:"latStretch",fits:()=>true},
  "neck side":{k:"neckSide",fits:()=>true},
  "wrist":{k:"wrist",fits:()=>true},
  "chin tucks":{k:"chinTuck",fits:()=>true},
  "shoulder rolls":{k:"shoulderRolls",fits:()=>true},
  "seated twist":{k:"seatedTwist",fits:()=>true},
  "standing hip flexor":{k:"standingHf",fits:()=>true},
  "forward fold":{k:"fold",fits:()=>true},
  "legs up the wall":{k:"legsWall",fits:()=>true},
  "leg swings":{k:"legSwing",fits:()=>true},
  "inchworm":{k:"inchworm",fits:()=>true},
  "band pull-apart":{k:"facePull",fits:()=>true,v:()=>"band"},
  "scapular push-up":{k:"pushup",fits:()=>true,v:()=>"scap"},
  "scapular pull-up":{k:"pullup",fits:()=>true,v:()=>"scap"},
  "ex:rackPull":{k:"rackPull",fits:()=>true},
  "ex:stiffLeg":{k:"rdl",fits:()=>true},
  "ex:decline":{k:"decline",fits:n=>!/dumbbell/i.test(n)},
  "ex:cableFlyLow":{k:"cableFlyLow",fits:()=>true},
  "ex:chestMachine":{k:n=>/svend/i.test(n)?"svend":"chestPress",fits:()=>true,v:n=>/incline/i.test(n)?"inc":""},
  "ex:straightPull":{k:"straightArm",fits:()=>true,v:n=>/dumbbell/i.test(n)?"db":""},
  "ex:backExt":{k:n=>/reverse/i.test(n)?"revHyper":"backExt",fits:()=>true},
  "ex:legCurlLying":{k:n=>/sliding|stability ball/i.test(n)?"slideCurl":"lyingCurl",fits:()=>true,v:n=>/stability ball/i.test(n)?"ball":/single|one-leg/i.test(n)?"one":""},
  "ex:curlCable":{k:"curlCable",fits:()=>true,v:n=>/rope/i.test(n)?"rope":""},
  "ex:abductor":{k:n=>/cable/i.test(n)?"cableAbd":"abductor",fits:()=>true,v:n=>/adduct/i.test(n)?"add":""},
  "ex:kickback":{k:"cableKick",fits:()=>true},
  "ex:nordic":{k:"nordic",fits:()=>true},
  "ex:goodMorning":{k:"goodMorning",fits:()=>true,v:n=>/hip hinge/i.test(n)?"bw":""},
  "ex:uprightRow":{k:"uprightRow",fits:()=>true,v:n=>/cable/i.test(n)?"cable":""},
  "ex:calfSeated":{k:"calfSeated",fits:()=>true},
  "ex:concCurl":{k:"concCurl",fits:()=>true},
  "ex:curlIncline":{k:"inclineCurl",fits:()=>true},
  "ex:landminePress":{k:"landmine",fits:()=>true},
  "ex:hangRaise":{k:n=>/reverse crunch/i.test(n)?"revCrunch":"hangRaise",fits:()=>true,v:n=>/leg raise/i.test(n)&&!/captain/i.test(n)?"straight":""},
  "ex:cableCrunch":{k:n=>/cable/i.test(n)?"cableCrunch":/bicycle/i.test(n)?"bicycle":"floorCrunch",fits:()=>true},
  "ex:abWheel":{k:"abWheel",fits:()=>true},
  "ex:twist":{k:n=>/landmine/i.test(n)?"landRot":"russianTwist",fits:()=>true,v:n=>/side bend/i.test(n)?"side":""},
  "ex:pallof":{k:"pallof",fits:()=>true},
  "ex:kbSwing":{k:"kbSwing",fits:()=>true,v:n=>/single/i.test(n)?"one":""},
  "ex:burpee":{k:"burpee",fits:()=>true},
  "ex:rower":{k:"rower",fits:()=>true},
  "ex:bike":{k:"bike",fits:()=>true},
  "ex:walk":{k:"walk",fits:()=>true,v:n=>(/run|sprint|jog/i.test(n)?"run":/incline|hill/i.test(n)?"incline":"walk")+(/outdoor/i.test(n)?" out":"")},
  "ex:sledPush":{k:"sled",fits:()=>true},
  "ex:sledPull":{k:"sled",fits:()=>true,v:()=>"pull"},
  "ex:ropes":{k:"ropes",fits:()=>true},
  "ex:carry":{k:"carry",fits:()=>true,v:n=>/overhead/i.test(n)?"oh":""},
  "ex:suitcase":{k:"carry",fits:()=>true,v:()=>"suit"},
  "ex:sandbag":{k:"carry",fits:()=>true,v:()=>"sand"},
  "ex:boxJump":{k:"boxJump",fits:()=>true},
  "ex:jumpSquat":{k:n=>/skater/i.test(n)?"latLunge":"jumpSquat",fits:()=>true},
  "ex:jacks":{k:"jacks",fits:()=>true,v:n=>/rope/i.test(n)?"rope":""},
  "ex:highKnees":{k:"highKnees",fits:()=>true},
  "ex:declineSitup":{k:"declineSitup",fits:()=>true},
  "ex:woodchop":{k:"woodchop",fits:()=>true,v:n=>/cable/i.test(n)?"cable":""},
  "ex:thruster":{k:"thruster",fits:()=>true},
  "ex:wallBall":{k:"thruster",fits:()=>true,v:()=>"ball"},
  "ex:slam":{k:"slam",fits:()=>true},
  "ex:kbClean":{k:"kbClean",fits:()=>true,v:n=>/sandbag/i.test(n)?"sand":""},
  "ex:kbSnatch":{k:"kbClean",fits:()=>true,v:n=>/dumbbell/i.test(n)?"db":"snatch"},
  "ex:bear":{k:"bear",fits:()=>true},
  "ex:latLunge":{k:"latLunge",fits:()=>true,v:n=>/cossack/i.test(n)?"cossack":""},
  "ex:hspu":{k:"handstand",fits:()=>true,v:()=>"hspu"},
  "ex:frontLever":{k:"frontLever",fits:()=>true,v:n=>/tuck/i.test(n)?"tuck":""},
  "ex:planche":{k:"planche",fits:()=>true,v:n=>/tuck/i.test(n)?"tuck":/pseudo/i.test(n)?"pp":""},
  "ex:deadHang":{k:n=>/skin/i.test(n)?"skinCat":"pullup",fits:()=>true,v:n=>/skin/i.test(n)?"":"scap"},
  "ex:t2b":{k:n=>/windshield/i.test(n)?"wipers":"t2b",fits:()=>true},
  "ex:pistol":{k:"pistol",fits:()=>true},
  "ex:pike":{k:"pike",fits:()=>true},
  "ex:muscleUp":{k:"muscleUp",fits:()=>true},
  "ex:handstand":{k:"handstand",fits:()=>true},
  "ex:lsit":{k:"lsit",fits:()=>true},
  "ex:dragonFlag":{k:"dragonFlag",fits:()=>true},
  "ex:shrimp":{k:"shrimp",fits:()=>true},
  "ex:getUp":{k:n=>/windmill/i.test(n)?"windmill":"tgu",fits:()=>true}};
const ND_STILL={squat:.8,press:.75,hip:1,bench:.5,deadlift:.15,rdl:.85,ohp:.6,row:.85,pulldown:.85,lunge:.9,thrust:1,benchDb:.5,incline:.5,pullup:.9,cableRow:.9,lateral:.85,curl:.8,pushdown:.7,legPress:.6,legExt:.85,legCurl:.8,goblet:.85,frontSquat:.85,bulgarian:.9,rowDb:.9,cableFly:.8,fly:.8,facePull:.85,revFly:.85,frontRaise:.85,shrug:.8,skull:.8,ohExt:.8,preacher:.75,calf:.9,pushup:.9,dips:.9,benchDip:.9,plank:1,sidePlank:1,bridge:1,bwSquat:.85,stepUp:.6,ausRow:.9,deadBug:.9,birdDog:1,climbers:0,superman:1,wallSit:1,hollow:1,catCow:1,thread:1,wgs:1,hipCircles:.1,deepSquat:1,armCircles:.2,childPose:1,quadStretch:1,hamStretch:1,pigeon:1,calfStretch:1,chestStretch:1,crossBody:1,latStretch:1,neckSide:1,wrist:1,chinTuck:1,shoulderRolls:.2,seatedTwist:1,standingHf:1,fold:1,legsWall:.5,legSwing:.8,inchworm:.7,pressStand:.75,pressSmith:.75,zPress:.6,latSeated:.85,latCable:.85,boxSquat:.85,hack:.8,beltSquat:.85,sumo:.15,trap:.15,kbDead:.15,rackPull:.1,rdlOne:.85,rdlB:.85,kbRdl:.85,floorPress:.5,benchOne:.5,pulldownClose:.85,pullAssist:.9,rowKb:.9,renegade:.9,legPressOne:.6,legExtOne:.85,thrustOne:1,benchSmith:.5,inclineSmith:.5,decline:.5,pushPress:.6,curtsy:.9,curlSeated:.8,zercher:.85,gobletKb:.85,sumoDb:.85,plateRaise:.85,boxSquatBw:.85,cableFlyLow:.8,ohExtCable:.8,chestRow:.9,sealRow:.9,tbar:.9,pecDeck:.85,chestPress:.75,svend:.6,straightArm:.85,machineRow:.85,cableRowOne:.9,backExt:.4,lyingCurl:.85,slideCurl:.6,kickback:.9,cableKick:.85,abductor:.85,nordic:.6,goodMorning:.85,uprightRow:.85,calfSeated:.9,concCurl:.8,inclineCurl:.8,landmine:.6,curlCable:.8,pushdownOne:.7,legCurlOne:.8,calfOne:.9,squatSmith:.85,declineDb:.5,hangRaise:.8,revCrunch:.8,cableCrunch:.7,floorCrunch:.8,abWheel:.7,russianTwist:.25,pallof:.9,kbSwing:.9,burpee:.5,rower:.6,bike:.1,walk:.1,sled:.15,ropes:.1,carry:.1,boxJump:.5,jumpSquat:.4,jacks:.25,highKnees:.13,declineSitup:.5,woodchop:.6,thruster:.8,slam:.3,kbClean:.9,bear:.1,taps:.5,vup:.7,latLunge:.85,t2b:.9,muscleUp:.6,frontLever:1,handstand:.5,pike:.6,lsit:1,dragonFlag:.6,planche:1,pistol:.85,shrimp:.85,bicycle:.3,standCurl:.8,revHyper:.8,yRaise:.8,spiderCurl:.8,donkeyCalf:.9,tibRaise:.9,landRot:.25,windmill:.8,ropeClimb:.2,typewriter:.75,skinCat:.5,wipers:.75,sissy:.8,cableAbd:.85,lpCalf:.9,tgu:.6};
let ndRun=false,ndLast=0;const ndT0=performance.now(),ndReduce=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
function ndTick(now){const els=document.querySelectorAll("svg[data-nd]");if(!els.length){ndRun=false;return}
  if(now-ndLast>=32){ndLast=now;const c=(now-ndT0)/1000,vh=window.innerHeight||800;let drawn=0;
    for(const el of els){if(drawn>=6)break;const r=el.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>vh)continue;drawn++;const k=el.dataset.nd;el.innerHTML=ND.frame(k,ND.timeline(k,c).t,el.dataset.ndv||"")}}
  requestAnimationFrame(ndTick)}
function ndStart(){if(!ndRun&&!ndReduce.matches&&typeof requestAnimationFrame==="function"){ndRun=true;requestAnimationFrame(ndTick)}}
function ndSVG(k,name,size,still,v){const anim=!still&&!ndReduce.matches;const t=anim?ND.timeline(k,(performance.now()-ndT0)/1000).t:ND_STILL[k];if(anim)ndStart();v=v||"";
  return `<svg class="demo nfig" viewBox="0 0 200 200" width="${size||200}" height="${size||200}" aria-label="${anim?"Animated demo":"Demo"}: ${esc(String(name))}" role="img"${anim?` data-nd="${k}"${v?` data-ndv="${v}"`:""}`:""}>${ND.frame(k,t,v)}</svg>`}
function demoSVG(name,size,still){const key=anyDemoKey(name);const nd=key&&ND_MAP[key];if(nd&&nd.fits(String(name||"")))return ndSVG(typeof nd.k==="function"?nd.k(String(name||"")):nd.k,name,size,still,nd.v&&nd.v(String(name||"")));const D=key&&DEMOS[key];if(!D)return"";
  const label=`aria-label="Animated demo: ${esc(String(name))}" role="img"`;
  if(D.breath){const tot=D.breath.reduce((a,x)=>a+x[1],0);let t=0;const kt=[0],rv=[];const r0=24,r1=42;let r=r0;rv.push(r0);
    D.breath.forEach(([l,d])=>{t+=d;kt.push(+(t/tot).toFixed(4));r=/in/i.test(l)?r1:/out/i.test(l)?r0:r;rv.push(r)});
    let acc=0;const texts=D.breath.map(([l,d])=>{const a=acc/tot,b=(acc+d)/tot;acc+=d;const vals=[0,a,a+0.001,b-0.001,b,1].map(x=>+x.toFixed(4));
      return `<text x="50" y="54" text-anchor="middle" class="dt" opacity="0">${esc(l)}<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="${vals.join(";")}" dur="${tot}s" repeatCount="indefinite"/></text>`}).join("");
    return `<svg class="demo" viewBox="0 0 100 100" width="${size||200}" height="${size||200}" ${label}><circle cx="50" cy="50" r="${r0}" class="db"><animate attributeName="r" values="${rv.join(";")}" keyTimes="${kt.join(";")}" dur="${tot}s" repeatCount="indefinite" calcMode="spline" keySplines="${D.breath.map(()=>".45 0 .55 1").join(";")}"/></circle>${texts}</svg>`}
  const F=D.f,loop=!!D.loop,dur=loop?F.length*0.9:4.2;
  // timeline: ease between frames; two-frame moves hold at each end
  const seq=loop?[...F,F[0]]:[F[0],F[1],F[1],F[0],F[0]],kt=loop?seq.map((_,i)=>+(i/(seq.length-1)).toFixed(4)):[0,0.38,0.58,0.95,1];
  const spl=`calcMode="spline" keySplines="${seq.slice(1).map(()=>".45 0 .55 1").join(";")}"`;
  const pt=(f,k,fb)=>f[k]||(fb&&f[fb])||F[0][k]||[50,50];
  const anim=(attr,vals)=>{const v=vals.map(x=>+x.toFixed?+x.toFixed(1):x);return still||v.every(x=>x===v[0])?"":`<animate attributeName="${attr}" values="${v.join(";")}" keyTimes="${kt.join(";")}" dur="${dur}s" repeatCount="indefinite" ${spl}/>`};
  const HL=new Set(D.hl||[]),part={"p-k":"thigh","k-f":"shin","s-e":"upper","e-w":"fore","f-t":"shin"},hlc=(a,b)=>HL.has(part[a.replace(/\d/g,"")+"-"+b.replace(/\d/g,"")])?" hl":"";
  const seg=(a,b,cls,fa)=>{cls+=hlc(a,b);const A=seq.map(f=>pt(f,a,fa)),B=seq.map(f=>pt(f,b));return `<line class="${cls}" x1="${A[0][0]}" y1="${A[0][1]}" x2="${B[0][0]}" y2="${B[0][1]}">${anim("x1",A.map(x=>x[0]))}${anim("y1",A.map(x=>x[1]))}${anim("x2",B.map(x=>x[0]))}${anim("y2",B.map(x=>x[1]))}</line>`};
  const front=!!F[0].s2,mid=(f,a,b)=>{const A=pt(f,a),B=f[b]||F[0][b]||A;return [(A[0]+B[0])/2,(A[1]+B[1])/2]};
  const spine=seq.map(f=>{const S=front?mid(f,"s","s2"):pt(f,"s"),Pp=front?mid(f,"p","p2"):pt(f,"p"),C=f.c||[(S[0]+Pp[0])/2,(S[1]+Pp[1])/2];return `M${S[0].toFixed(1)} ${S[1].toFixed(1)}Q${C[0].toFixed(1)} ${C[1].toFixed(1)} ${Pp[0].toFixed(1)} ${Pp[1].toFixed(1)}`});
  const neck=seq.map(f=>front?mid(f,"s","s2"):pt(f,"s")),H=seq.map(f=>pt(f,"h"));
  const far=front?"":" far";
  let out=`${D.nofloor?"":`<line x1="${D.vb?-20:4}" y1="92" x2="${D.vb?120:96}" y2="92" class="dl"/>`}${D.prop?(typeof D.prop==="function"?D.prop(F[0]):DEMO_PROPS[D.prop]||""):""}`;
  const W1=seq.map(f=>pt(f,"w1")),W2=seq.map(f=>pt(f,"w2","w1")),mv=(arr,dx,dy)=>arr.map(x=>[x[0]+(dx||0),x[1]+(dy||0)]);
  const cable=(a,P)=>`<line class="dcable" x1="${a[0]}" y1="${a[1]}" x2="${P[0][0]}" y2="${P[0][1]}">${anim("x2",P.map(x=>x[0]))}${anim("y2",P.map(x=>x[1]))}</line>`;
  const ball=(P,r,cls)=>`<circle class="${cls}" cx="${P[0][0]}" cy="${P[0][1]}" r="${r}">${anim("cx",P.map(x=>x[0]))}${anim("cy",P.map(x=>x[1]))}</circle>`;
  if(D.anchor)out+=cable(D.anchor,D.anchorTo?seq.map(f=>pt(f,D.anchorTo)):W1);if(D.anchor2)out+=cable(D.anchor2,W2);if(D.landmine)out+=cable(D.landmine,W1).replace("dcable","dbar");
  out+=seg("p2","k2","dlimb"+far,"p")+seg("k2","f2","dlimb"+far)+seg("s2","e2","dlimb"+far,"s")+seg("e2","w2","dlimb"+far);
  if(front)out+=seg("s","s2","dlimb")+seg("p","p2","dlimb");
  out+=`<path class="dspine" d="${spine[0]}">${spine.every(x=>x===spine[0])?"":`${still?"":`<animate attributeName="d" values="${spine.join(";")}" keyTimes="${kt.join(";")}" dur="${dur}s" repeatCount="indefinite" ${spl}/>`}`}</path>`;
  out+=`<line class="dlimb" x1="${neck[0][0]}" y1="${neck[0][1]}" x2="${H[0][0]}" y2="${H[0][1]}">${anim("x1",neck.map(x=>x[0]))}${anim("y1",neck.map(x=>x[1]))}${anim("x2",H.map(x=>x[0]))}${anim("y2",H.map(x=>x[1]))}</line>`;
  out+=seg("p","k1","dlimb")+seg("k1","f1","dlimb")+seg("s","e1","dlimb")+seg("e1","w1","dlimb");
  if(F.some(f=>f.n1))out+=seg("w1","n1","dlimb thin");
  if(F.some(f=>f.t1))out+=seg("f1","t1","dlimb");if(F.some(f=>f.t2))out+=seg("f2","t2","dlimb"+far);
  if(HL.has("torso")){const sp=out.match(/<path class="dspine"[\s\S]*?<\/path>/);if(sp)out=out.replace(sp[0],sp[0].replace('class="dspine"','class="dspine hl"'))}
  if(HL.has("glute"))out+=ball(seq.map(f=>pt(f,"p")),3.4,"dglute");
  const H2=D.hold;if(H2==="bb"){if(front)out+=`<line class="dbar" x1="${W1[0][0]-9}" y1="${W1[0][1]}" x2="${W2[0][0]+9}" y2="${W2[0][1]}">${anim("x1",W1.map(x=>x[0]-9))}${anim("y1",W1.map(x=>x[1]))}${anim("x2",W2.map(x=>x[0]+9))}${anim("y2",W2.map(x=>x[1]))}</line>`;else out+=ball(W1,7.2,"dplate")+ball(W1,2,"dhub")}
  if(H2==="db"||H2==="db1"){out+=ball(W1,3.6,"dobj");if(H2==="db")out+=ball(W2,3.6,"dobj"+far)}
  if(H2==="kb")out+=ball(mv(W1,0,4.5),4.6,"dobj");if(H2==="mb")out+=ball(mv(front?W1.map((x,i)=>[(x[0]+W2[i][0])/2,(x[1]+W2[i][1])/2]):W1,front?0:3,front?0:-1),6,"dobj");
  if(H2==="bag")out+=ball(mv(W1,2,-2),7.5,"dobj");if(H2==="wheel")out+=ball(mv(W1,0,1),4.2,"dplate");
  out+=`<circle class="dhead" cx="${H[0][0]}" cy="${H[0][1]}" r="6.5">${anim("cx",H.map(x=>x[0]))}${anim("cy",H.map(x=>x[1]))}</circle>`;
  return `<svg class="demo" viewBox="${D.vb||"0 0 100 100"}" width="${size||200}" height="${size||200}" ${label}>${out}</svg>`}
const demoTip=name=>{const k=anyDemoKey(name);return k&&DEMOS[k].tip||""};
const demoMuscles=name=>{const k=anyDemoKey(name);return k&&DEMOS[k].m||""};


/* ---------- exercise demos: every exercise gets an animated figure, worked muscles lit up ---------- */
// Poses are built from joint angles so every figure has the same proportions.
// Angles in degrees: limbs 0 = straight down, +90 = forward (the way the figure faces), 180 = up, -90 = backwards.
// Torso: 0 = upright, +90 = leaning forward flat, -90 = lying back (head behind).
const DL={t:26,th:20,sh:20,ua:13,fa:12.5,nk:10};
function fk(o){const R=a=>a*Math.PI/180,go=(A,a,L)=>[A[0]+L*Math.sin(R(a)),A[1]+L*Math.cos(R(a))];
  const t=o.t||0,P=[50,51],S=[P[0]+DL.t*Math.sin(R(t)),P[1]-DL.t*Math.cos(R(t))],ha=o.h??t,H=[S[0]+DL.nk*Math.sin(R(ha)),S[1]-DL.nk*Math.cos(R(ha))];
  const ar=o.ar?t:0,ua1=(o.ua1??0)+ar,fa1=(o.fa1??(o.ua1??0))+ar,ua2=(o.ua2??o.ua1??0)+ar,fa2=(o.fa2??o.fa1??(o.ua2??o.ua1??0))+ar;
  const th1=o.th1??0,sh1=o.sh1??th1,th2=o.th2??th1,sh2=o.sh2??(o.th2!=null?o.th2:sh1);
  const E1=go(S,ua1,DL.ua),W1=go(E1,fa1,DL.fa),E2=go(S,ua2,DL.ua),W2=go(E2,fa2,DL.fa),K1=go(P,th1,DL.th),F1=go(K1,sh1,DL.sh),K2=go(P,th2,DL.th),F2=go(K2,sh2,DL.sh);
  const f={h:H,s:S,p:P,e1:E1,w1:W1,e2:E2,w2:W2,k1:K1,f1:F1,k2:K2,f2:F2};
  // place it: pin one point (an) to a spot (at), or stand the lowest contact points on the floor
  let dx=0,dy=0;
  if(o.at){const a=f[o.an||"f1"];dx=o.at[0]-a[0];dy=o.at[1]-a[1]}
  else{const g=o.g||["f1","f2"];dy=g[0]==="none"?(o.y??0):(o.gy||91)-Math.max(...g.map(k=>f[k][1]));dx=(o.x??50)-P[0]}
  Object.keys(f).forEach(k=>f[k]=[+(f[k][0]+dx).toFixed(1),+(f[k][1]+dy).toFixed(1)]);
  if(o.c)f.c=[+(f.s[0]+(f.p[0]-f.s[0])/2+o.c[0]).toFixed(1),+(f.s[1]+(f.p[1]-f.s[1])/2+o.c[1]).toFixed(1)];
  return f}
const fkm=(base,over)=>fk({...base,...over});
const shiftP=(f,dx,dy)=>{const o={};Object.keys(f).forEach(k=>o[k]=[f[k][0]+dx,f[k][1]+dy]);return o};
// front-view poses (arms out to the sides etc.)
const FR=(o)=>({...P_FRONT,...o});
// props drawn from a frame's joints
const benchUnder=(f,ext)=>{const s=f.s,p=f.p,ang=Math.atan2(p[1]-s[1],p[0]-s[0]),nx=-Math.sin(ang)*5,ny=Math.cos(ang)*5,e=ext||[8,4],ux=Math.cos(ang),uy=Math.sin(ang);
  const a=[s[0]-ux*e[0]+nx,s[1]-uy*e[0]+ny],b=[p[0]+ux*e[1]+nx,p[1]+uy*e[1]+ny];return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="dbench"/><line x1="${(a[0]+3).toFixed(1)}" y1="${(a[1]+2).toFixed(1)}" x2="${(a[0]+3).toFixed(1)}" y2="92" class="dl"/><line x1="${(b[0]-3).toFixed(1)}" y1="${(b[1]+2).toFixed(1)}" x2="${(b[0]-3).toFixed(1)}" y2="92" class="dl"/>`};
const seatAt=(x,y,back)=>`<line x1="${x-9}" y1="${y}" x2="${x+11}" y2="${y}" class="dbench"/><line x1="${x-6}" y1="${y}" x2="${x-6}" y2="92" class="dl"/><line x1="${x+8}" y1="${y}" x2="${x+8}" y2="92" class="dl"/>${back?`<line x1="${x-9}" y1="${y}" x2="${x-12}" y2="${y-26}" class="dbench"/>`:""}`;
const boxAt=(x1,x2,top)=>`<rect x="${x1}" y="${top}" width="${x2-x1}" height="${92-top}" rx="2" class="dp"/>`;
const barAt=(x,y,w)=>`<line x1="${x-(w||16)}" y1="${y}" x2="${x+(w||16)}" y2="${y}" class="dl" style="stroke-width:3;opacity:.55"/>`;
const wallAt=x=>`<line x1="${x}" y1="6" x2="${x}" y2="92" class="dl"/>`;

// standing reference poses
const ST={t:0},
  RACK_BACK={ar:1,ua1:-35,fa1:157},          // bar resting on the upper back
  RACK_FRONT={ar:1,ua1:85,fa1:-100},          // bar across the front of the shoulders
  PRESS_START={ua1:60,fa1:172},               // bar or dumbbells at chin height
  LIE={t:-90,h:-90,th1:75,sh1:-15,g:["f1"]},  // on a flat bench, feet on the floor
  PLANK={t:80,th1:-80,sh1:-80,g:["w1","f1"]}, // straight-arm plank
  HANG={ua1:180,fa1:180,th1:14,sh1:-40,an:"w1",at:[52,9]};
const sq=(o)=>fkm({t:38,th1:84,sh1:-26},o);
const WALK=[{th1:24,sh1:6,th2:-22,sh2:-38,ua1:-20,ua2:20},{th1:-22,sh1:-38,th2:24,sh2:6,ua1:20,ua2:-20}];

// movement patterns: frames (2 = there and back, more = loop), props, what's held, highlighted body parts, muscles, a coaching cue
const EXP={
  squat:{f:[fkm(RACK_BACK,{at:[48,91]}),sq({...RACK_BACK,at:[48,91]})],hold:"bb",hl:["thigh","glute"],m:"Quads · Glutes · Adductors",tip:"Brace, sit down between your hips, knees out over the toes, drive up through the whole foot."},
  frontSquat:{f:[fkm(RACK_FRONT,{at:[48,91]}),fkm(RACK_FRONT,{t:18,th1:90,sh1:-36,at:[48,91]})],hold:"bb",hl:["thigh","glute"],m:"Quads · Glutes · Upper back",tip:"Elbows high, chest tall, sit straight down."},
  gobletSquat:{f:[fk({ar:1,ua1:25,fa1:165,at:[48,91]}),fk({t:24,th1:90,sh1:-34,ar:1,ua1:25,fa1:165,at:[48,91]})],hold:"kb",hl:["thigh","glute"],m:"Quads · Glutes · Core",tip:"Hold the weight at your chest, elbows inside the knees at the bottom."},
  bwSquat:{f:[fk({at:[48,91]}),sq({ua1:90,fa1:90,at:[48,91]})],hl:["thigh","glute"],m:"Quads · Glutes",tip:"Sit back and down, arms forward for balance, knees track over the toes."},
  jumpSquat:{vb:"-6 -10 112 104",f:[fk({at:[48,91]}),sq({ua1:-30,at:[48,91]}),fk({ua1:170,sh1:-12,th1:4,at:[48,82]})],loop:1,hl:["thigh","glute","shin"],m:"Quads · Glutes · Calves",tip:"Dip, then explode up. Land softly back into the squat."},
  legPress:{f:[fk({t:-55,h:-45,th1:160,sh1:72,ua1:-30,fa1:30,g:["p"],gy:76,x:40}),fk({t:-55,h:-45,th1:128,sh1:128,ua1:-30,fa1:30,g:["p"],gy:76,x:40})],prop:f=>benchUnder(f,[6,2]),hl:["thigh","glute"],m:"Quads · Glutes",tip:"Lower until your knees are near your chest without the lower back lifting, press through the heels."},
  splitSquat:{f:[fk({th1:20,sh1:0,th2:-22,sh2:-22,an:"f1",at:[62,91]}),fk({th1:84,sh1:-4,th2:-12,sh2:-86,an:"f1",at:[62,91]})],hl:["thigh","glute"],m:"Quads · Glutes",tip:"Drop the back knee straight down, front shin stays fairly upright."},
  lunge:{f:[fk({at:[50,91]}),fk({th1:84,sh1:-4,th2:-12,sh2:-86,an:"f1",at:[64,91]})],hl:["thigh","glute"],m:"Quads · Glutes",tip:"Long step, back knee lightly to the floor, push back up through the front heel."},
  bulgarian:{f:[fk({th1:14,sh1:2,th2:-34,sh2:-100,an:"f1",at:[64,91]}),fk({th1:84,sh1:-4,th2:-4,sh2:-96,an:"f1",at:[64,91]})],prop:f=>boxAt(f.f2[0]-12,f.f2[0]+5,+(f.f2[1]+2.5).toFixed(1)),hl:["thigh","glute"],m:"Quads · Glutes",tip:"Back foot on the bench, most of your weight on the front leg, sink straight down."},
  pistol:{f:[fk({th2:30,sh2:30,ua1:60,an:"f1",at:[46,91]}),fk({t:36,th1:88,sh1:-32,th2:86,sh2:86,ua1:92,fa1:92,an:"f1",at:[46,91]})],hl:["thigh","glute"],m:"Quads · Glutes · Balance",tip:"Free leg out in front, sit down on one leg with control, heel stays down."},
  shrimp:{f:[fk({th2:-10,sh2:-80,ua1:60,an:"f1",at:[50,91]}),fk({t:34,th1:86,sh1:-28,th2:-30,sh2:-110,ua1:92,fa1:92,an:"f1",at:[50,91]})],hl:["thigh","glute"],m:"Quads · Glutes",tip:"Hold the back foot, lower until the back knee touches down."},
  stepUp:{vb:"-10 -12 120 106",f:[fk({th1:78,sh1:-4,an:"f2",at:[44,91]}),fk({th2:12,sh2:-24,an:"f1",at:[64,73]})],prop:()=>boxAt(54,78,74),hl:["thigh","glute"],m:"Quads · Glutes",tip:"Whole foot on the box, drive through that heel, don't push off the back foot."},
  boxJump:{vb:"-10 -12 120 106",f:[fk({at:[30,91]}),sq({ua1:-40,at:[30,91]}),fkm({t:30,th1:80,sh1:-30,ua1:80,fa1:80},{an:"f1",at:[62,73]}),fk({an:"f1",at:[62,73]})],loop:1,prop:()=>boxAt(52,80,74),hl:["thigh","glute","shin"],m:"Quads · Glutes · Calves",tip:"Swing the arms, jump, land softly with bent knees. Step down, don't jump down."},
  wallSit:{f:[fk({t:0,th1:90,sh1:0,ua1:0,an:"f1",at:[64,91]}),fk({t:0,th1:90,sh1:0,ua1:5,an:"f1",at:[64,91.3]})],prop:f=>wallAt(f.s[0]-4),hl:["thigh"],m:"Quads",tip:"Back flat on the wall, thighs parallel to the floor, hold."},
  legExt:{f:[fk({t:-8,th1:90,sh1:2,ua1:10,g:["p"],gy:62,x:40}),fk({t:-8,th1:90,sh1:86,ua1:10,g:["p"],gy:62,x:40})],prop:()=>seatAt(40,65,1),hl:["thigh"],m:"Quads",tip:"Straighten the legs fully, squeeze, lower slowly."},
  legCurlLying:{f:[fk({t:-88,h:-95,th1:92,sh1:92,ua1:6,fa1:-10,g:["s","p"],gy:68,x:56}),fk({t:-88,h:-95,th1:92,sh1:205,ua1:6,fa1:-10,g:["s","p"],gy:68,x:56})],prop:f=>benchUnder(f,[4,14]),hl:["thigh"],m:"Hamstrings",tip:"Hips pressed into the pad, curl the heels towards your bum, lower slowly."},
  legCurlSeated:{f:[fk({t:-6,th1:90,sh1:84,ua1:10,g:["p"],gy:62,x:40}),fk({t:-6,th1:90,sh1:-10,ua1:10,g:["p"],gy:62,x:40})],prop:()=>seatAt(40,65,1),hl:["thigh"],m:"Hamstrings",tip:"Pull the heels down and under, pause, return slowly."},
  nordic:{f:[fk({th1:0,sh1:-90,ua1:20,an:"k1",at:[40,91]}),fk({t:52,th1:-52,sh1:-90,ua1:130,fa1:118,an:"k1",at:[40,91]})],hl:["thigh"],m:"Hamstrings",tip:"Ankles anchored, lower your body as slowly as you can, catch yourself with your hands."},
  hipThrust:{f:[fk({t:-57,h:-30,th1:128,sh1:25,ua1:83,fa1:61,an:"s",at:[24,71]}),fk({t:-90,h:-60,th1:90,sh1:0,ua1:100,fa1:106,an:"s",at:[24,71]})],prop:f=>boxAt(f.s[0]-16,f.s[0]+2,+(f.s[1]+2).toFixed(1)),hold:"bb",hl:["glute","thigh"],m:"Glutes · Hamstrings",tip:"Upper back on the bench, chin tucked, drive the hips up until your body is flat, squeeze."},
  bridge:{f:[fk({t:-90,h:-90,th1:140,sh1:12,ua1:-90,fa1:-90,g:["s","p"],gy:88,x:52}),fk({t:-62,h:-75,th1:98,sh1:6,ua1:-90,fa1:-90,an:"f1",at:[66,91]})],hl:["glute","thigh"],m:"Glutes · Hamstrings",tip:"Feet flat, push through the heels, squeeze the glutes at the top."},
  bridge1:{f:[fk({t:-90,h:-90,th1:140,sh1:12,th2:150,sh2:150,ua1:-90,fa1:-90,g:["s","p"],gy:88,x:52}),fk({t:-62,h:-75,th1:98,sh1:6,th2:118,sh2:118,ua1:-90,fa1:-90,an:"f1",at:[66,91]})],hl:["glute","thigh"],m:"Glutes · Hamstrings",tip:"One foot down, the other leg up, lift the hips level without twisting."},
  kickback:{f:[fk({t:22,ua1:60,fa1:60,th1:0,sh1:0,an:"f2",at:[50,91]}),fk({t:22,ua1:60,fa1:60,th1:-40,sh1:-28,an:"f2",at:[50,91]})],anchor:[92,86],anchorTo:"f1",hl:["glute"],m:"Glutes",tip:"Slight lean, kick the leg back from the hip, don't arch the lower back."},
  goodMorning:{f:[fkm(RACK_BACK,{at:[48,91]}),fkm(RACK_BACK,{t:74,th1:10,sh1:-4,at:[48,91]})],hold:"bb",hl:["thigh","glute","torso"],m:"Hamstrings · Glutes · Lower back",tip:"Soft knees, push the hips back with a flat back, stand up by squeezing the glutes."},
  rdl:{f:[fk({at:[48,91]}),fk({t:72,th1:12,sh1:-4,at:[48,91]})],hold:"bb",hl:["thigh","glute"],m:"Hamstrings · Glutes",tip:"Bar close to the legs, hips back, flat back, stop when the hamstrings are tight."},
  stiffLeg:{f:[fk({at:[48,91]}),fk({t:80,th1:4,sh1:0,at:[48,91]})],hold:"bb",hl:["thigh","glute"],m:"Hamstrings · Glutes · Lower back",tip:"Legs nearly straight, hinge at the hips with a flat back."},
  deadlift:{f:[fk({t:58,th1:72,sh1:-20,at:[48,91]}),fk({at:[48,91]})],hold:"bb",hl:["thigh","glute","torso"],m:"Glutes · Hamstrings · Back",tip:"Bar over mid-foot, flat back, push the floor away, stand tall."},
  rackPull:{f:[fk({t:40,th1:26,sh1:-10,at:[48,91]}),fk({at:[48,91]})],hold:"bb",prop:()=>`<line x1="54" y1="73" x2="70" y2="73" class="dl" style="stroke-width:3"/>`,hl:["torso","glute"],m:"Upper back · Glutes · Grip",tip:"Start from the pins near the knee, flat back, drive the hips through."},
  backExt:{f:[fk({t:132,h:150,th1:-58,sh1:-60,ar:1,ua1:30,fa1:150,g:["none"],x:46}),fk({t:84,h:90,th1:-58,sh1:-60,ar:1,ua1:30,fa1:150,g:["none"],x:46})],prop:()=>`<rect x="40" y="53" width="14" height="5" rx="2" class="dp"/><line x1="47" y1="58" x2="40" y2="92" class="dl"/><line x1="24" y1="78" x2="34" y2="74" class="dbench"/>`,hl:["torso","glute"],m:"Lower back · Glutes",tip:"Hinge over the pad, lift until your body is in a straight line, don't over-arch."},
  kbSwing:{f:[fk({t:66,th1:22,sh1:-8,ua1:-12,fa1:-12,at:[48,91]}),fk({ua1:96,fa1:96,at:[48,91]})],hold:"kb",hl:["glute","thigh"],m:"Glutes · Hamstrings · Core",tip:"Hike the bell back, snap the hips forward. Arms just guide it to chest height."},
  kbClean:{vb:"-6 -10 112 104",f:[fk({t:66,th1:22,sh1:-8,ua1:-12,fa1:-12,at:[48,91]}),fk({ar:1,ua1:22,fa1:162,at:[48,91]})],hold:"kb",hl:["glute","thigh","upper"],m:"Glutes · Hamstrings · Shoulders",tip:"Swing it back, drive the hips, let the bell land softly on the back of your forearm."},
  kbSnatch:{vb:"-6 -10 112 104",f:[fk({t:66,th1:22,sh1:-8,ua1:-12,fa1:-12,at:[48,91]}),fk({ua1:178,fa1:178,at:[48,91]})],hold:"kb",hl:["glute","upper"],m:"Glutes · Shoulders · Back",tip:"One fluid pull from between the legs to locked out overhead."},
  calfRaise:{f:[{...shiftP(P_STAND,0,0),t1:[57,91],t2:[55,91]},{...shiftP(P_STAND,0,-6),t1:[57,91],t2:[55,91]}],hl:["shin"],m:"Calves",tip:"Rise as high as you can onto the toes, pause, lower all the way down."},
  calfSeated:{f:[{...fk({t:0,th1:90,sh1:0,ua1:30,fa1:120,g:["f1"],x:40}),t1:[67,91]},{...shiftP(fk({t:0,th1:90,sh1:0,ua1:30,fa1:120,g:["f1"],x:40}),0,-5),t1:[67,91]}],prop:()=>seatAt(38,57,0),hl:["shin"],m:"Calves",tip:"Pad on the knees, rise onto the toes, slow on the way down."},

  bench:{f:[fkm(LIE,{ua1:178,fa1:178}),fkm(LIE,{ua1:-14,fa1:172})],prop:f=>benchUnder(f),hold:"bb",hl:["torso","upper"],m:"Chest · Triceps · Front shoulders",tip:"Shoulder blades squeezed, feet planted, lower to the chest, press up and slightly back."},
  benchDb:{f:[fkm(LIE,{ua1:178,fa1:178}),fkm(LIE,{ua1:-14,fa1:172})],prop:f=>benchUnder(f),hold:"db",hl:["torso","upper"],m:"Chest · Triceps · Front shoulders",tip:"Lower the dumbbells to the sides of the chest, press up and together."},
  incline:{f:[fk({t:-56,h:-50,th1:88,sh1:-10,ua1:166,fa1:170,g:["f1"]}),fk({t:-56,h:-50,th1:88,sh1:-10,ua1:-30,fa1:160,g:["f1"]})],prop:f=>benchUnder(f,[6,3]),hold:"bb",hl:["torso","upper"],m:"Upper chest · Front shoulders · Triceps",tip:"Bench at about 30°, lower to the upper chest, press up over the shoulders."},
  inclineDb:{f:[fk({t:-56,h:-50,th1:88,sh1:-10,ua1:166,fa1:170,g:["f1"]}),fk({t:-56,h:-50,th1:88,sh1:-10,ua1:-30,fa1:160,g:["f1"]})],prop:f=>benchUnder(f,[6,3]),hold:"db",hl:["torso","upper"],m:"Upper chest · Front shoulders · Triceps",tip:"Bench at about 30°, dumbbells down to the upper chest, press up."},
  decline:{f:[fk({t:-108,h:-112,th1:108,sh1:34,ua1:178,fa1:178,g:["k1"],gy:66,x:58}),fk({t:-108,h:-112,th1:108,sh1:34,ua1:-4,fa1:176,g:["k1"],gy:66,x:58})],prop:f=>benchUnder(f,[6,12]),hold:"bb",hl:["torso","upper"],m:"Lower chest · Triceps",tip:"Feet hooked in, lower to the lower chest, press up."},
  skull:{f:[fkm(LIE,{ua1:172,fa1:172}),fkm(LIE,{ua1:160,fa1:-76})],prop:f=>benchUnder(f),hold:"bb",hl:["upper"],m:"Triceps",tip:"Upper arms still, bend only at the elbows to bring the bar to your forehead."},
  chestMachine:{f:[fk({t:-6,th1:90,sh1:0,ua1:-50,fa1:86,g:["p"],gy:62,x:40}),fk({t:-6,th1:90,sh1:0,ua1:86,fa1:86,g:["p"],gy:62,x:40})],prop:()=>seatAt(40,65,1),hl:["torso","upper"],m:"Chest · Triceps",tip:"Handles at mid-chest, press out to almost straight, control the way back."},
  fly:{f:[FR({e1:[29,30],w1:[17,35],e2:[71,30],w2:[83,35]}),FR({e1:[37,31],w1:[48,32],e2:[63,31],w2:[52,32]})],hold:"db",hl:["torso"],m:"Chest",tip:"Slight bend in the elbows, open wide until you feel the stretch, hug back together."},
  cableFly:{f:[FR({e1:[29,26],w1:[17,23],e2:[71,26],w2:[83,23]}),FR({e1:[37,33],w1:[48,38],e2:[63,33],w2:[52,38]})],anchor:[6,8],anchor2:[94,8],hl:["torso"],m:"Chest",tip:"Step forward, slight lean, bring the hands together in a wide hug."},
  cableFlyLow:{f:[FR({e1:[30,40],w1:[19,48],e2:[70,40],w2:[81,48]}),FR({e1:[37,30],w1:[48,24],e2:[63,30],w2:[52,24]})],anchor:[6,90],anchor2:[94,90],hl:["torso"],m:"Upper chest",tip:"Hands sweep from low by the hips up to chin height."},
  revFly:{f:[FR({e1:[37,31],w1:[48,32],e2:[63,31],w2:[52,32]}),FR({e1:[29,28],w1:[17,28],e2:[71,28],w2:[83,28]})],hold:"db",hl:["upper"],m:"Rear shoulders · Upper back",tip:"Lead with the elbows out to the sides, squeeze the shoulder blades."},
  pushup:{f:[fkm(PLANK,{x:44}),fkm(PLANK,{ua1:-62,fa1:24,th1:-84,sh1:-84,x:44})],hl:["torso","upper"],m:"Chest · Triceps · Core",tip:"Straight line from head to heels, lower the chest between the hands, push the floor away."},
  pushupIncline:{f:[fk({t:62,th1:-100,sh1:-100,an:"w1",at:[72,72]}),fk({t:66,th1:-104,sh1:-104,ua1:-66,fa1:16,an:"w1",at:[72,72]})],prop:()=>boxAt(62,84,73),hl:["torso","upper"],m:"Chest · Triceps",tip:"Hands on a bench, body straight, chest to the edge."},
  pushupDecline:{f:[fk({t:96,th1:-72,sh1:-72,an:"w1",at:[72,91]}),fk({t:98,th1:-70,sh1:-70,ua1:-60,fa1:26,an:"w1",at:[72,91]})],prop:f=>boxAt(f.f1[0]-12,f.f1[0]+4,+(f.f1[1]+2).toFixed(1)),hl:["torso","upper"],m:"Upper chest · Shoulders · Triceps",tip:"Feet up on a bench, keep the hips from sagging."},
  pike:{f:[fk({t:128,h:150,th1:-42,sh1:-42,an:"w1",at:[66,91]}),fk({t:128,h:150,th1:-42,sh1:-42,ua1:-54,fa1:36,an:"w1",at:[66,91]})],hl:["upper"],m:"Shoulders · Triceps",tip:"Hips high, lower the top of your head towards the floor between your hands."},
  hspu:{vb:"-10 -12 120 106",f:[fk({t:180,h:180,th1:180,sh1:180,an:"w1",at:[58,91]}),fk({t:180,h:180,th1:180,sh1:180,ua1:-52,fa1:34,an:"w1",at:[58,91]})],prop:f=>wallAt(f.p[0]-5),hl:["upper"],m:"Shoulders · Triceps",tip:"Kick up to the wall, lower your head to the floor with control, press back up."},
  handstand:{vb:"-10 -12 120 106",f:[fk({t:180,h:180,th1:180,sh1:180,an:"w1",at:[58,91]}),fk({t:178,h:180,th1:182,sh1:182,an:"w1",at:[58,91]})],prop:f=>wallAt(f.p[0]-5),hl:["upper","torso"],m:"Shoulders · Core",tip:"Push tall through the shoulders, squeeze glutes and legs together."},
  planche:{f:[fkm(PLANK,{ua1:-22,fa1:-22,x:44}),fkm(PLANK,{ua1:-28,fa1:-28,x:42})],hl:["upper","torso"],m:"Shoulders · Core",tip:"Lean the shoulders forward past the hands, arms straight, body tight."},
  dip:{f:[fk({t:6,ua1:0,fa1:0,th1:12,sh1:-70,an:"w1",at:[52,50]}),fk({t:22,ua1:-96,fa1:38,th1:20,sh1:-70,an:"w1",at:[52,50]})],prop:()=>barAt(52,51,18),hl:["torso","upper"],m:"Chest · Triceps · Shoulders",tip:"Lower until the shoulders are just below the elbows, press back up to straight arms."},
  dipTri:{f:[fk({t:0,ua1:0,fa1:0,th1:8,sh1:-60,an:"w1",at:[52,50]}),fk({t:6,ua1:-98,fa1:32,th1:10,sh1:-60,an:"w1",at:[52,50]})],prop:()=>barAt(52,51,18),hl:["upper"],m:"Triceps · Chest",tip:"Stay upright, elbows tucked back, lower then lock out."},
  benchDip:{f:[fk({t:0,ua1:-10,fa1:-10,th1:80,sh1:4,an:"w1",at:[36,66]}),fk({t:0,ua1:-104,fa1:12,th1:60,sh1:-16,an:"w1",at:[36,66]})],prop:()=>boxAt(18,38,67),hl:["upper"],m:"Triceps",tip:"Hands on the bench behind you, bend the elbows straight back, keep the hips close."},

  pullup:{vb:"-12 -18 124 124",f:[fkm(HANG,{}),fkm(HANG,{ua1:30,fa1:174,th1:14,sh1:-30})],prop:()=>barAt(52,9,22),hl:["torso","upper","fore"],m:"Lats · Biceps · Upper back",tip:"From a dead hang, pull your chest towards the bar, lower all the way down."},
  muscleUp:{vb:"-12 -18 124 124",f:[fkm(HANG,{}),fkm(HANG,{ua1:30,fa1:174,th1:14,sh1:-30}),fk({t:22,ua1:0,fa1:0,th1:16,sh1:-14,an:"w1",at:[52,9]})],loop:1,prop:()=>barAt(52,9,22),hl:["torso","upper"],m:"Lats · Chest · Triceps",tip:"Explosive pull to the hips, roll the wrists over, press to straight arms."},
  deadHang:{vb:"-12 -18 124 124",f:[fkm(HANG,{}),fkm(HANG,{at:[52,9],ua1:178,fa1:180})],prop:()=>barAt(52,9,22),hl:["fore","upper"],m:"Grip · Shoulders",tip:"Hang relaxed with straight arms, shoulders slightly engaged."},
  frontLever:{f:[fk({t:-90,h:-90,th1:90,sh1:90,ua1:-170,fa1:-170,an:"w1",at:[36,10]}),fk({t:-92,h:-92,th1:92,sh1:92,ua1:-170,fa1:-170,an:"w1",at:[36,10]})],prop:()=>barAt(36,10,18),hl:["torso","upper"],m:"Lats · Core",tip:"Arms straight, pull the bar down to your hips, body flat and rigid."},
  pulldown:{f:[fk({t:-6,th1:90,sh1:0,ua1:172,fa1:178,g:["p"],gy:62,x:44}),fk({t:-12,th1:90,sh1:0,ua1:18,fa1:162,g:["p"],gy:62,x:44})],prop:()=>seatAt(44,65,0),anchor:[54,2],hl:["torso","upper"],m:"Lats · Biceps",tip:"Lean back slightly, pull the bar to your upper chest, elbows down and back."},
  straightPull:{f:[fk({t:22,ua1:150,fa1:150,at:[46,91]}),fk({t:22,ua1:12,fa1:12,at:[46,91]})],anchor:[84,4],hl:["torso"],m:"Lats",tip:"Arms straight, sweep the bar down to your thighs."},
  row:{f:[fk({t:62,th1:16,sh1:-8,ua1:0,fa1:0,at:[46,91]}),fk({t:62,th1:16,sh1:-8,ua1:-64,fa1:14,at:[46,91]})],hold:"bb",hl:["torso","upper"],m:"Upper back · Lats · Biceps",tip:"Flat back, pull the bar to your lower ribs, squeeze the shoulder blades."},
  rowDb:{f:[fk({t:70,th1:16,sh1:-8,ua1:0,fa1:0,ua2:60,fa2:0,at:[42,91]}),fk({t:70,th1:16,sh1:-8,ua1:-70,fa1:14,ua2:60,fa2:0,at:[42,91]})],hold:"db1",prop:()=>boxAt(64,90,74),hl:["torso","upper"],m:"Lats · Upper back · Biceps",tip:"Support hand on the bench, pull the dumbbell to your hip."},
  cableRow:{f:[fk({t:22,th1:84,sh1:72,ua1:84,fa1:84,g:["p"],gy:78,x:34}),fk({t:-12,th1:84,sh1:72,ua1:-42,fa1:84,g:["p"],gy:78,x:34})],prop:()=>`<line x1="24" y1="81" x2="46" y2="81" class="dbench"/>`,anchor:[94,74],hl:["torso","upper"],m:"Upper back · Lats · Biceps",tip:"Sit tall, pull the handle to your belly, shoulders back and down."},
  ausRow:{f:[fk({t:74,th1:-106,sh1:-106,ua1:172,fa1:172,an:"w1",at:[70,48]}),fk({t:74,th1:-106,sh1:-106,ua1:-150,fa1:150,an:"w1",at:[70,48]})],prop:()=>barAt(70,48,16)+`<line x1="56" y1="48" x2="56" y2="92" class="dl"/><line x1="84" y1="48" x2="84" y2="92" class="dl"/>`,hl:["torso","upper"],m:"Upper back · Lats · Biceps",tip:"Body straight under the bar, pull your chest up to it."},
  facePull:{f:[fk({ua1:90,fa1:90,at:[46,91]}),fk({ua1:-92,fa1:150,at:[46,91]})],anchor:[94,22],hl:["upper"],m:"Rear shoulders · Upper back",tip:"Rope at face height, pull towards your eyes with elbows high, thumbs back."},

  ohp:{vb:"-6 -10 112 104",f:[fkm(PRESS_START,{at:[48,91]}),fk({ua1:178,fa1:178,at:[48,91]})],hold:"bb",hl:["upper"],m:"Shoulders · Triceps · Upper chest",tip:"Squeeze glutes, press straight up, move your head through once the bar passes it."},
  ohpSeated:{f:[fk({...PRESS_START,t:0,th1:90,sh1:0,g:["f1"],x:44}),fk({ua1:178,fa1:178,t:0,th1:90,sh1:0,g:["f1"],x:44})],prop:f=>seatAt(44,+(f.p[1]+3).toFixed(1),1),hold:"db",hl:["upper"],m:"Shoulders · Triceps",tip:"Back on the pad, press up until the arms are straight, lower to chin height."},
  landminePress:{vb:"-6 -10 112 104",f:[fk({t:8,th1:14,sh1:0,th2:-14,sh2:-14,ua1:40,fa1:170,an:"f2",at:[40,91]}),fk({t:14,th1:14,sh1:0,th2:-14,sh2:-14,ua1:138,fa1:138,an:"f2",at:[40,91]})],landmine:[8,91],hl:["upper"],m:"Shoulders · Upper chest · Core",tip:"Staggered stance, press up and forward, finish with a long arm."},
  lateral:{f:[FR({}),FR({e1:[30,27],w1:[18,27],e2:[70,27],w2:[82,27]})],hold:"db",hl:["upper"],m:"Side shoulders",tip:"Slight lean forward, lift out to the sides to shoulder height, lead with the elbows."},
  frontRaise:{f:[fk({at:[48,91]}),fk({ua1:90,fa1:90,at:[48,91]})],hold:"db",hl:["upper"],m:"Front shoulders",tip:"Arms nearly straight, raise to shoulder height, lower slowly."},
  uprightRow:{f:[FR({e1:[42,39],w1:[47,50],e2:[58,39],w2:[53,50]}),FR({e1:[30,23],w1:[45,29],e2:[70,23],w2:[55,29]})],hold:"bb",hl:["upper"],m:"Side shoulders · Traps",tip:"Pull the bar up close to your body, elbows lead and stay above the hands."},
  shrug:{f:[FR({}),FR({s:[42,21],s2:[58,21],e1:[40,34],w1:[39,46],e2:[60,34],w2:[61,46],h:[50,11]})],hold:"db",hl:["torso"],m:"Traps",tip:"Shoulders straight up towards the ears, pause, lower. No rolling."},

  curl:{f:[fk({at:[48,91]}),fk({ua1:4,fa1:150,at:[48,91]})],hold:"db",hl:["upper"],m:"Biceps · Forearms",tip:"Elbows pinned to your sides, curl up, lower all the way down slowly."},
  curlBar:{f:[fk({at:[48,91]}),fk({ua1:4,fa1:150,at:[48,91]})],hold:"bb",hl:["upper"],m:"Biceps · Forearms",tip:"Elbows still, no swinging, full range."},
  curlCable:{f:[fk({at:[48,91]}),fk({ua1:4,fa1:150,at:[48,91]})],anchor:[60,90],hl:["upper"],m:"Biceps",tip:"Step back from the cable, elbows still, squeeze at the top."},
  curlIncline:{f:[fk({t:-38,h:-30,th1:88,sh1:-8,ua1:-14,fa1:-14,g:["f1"]}),fk({t:-38,h:-30,th1:88,sh1:-8,ua1:-14,fa1:136,g:["f1"]})],prop:f=>benchUnder(f,[6,3]),hold:"db",hl:["upper"],m:"Biceps (long head)",tip:"Lie back on an incline, arms hang straight down, curl without moving the elbows."},
  preacher:{f:[fk({t:6,th1:90,sh1:0,ua1:44,fa1:46,g:["p"],gy:64,x:40}),fk({t:6,th1:90,sh1:0,ua1:44,fa1:168,g:["p"],gy:64,x:40})],prop:f=>seatAt(40,67,0)+`<line x1="${f.s[0]+1}" y1="${f.s[1]+6}" x2="${f.e1[0]+3}" y2="${f.e1[1]+4}" class="dbench"/>`,hold:"bb",hl:["upper"],m:"Biceps",tip:"Arms on the pad, curl up, lower until the arms are nearly straight."},
  concCurl:{f:[fk({t:38,th1:90,sh1:-4,ua1:12,fa1:12,g:["f1"],x:42}),fk({t:38,th1:90,sh1:-4,ua1:12,fa1:150,g:["f1"],x:42})],prop:f=>seatAt(40,+(f.p[1]+3).toFixed(1),0),hold:"db1",hl:["upper"],m:"Biceps",tip:"Elbow against the inner thigh, curl up slowly, squeeze."},
  pushdown:{f:[fk({t:10,ua1:4,fa1:140,at:[46,91]}),fk({t:10,ua1:4,fa1:4,at:[46,91]})],anchor:[60,2],hl:["upper"],m:"Triceps",tip:"Elbows pinned to your sides, push down to straight arms, control the way up."},
  ohExt:{vb:"-6 -10 112 104",f:[fk({ua1:172,fa1:-14,at:[48,91]}),fk({ua1:172,fa1:176,at:[48,91]})],hold:"db1",hl:["upper"],m:"Triceps (long head)",tip:"Elbows pointing up, lower the weight behind your head, straighten fully."},

  plank:{f:[fk({t:80,th1:-80,sh1:-80,ua1:0,fa1:90,an:"e1",at:[70,91]}),fk({t:80,th1:-80,sh1:-80,ua1:0,fa1:90,an:"e1",at:[70,90.5]})],hl:["torso"],m:"Core · Shoulders",tip:"Elbows under shoulders, squeeze glutes and abs, straight line from head to heels."},
  sidePlank:{f:[{h:[77,55],s:[69,62],p:[45,74],e1:[69,90],w1:[79,90],e2:[57,58],w2:[49,68],k1:[30,82],f1:[14,90],k2:[30,81],f2:[14,89]},{h:[77,53],s:[69,60],p:[45,70],e1:[69,90],w1:[79,90],e2:[57,56],w2:[49,66],k1:[30,80],f1:[14,90],k2:[30,79],f2:[14,89]}],hl:["torso"],m:"Obliques · Core",tip:"Elbow under the shoulder, lift the hips so your body is a straight line."},
  hangRaise:{vb:"-12 -18 124 124",f:[fkm(HANG,{th1:4,sh1:4}),fkm(HANG,{th1:92,sh1:92})],prop:()=>barAt(52,9,22),hl:["torso","thigh"],m:"Lower abs · Hip flexors",tip:"Hang still, lift the legs to hip height without swinging, lower slowly."},
  t2b:{vb:"-12 -18 124 124",f:[fkm(HANG,{th1:4,sh1:4}),fkm(HANG,{t:-22,th1:150,sh1:168})],prop:()=>barAt(52,9,22),hl:["torso"],m:"Abs · Lats",tip:"Pull the bar down and lift your toes to touch it."},
  cableCrunch:{f:[fk({t:12,th1:0,sh1:-90,ar:1,ua1:172,fa1:-20,g:["k1","f1"],x:44}),fk({t:82,th1:0,sh1:-90,ar:1,ua1:172,fa1:-20,g:["k1","f1"],x:44})],anchor:[58,2],hl:["torso"],m:"Abs",tip:"Kneel, rope by your head, curl your ribs down towards your hips."},
  abWheel:{f:[fk({t:40,th1:0,sh1:-90,ua1:0,fa1:0,an:"k1",at:[38,91]}),fk({t:84,th1:-64,sh1:-90,ua1:108,fa1:108,an:"k1",at:[38,91]})],hold:"wheel",hl:["torso"],m:"Abs · Lats",tip:"Roll out as far as you can without the lower back sagging, pull back with the abs."},
  deadBug:{f:[fk({t:-90,h:-90,ua1:180,fa1:180,th1:180,sh1:90,g:["s","p"],gy:88}),fk({t:-90,h:-90,ua1:-96,fa1:-96,ua2:180,fa2:180,th1:180,sh1:90,th2:96,sh2:96,g:["s","p"],gy:88})],hl:["torso"],m:"Deep core",tip:"Lower back pressed down, slowly reach the opposite arm and leg away."},
  pallof:{f:[fk({ua1:24,fa1:150,at:[48,91]}),fk({ua1:90,fa1:90,at:[48,91]})],anchor:[50,40],hl:["torso"],m:"Obliques · Core",tip:"Stand side-on to the cable, press the handle straight out and resist the twist."},
  twist:{f:[FR({h:[48,28],s:[40,38],s2:[56,38],p:[45,64],p2:[55,64],e1:[36,48],w1:[34,56],e2:[48,50],w2:[36,56],k1:[42,60],f1:[40,74],k2:[58,60],f2:[60,74]}),FR({h:[52,28],s:[44,38],s2:[60,38],p:[45,64],p2:[55,64],e1:[52,50],w1:[64,56],e2:[64,48],w2:[66,56],k1:[42,60],f1:[40,74],k2:[58,60],f2:[60,74]})],hold:"mb",hl:["torso"],m:"Obliques",tip:"Lean back, feet up if you can, rotate the weight side to side."},
  declineSitup:{f:[fk({t:-112,h:-116,th1:116,sh1:40,ar:1,ua1:150,fa1:-40,g:["k1"],gy:62,x:58}),fk({t:-14,h:-10,th1:116,sh1:40,ar:1,ua1:150,fa1:-40,g:["k1"],gy:62,x:58})],prop:()=>`<line x1="16" y1="80" x2="72" y2="62" class="dbench"/><line x1="24" y1="80" x2="24" y2="92" class="dl"/><line x1="66" y1="66" x2="66" y2="92" class="dl"/>`,hl:["torso"],m:"Abs",tip:"Feet hooked, curl up one vertebra at a time, lower with control."},
  hollow:{f:[fk({t:-74,h:-70,ua1:-80,fa1:-80,th1:100,sh1:100,g:["p"],gy:88}),fk({t:-76,h:-72,ua1:-82,fa1:-82,th1:102,sh1:102,g:["p"],gy:88})],hl:["torso"],m:"Abs · Deep core",tip:"Lower back glued down, arms and legs long and low, hold."},
  birdDog:{f:[P_QUAD,pose(P_QUAD,{e1:[78,62],w1:[90,60],k2:[18,70],f2:[2,70]})],hl:["torso","glute"],m:"Core · Glutes · Lower back",tip:"Reach the opposite arm and leg long, hips level, pause, swap."},
  superman:{f:[fk({t:90,h:92,ua1:90,fa1:90,th1:-90,sh1:-90,g:["s","p"],gy:88,x:40}),fk({t:80,h:76,ua1:104,fa1:104,th1:-98,sh1:-100,g:["p"],gy:88,x:40})],hl:["torso","glute"],m:"Lower back · Glutes",tip:"Lying face down, lift chest, arms and legs together, hold briefly."},
  lsit:{f:[fk({t:-6,th1:90,sh1:90,ua1:-6,fa1:-6,an:"w1",at:[48,80]}),fk({t:-6,th1:94,sh1:94,ua1:-6,fa1:-6,an:"w1",at:[48,79.5]})],prop:()=>`<path d="M40 92V81H56V92" class="dbench" fill="none"/>`,hl:["torso","thigh"],m:"Abs · Hip flexors · Triceps",tip:"Hands by your hips, push down, lift the legs straight out in front."},
  dragonFlag:{f:[fk({t:-162,h:-160,th1:18,sh1:18,ua1:-130,fa1:-60,an:"s",at:[28,78]}),fk({t:-112,h:-115,th1:68,sh1:68,ua1:-130,fa1:-60,an:"s",at:[28,78]})],prop:()=>`<line x1="10" y1="83" x2="64" y2="83" class="dbench"/><line x1="16" y1="83" x2="16" y2="92" class="dl"/><line x1="58" y1="83" x2="58" y2="92" class="dl"/>`,hl:["torso"],m:"Abs · Core",tip:"Grip behind your head, body straight from shoulders to toes, lower as one piece."},
  woodchop:{f:[FR({h:[52,14],e1:[56,18],w1:[66,10],e2:[66,22],w2:[70,10]}),FR({h:[47,16],s:[40,27],s2:[56,27],e1:[34,40],w1:[28,52],e2:[42,42],w2:[30,52],k1:[42,73],k2:[57,72]})],hold:"mb",hl:["torso"],m:"Obliques · Core",tip:"Rotate from the hips and trunk, chop diagonally from high to low."},
  rollout:null,

  carry:{f:WALK.map(w=>fk({...w,ua1:2,fa1:2,ua2:-2,fa2:-2})),loop:1,hold:"db",hl:["fore","torso"],m:"Grip · Traps · Core",tip:"Stand tall, shoulders back, walk with short controlled steps."},
  suitcase:{f:WALK.map(w=>fk({...w,ua1:2,fa1:2})),loop:1,hold:"db1",hl:["torso","fore"],m:"Obliques · Grip",tip:"Weight in one hand, don't lean towards it, walk tall."},
  sandbag:{f:WALK.map(w=>fk({...w,ar:1,ua1:30,fa1:110,ua2:30,fa2:110})),loop:1,hold:"bag",hl:["torso","upper"],m:"Core · Upper back · Legs",tip:"Hug the bag high on your chest, walk tall."},
  walk:{f:WALK.map(w=>fk(w)),loop:1,prop:()=>`<line x1="10" y1="94" x2="90" y2="86" class="dbench"/>`,hl:["thigh","shin","glute"],m:"Legs · Cardio",tip:"Brisk pace on an incline, don't hold on to the rails."},
  sledPush:{f:WALK.map(w=>fk({...w,t:52,ua1:66,fa1:84,ua2:66,fa2:84})),loop:1,prop:()=>`<rect x="78" y="60" width="12" height="32" rx="2" class="dp"/>`,hl:["thigh","glute"],m:"Quads · Glutes · Cardio",tip:"Arms long, low body angle, drive hard with short fast steps."},
  sledPull:{f:WALK.map(w=>fk({...w,t:-14,ua1:72,fa1:80,ua2:72,fa2:80})),loop:1,anchor:[96,80],hl:["thigh","upper"],m:"Quads · Back · Cardio",tip:"Lean back, walk backwards pulling the rope or straps."},
  rower:{f:[fk({t:28,h:20,th1:148,sh1:28,ua1:88,fa1:88,g:["p"],gy:80,x:46}),fk({t:-24,h:-16,th1:94,sh1:94,ua1:-42,fa1:84,g:["p"],gy:80,x:30})],prop:()=>`<line x1="14" y1="84" x2="88" y2="84" class="dbench"/>`,anchor:[94,74],hl:["thigh","torso","upper"],m:"Legs · Back · Cardio",tip:"Legs, then lean back, then arms. Reverse on the way forward."},
  bike:{f:[fk({t:18,th1:66,sh1:-12,th2:110,sh2:24,ua1:70,fa1:70,ua2:40,fa2:40,g:["p"],gy:56,x:40}),fk({t:18,th1:110,sh1:24,th2:66,sh2:-12,ua1:40,fa1:40,ua2:70,fa2:70,g:["p"],gy:56,x:40})],loop:1,prop:()=>`<line x1="34" y1="59" x2="46" y2="59" class="dbench"/><line x1="40" y1="59" x2="56" y2="92" class="dl"/><circle cx="60" cy="74" r="9" class="dp"/>`,hl:["thigh"],m:"Legs · Cardio",tip:"Push and pull with arms and legs together. Sprint or steady."},
  ropes:{f:[fk({t:30,th1:46,sh1:-22,ua1:78,fa1:100,ua2:36,fa2:50,at:[40,91]}),fk({t:30,th1:46,sh1:-22,ua1:36,fa1:50,ua2:78,fa2:100,at:[40,91]})],loop:1,anchor:[96,88],anchor2:[96,88],hl:["upper","torso"],m:"Shoulders · Arms · Cardio",tip:"Athletic half squat, whip the ropes in fast alternating waves."},
  burpee:{vb:"-6 -10 112 104",f:[fk({at:[50,91]}),fk({t:62,th1:122,sh1:-34,ua1:0,fa1:0,at:[50,91]}),fkm(PLANK,{x:36}),fk({ua1:172,fa1:172,th1:4,sh1:-10,at:[50,83]})],loop:1,hl:["thigh","torso","upper"],m:"Full body · Cardio",tip:"Squat down, jump the feet back, (push-up), jump them in, jump up."},
  jacks:{vb:"-6 -10 112 104",f:[FR({}),FR({e1:[33,14],w1:[29,2],e2:[67,14],w2:[71,2],k1:[38,72],f1:[30,91],k2:[62,72],f2:[70,91]})],loop:0,hl:["thigh","upper"],m:"Full body · Cardio",tip:"Jump feet wide as the arms go up, jump back in."},
  highKnees:{f:[fk({th1:92,sh1:0,ua1:-30,fa1:70,ua2:40,fa2:120,g:["f2"]}),fk({th2:92,sh2:0,ua2:-30,fa2:70,ua1:40,fa1:120,g:["f1"]})],loop:1,hl:["thigh"],m:"Hip flexors · Cardio",tip:"Drive the knees to hip height, quick feet, pump the arms."},
  climbers:{f:[fkm(PLANK,{th1:40,sh1:-40,x:44}),fkm(PLANK,{th2:40,sh2:-40,x:44})],loop:1,hl:["torso","thigh"],m:"Core · Cardio",tip:"Hands under shoulders, drive the knees to the chest one after the other."},
  bear:{f:[{...P_QUAD,p:[36,66],k1:[44,84],f1:[24,90],k2:[32,85],f2:[16,90],e1:[72,76],w1:[74,89],e2:[64,76],w2:[62,89]},{...P_QUAD,p:[38,66],k1:[34,85],f1:[18,90],k2:[44,84],f2:[26,90],e1:[64,76],w1:[62,89],e2:[72,76],w2:[74,89]}],loop:1,hl:["torso","upper","thigh"],m:"Core · Shoulders · Legs",tip:"Knees hovering an inch off the floor, crawl with opposite hand and foot."},
  slam:{vb:"-6 -10 112 104",f:[fk({ua1:172,fa1:172,at:[48,91]}),fk({t:70,th1:30,sh1:-14,ua1:14,fa1:14,at:[48,91]})],hold:"mb",hl:["torso","upper"],m:"Core · Lats · Cardio",tip:"Reach tall, slam the ball down hard in front of you, squat to pick it up."},
  wallBall:{vb:"-6 -10 112 104",f:[sq({ar:1,ua1:20,fa1:165,at:[44,91]}),fk({ua1:160,fa1:166,at:[44,91]})],hold:"mb",prop:()=>wallAt(84),hl:["thigh","glute","upper"],m:"Legs · Shoulders · Cardio",tip:"Squat with the ball at your chest, drive up and throw it to the target."},
  thruster:{vb:"-6 -10 112 104",f:[fkm(RACK_FRONT,{t:18,th1:90,sh1:-36,at:[48,91]}),fkm(RACK_FRONT,{at:[48,91]}),fk({ua1:178,fa1:178,at:[48,91]})],loop:1,hold:"bb",hl:["thigh","glute","upper"],m:"Legs · Shoulders",tip:"Front squat, then use the drive up to press the bar overhead in one move."},
  getUp:{vb:"-6 -10 112 104",f:[fk({t:-90,h:-90,th1:150,sh1:20,th2:92,sh2:92,ua1:180,fa1:180,ua2:-140,fa2:-140,g:["s","p"],gy:88}),fk({t:-40,h:-40,th1:150,sh1:20,th2:92,sh2:92,ua1:180,fa1:180,ua2:-170,fa2:-170,g:["p"],gy:88}),fk({th1:84,sh1:-4,th2:-12,sh2:-86,ua1:180,fa1:180,an:"f1",at:[64,91]}),fk({ua1:180,fa1:180,at:[52,91]})],loop:1,hold:"kb",hl:["torso","upper"],m:"Full body · Shoulders · Core",tip:"Eyes on the bell, arm locked out the whole way. Slow and controlled."},
  latLunge:{f:[FR({e1:[42,40],w1:[48,48],e2:[58,40],w2:[52,48]}),FR({h:[42,30],s:[34,40],s2:[50,40],p:[38,64],p2:[48,64],e1:[38,52],w1:[44,56],e2:[50,52],w2:[46,56],k1:[28,75],f1:[26,91],k2:[62,77],f2:[76,91]})],hl:["thigh","glute"],m:"Quads · Glutes · Adductors",tip:"Step wide, sit back into one hip, other leg straight, push back to the middle."},
  abductor:{f:[FR({h:[50,28],s:[42,38],s2:[58,38],p:[45,64],p2:[55,64],e1:[38,50],w1:[38,62],e2:[62,50],w2:[62,62],k1:[39,68],f1:[41,90],k2:[61,68],f2:[59,90]}),FR({h:[50,28],s:[42,38],s2:[58,38],p:[45,64],p2:[55,64],e1:[38,50],w1:[38,62],e2:[62,50],w2:[62,62],k1:[29,68],f1:[35,90],k2:[71,68],f2:[65,90]})],prop:()=>`<line x1="34" y1="67" x2="66" y2="67" class="dbench"/>`,hl:["glute","thigh"],m:"Glutes (side) · Hip abductors",tip:"Sit tall, push the knees out against the pads, return slowly."}
};
delete EXP.rollout;
// which pattern (and what's held) for each exercise in the library
const EX_PAT={"Paused bench press":"bench","Larsen press":"bench","Spoto press":"bench","Reverse-grip bench press":"bench","Pin press":"bench","Decline dumbbell press":"benchDb","Single-arm dumbbell bench press":"benchDb","Incline dumbbell fly":"fly","Cable crossover":"cableFly","Incline cable fly":"cableFly","Single-arm cable fly":"cableFly","Plate-loaded chest press":"chestMachine","Seated machine fly":"fly","Deficit push-up":"pushup","Weighted push-up":"pushup","Weighted dips":"dip","Svend press":"chestMachine","Seal row":"row","Yates row":"row","Meadows row":"row","Kroc row":"rowDb","Renegade row":"rowDb","Inverted row":"ausRow","Wide-grip lat pulldown":"pulldown","Single-arm lat pulldown":"pulldown","Weighted pull-up":"pullup","Weighted chin-up":"pullup","Neutral-grip pull-up":"pullup","Cable pullover":"straightPull","Dumbbell pullover":"straightPull","Machine pullover":"straightPull","High row machine":"cableRow","Low row machine":"cableRow","Wide-grip seated cable row":"cableRow","Snatch-grip deadlift":"deadlift","Deficit deadlift":"deadlift","Block pull":"rackPull","Hyperextension":"backExt","Reverse hyperextension":"backExt","Push press":"ohp","Z press":"ohpSeated","Standing dumbbell shoulder press":"ohpSeated","Single-arm dumbbell shoulder press":"ohpSeated","Smith machine shoulder press":"ohpSeated","Lean-away cable lateral raise":"lateral","Lu raise":"lateral","Incline Y-raise":"frontRaise","Cable front raise":"frontRaise","Plate front raise":"frontRaise","Bent-over dumbbell reverse fly":"revFly","Band pull-apart":"facePull","Cable upright row":"uprightRow","Behind-the-back cable lateral raise":"lateral","Spider curl":"preacher","Drag curl":"curlBar","Reverse curl":"curlBar","Zottman curl":"curl","Cross-body hammer curl":"curl","Rope hammer curl":"curlCable","Cable preacher curl":"preacher","Machine preacher curl":"preacher","Waiter curl":"curl","21s":"curlBar","Seated dumbbell curl":"curl","JM press":"skull","Tate press":"skull","French press":"ohExt","EZ-bar overhead extension":"ohExt","Single-arm cable pushdown":"pushdown","Reverse-grip pushdown":"pushdown","V-bar pushdown":"pushdown","Dumbbell kickback":"pushdown","Cable triceps kickback":"pushdown","Machine dip":"dipTri","Weighted dips (triceps)":"dipTri","Close-grip push-up":"pushup","Pause squat":"squat","Box squat":"squat","Safety bar squat":"squat","Zercher squat":"frontSquat","Heel-elevated goblet squat":"gobletSquat","Dumbbell sumo squat":"gobletSquat","Pendulum squat":"squat","V-squat machine":"squat","Single-leg leg press":"legPress","Narrow-stance leg press":"legPress","Front-foot-elevated split squat":"splitSquat","Smith machine split squat":"splitSquat","Dumbbell lunge":"lunge","Barbell lunge":"lunge","Curtsy lunge":"lunge","Single-leg leg extension":"legExt","Spanish squat":"bwSquat","Dumbbell step-up":"stepUp","B-stance Romanian deadlift":"rdl","Kettlebell Romanian deadlift":"rdl","Snatch-grip Romanian deadlift":"rdl","Kettlebell deadlift":"deadlift","Single-leg lying leg curl":"legCurlLying","Single-leg seated leg curl":"legCurlSeated","Standing leg curl":"legCurlSeated","Sliding leg curl":"legCurlLying","Glute-ham raise":"nordic","Barbell glute bridge":"bridge","Single-leg hip thrust":"hipThrust","B-stance hip thrust":"hipThrust","Frog pump":"bridge","45-degree hip extension":"backExt","Glute kickback machine":"kickback","Hip adduction machine":"abductor","Copenhagen plank":"sidePlank","Donkey calf raise":"calfRaise","Dumbbell calf raise":"calfRaise","Tibialis raise":"calfRaise","Weighted plank":"plank","RKC plank":"plank","Hanging knee raise":"hangRaise","Captain's chair leg raise":"hangRaise","Weighted crunch":"cableCrunch","Machine crunch":"cableCrunch","Bicycle crunch":"cableCrunch","Cable woodchop":"woodchop","Landmine rotation":"twist","Dumbbell side bend":"twist","Stir the pot":"plank","Body saw":"plank","Hollow rock":"hollow","V-up":"hollow","Flutter kicks":"hollow","Bear plank":"plank","Plank shoulder taps":"plank","Spin bike":"bike","Cross trainer":"walk","Treadmill run":"walk","Treadmill sprints":"walk","Jump rope":"jacks","Rowing machine sprints":"rower","Sled drag":"sledPull","Kettlebell complex":"kbSwing","Knee push-up":"pushup","Wall push-up":"pushupIncline","Glute bridge march":"bridge","Cossack squat":"latLunge","Box squat (bodyweight)":"bwSquat","Hip hinge (good morning)":"goodMorning","Inchworm":"plank","Skater jumps":"jumpSquat","Kettlebell press":"ohp","Kettlebell front squat":"frontSquat","Kettlebell row":"rowDb","Kettlebell windmill":"getUp","Single-arm kettlebell swing":"kbSwing","Sandbag clean":"kbClean","Dumbbell snatch":"kbSnatch","Devil press":"burpee","Man maker":"burpee","Landmine squat":"gobletSquat","Overhead carry":"carry","Rope climb":"pullup","Archer pull-up":"pullup","Typewriter pull-up":"pullup","Negative pull-up":"pullup","Scapular pull-up":"pullup","Ring row":"ausRow","Ring dips":"dip","Ring push-up":"pushup","Explosive push-up":"pushup","Wall handstand push-up":"hspu","Tuck front lever":"frontLever","Tuck planche":"planche","Skin the cat":"deadHang","Windshield wipers":"t2b","Hollow body rock":"hollow","Assisted pistol squat":"pistol","Smith machine bench press":"bench","Dumbbell floor press":"benchDb","Incline machine press":"chestMachine","Smith machine incline press":"incline","Neutral-grip lat pulldown":"pulldown","Assisted pull-up machine":"pullup","Single-arm cable row":"cableRow","Machine lateral raise":"lateral","Cable rear delt fly":"revFly","Bayesian cable curl":"curlCable","Trap bar deadlift":"deadlift","Sumo deadlift":"deadlift","Dumbbell Romanian deadlift":"rdl","Single-leg Romanian deadlift":"rdl","Hip thrust machine":"hipThrust","Smith machine hip thrust":"hipThrust","Cable pull-through":"rdl","Belt squat":"squat","Sissy squat":"bwSquat","Smith machine calf raise":"calfRaise","Single-leg calf raise":"calfRaise","Reverse crunch":"hangRaise","Stair climber":"stepUp","Cable hip abduction":"abductor","Stability ball leg curl":"legCurlLying","Dumbbell skull crusher":"skull","Seated dumbbell lateral raise":"lateral",
  "Barbell bench press":"bench","Incline barbell bench press":"incline","Decline bench press":"decline","Dumbbell bench press":"benchDb","Incline dumbbell press":"inclineDb","Dumbbell fly":"fly","Cable fly":"cableFly","Low-to-high cable fly":"cableFlyLow","Pec deck":"fly","Machine chest press":"chestMachine","Push-up":"pushup","Dips (chest)":"dip",
  "Deadlift":"deadlift","Barbell row":"row","Pendlay row":"row","Dumbbell row":"rowDb","Chest-supported row":"row","T-bar row":"row","Seated cable row":"cableRow","Lat pulldown":"pulldown","Close-grip lat pulldown":"pulldown","Pull-up":"pullup","Chin-up":"pullup","Straight-arm pulldown":"straightPull","Machine row":"cableRow","Rack pull":"rackPull","Back extension":"backExt",
  "Overhead press":"ohp","Seated dumbbell shoulder press":"ohpSeated","Arnold press":"ohpSeated","Machine shoulder press":"ohpSeated","Dumbbell lateral raise":"lateral","Cable lateral raise":"lateral","Front raise":"frontRaise","Rear delt fly":"revFly","Reverse pec deck":"revFly","Face pull":"facePull","Upright row":"uprightRow","Barbell shrug":"shrug","Dumbbell shrug":"shrug",
  "Barbell curl":"curlBar","EZ-bar curl":"curlBar","Dumbbell curl":"curl","Hammer curl":"curl","Incline dumbbell curl":"curlIncline","Preacher curl":"preacher","Cable curl":"curlCable","Concentration curl":"concCurl",
  "Close-grip bench press":"bench","Triceps pushdown":"pushdown","Rope pushdown":"pushdown","Overhead cable extension":"ohExt","Skull crusher":"skull","Overhead dumbbell extension":"ohExt","Dips (triceps)":"dipTri","Bench dip":"benchDip",
  "Back squat":"squat","Front squat":"frontSquat","Goblet squat":"gobletSquat","Hack squat":"squat","Leg press":"legPress","Bulgarian split squat":"bulgarian","Walking lunge":"lunge","Reverse lunge":"splitSquat","Step-up":"stepUp","Leg extension":"legExt","Smith machine squat":"squat",
  "Romanian deadlift":"rdl","Stiff-leg deadlift":"stiffLeg","Lying leg curl":"legCurlLying","Seated leg curl":"legCurlSeated","Nordic curl":"nordic","Good morning":"goodMorning","Hip thrust":"hipThrust","Glute bridge":"bridge","Cable kickback":"kickback","Hip abduction machine":"abductor","Kettlebell swing":"kbSwing",
  "Standing calf raise":"calfRaise","Seated calf raise":"calfSeated","Leg press calf raise":"calfRaise",
  "Plank":"plank","Side plank":"sidePlank","Hanging leg raise":"hangRaise","Cable crunch":"cableCrunch","Ab wheel rollout":"abWheel","Dead bug":"deadBug","Pallof press":"pallof","Russian twist":"twist","Decline sit-up":"declineSitup",
  "Farmer's carry":"carry","Sled push":"sledPush","Rowing machine":"rower","Assault bike":"bike","Treadmill incline walk":"walk","Treadmill walk":"walk","Treadmill run":"walk","Outdoor walk":"walk","Outdoor run":"walk","Exercise bike":"bike","Battle ropes":"ropes","Burpees":"burpee",
  "Incline push-up":"pushupIncline","Decline push-up":"pushupDecline","Diamond push-up":"pushup","Pike push-up":"pike","Bodyweight squat":"bwSquat","Jump squat":"jumpSquat","Split squat":"splitSquat","Wall sit":"wallSit","Single-leg glute bridge":"bridge1","Calf raise":"calfRaise","Hollow hold":"hollow","Bird dog":"birdDog","Superman":"superman","Mountain climbers":"climbers","Jumping jacks":"jacks","High knees":"highKnees",
  "Kettlebell clean":"kbClean","Kettlebell snatch":"kbSnatch","Turkish get-up":"getUp","Thruster":"thruster","Wall ball":"wallBall","Box jump":"boxJump","Lateral lunge":"latLunge","Landmine press":"landminePress","Landmine row":"row","Single-arm dumbbell row":"rowDb","Medicine ball slam":"slam","Woodchop":"woodchop","Suitcase carry":"suitcase","Sandbag carry":"sandbag","Bear crawl":"bear","Sled pull":"sledPull",
  "Australian row":"ausRow","Muscle-up":"muscleUp","Dead hang":"deadHang","Front lever hold":"frontLever","Dips":"dip","Archer push-up":"pushup","Pseudo planche push-up":"planche","Handstand push-up":"hspu","Handstand hold":"handstand","Planche lean":"planche","L-sit":"lsit","Hollow body hold":"hollow","Toes-to-bar":"t2b","Dragon flag":"dragonFlag","Pistol squat":"pistol","Shrimp squat":"shrimp"};
// exercises people add themselves: guess the pattern from the name
// library additions (Dec 2026): exact animation links, and names with no animation yet (they show a video link; the loose name guess must not pick a wrong drawing)
Object.assign(EX_PAT,{"Hammer Strength chest press": "chestMachine", "High-to-low cable fly": "cableFly", "Guillotine press": "bench", "Close-grip dumbbell press": "benchDb", "Squeeze press": "benchDb", "Plyometric push-up": "pushup", "Machine fly": "fly", "Wide push-up": "pushup", "Wide-grip pull-up": "pullup", "Band-assisted pull-up": "pullup", "Underhand lat pulldown": "pulldown", "Kneeling single-arm lat pulldown": "pulldown", "Reverse-grip barbell row": "row", "Gorilla row": "rowDb", "Rope straight-arm pulldown": "straightPull", "Cable lat prayer": "straightPull", "Single-arm machine row": "cableRow", "Single-arm cable lateral raise": "lateral", "Dumbbell upright row": "uprightRow", "Single-arm landmine press": "landminePress", "Cable hammer curl": "curlCable", "Incline hammer curl": "curlIncline", "EZ-bar preacher curl": "preacher", "Preacher hammer curl": "preacher", "Kettlebell curl": "curl", "Alternating dumbbell curl": "curl", "Single-arm cable curl": "curlCable", "Reverse-grip EZ-bar curl": "curlBar", "Overhead rope extension": "ohExt", "Single-arm overhead dumbbell extension": "ohExt", "Kneeling cable overhead extension": "ohExt", "Lying cable extension": "skull", "Assisted dip machine": "dipTri", "High-bar squat": "squat", "Low-bar squat": "squat", "Heel-elevated back squat": "squat", "Anderson squat": "squat", "Goblet reverse lunge": "splitSquat", "Deficit reverse lunge": "splitSquat", "Smith machine reverse lunge": "splitSquat", "Lateral step-up": "stepUp", "Wide-stance leg press": "legPress", "Cyclist squat": "gobletSquat", "Kettlebell goblet squat": "gobletSquat", "Dumbbell Bulgarian split squat": "bulgarian", "Barbell Bulgarian split squat": "bulgarian", "Reverse sled drag": "sledPull", "Barbell hip thrust": "hipThrust", "Dumbbell hip thrust": "hipThrust", "Kettlebell hip thrust": "hipThrust", "Banded glute bridge": "bridge", "Kas glute bridge": "bridge", "Kettlebell sumo deadlift": "deadlift", "Dumbbell stiff-leg deadlift": "stiffLeg", "Single-leg kettlebell deadlift": "rdl", "Banded hip abduction": "abductor", "Seated dumbbell calf raise": "calfSeated", "Single-leg dumbbell calf raise": "calfRaise", "Machine standing calf raise": "calfRaise", "Side plank with hip dip": "sidePlank", "Kneeling ab wheel rollout": "abWheel", "Barbell rollout": "abWheel", "Half-kneeling Pallof press": "pallof", "Cable lift (low to high)": "woodchop", "Weighted dead bug": "deadBug", "Air bike": "bike", "Bike intervals": "bike", "Rowing intervals": "rower", "Prowler push": "sledPush", "Stepmill": "stepUp", "Elliptical": "walk", "Battle rope slams": "ropes", "Bodyweight Bulgarian split squat": "bulgarian", "Single-leg Romanian deadlift (bodyweight)": "rdl", "Bodyweight hip thrust": "hipThrust", "Crunch": "cableCrunch", "Kettlebell goblet reverse lunge": "splitSquat", "Double kettlebell front squat": "frontSquat", "Kettlebell push press": "ohp", "Trap bar carry": "carry", "Explosive pull-up": "pullup", "Elevated pike push-up": "pike", "Single-leg squat to box": "pistol", "Active bar hang": "deadHang"});
const EX_NODEMO=new Set(["behind-the-neck press", "box step-down", "bradford press", "cable romanian deadlift", "clamshell", "clap push-up", "cross-body cable extension", "crow pose", "cuban press", "diamond push-up (weighted)", "donkey kick", "doorway row", "dumbbell push press", "dumbbell thruster", "farmer's walk on toes", "fire hydrant", "hanging l-sit", "heel taps", "helms row", "high cable curl", "hill sprints", "hindu push-up", "hip airplane", "jefferson curl", "jump lunges", "kettlebell around the world", "kettlebell figure-8", "kettlebell halo", "kettlebell high pull", "landmine chest press", "landmine thruster", "lying hip abduction", "lying leg raise", "medicine ball chest pass", "medicine ball rotational throw", "plank jacks", "plank with reach", "prone y-t-w raises", "rear delt row", "resistance band chest press", "resistance band curl", "rolling dumbbell extension", "sandbag shouldering", "shuttle runs", "sit-up", "ski erg sprints", "spiderman plank", "squat thrusts", "stability ball crunch", "stability ball pike", "sumo romanian deadlift", "toe touches", "trap bar row", "tuck back lever", "tuck jumps", "typewriter push-up", "tyre flip", "wall angels", "wall slides", "wall walk"]);
const EX_GUESS=[["bench press","bench"],["chest press","chestMachine"],["incline","inclineDb"],["fly","fly"],["push-up","pushup"],["push up","pushup"],["pushup","pushup"],["dip","dip"],["pull-up","pullup"],["pullup","pullup"],["chin","pullup"],["pulldown","pulldown"],["row","row"],["deadlift","deadlift"],["rdl","rdl"],["squat","squat"],["lunge","lunge"],["leg press","legPress"],["step","stepUp"],["hip thrust","hipThrust"],["bridge","bridge"],["curl","curl"],["extension","ohExt"],["pushdown","pushdown"],["press","ohp"],["raise","lateral"],["shrug","shrug"],["plank","plank"],["crunch","cableCrunch"],["sit-up","declineSitup"],["carry","carry"],["swing","kbSwing"],["jump","boxJump"],["calf","calfRaise"]];
function exPattern(name){const n=String(name||"").trim();if(EX_PAT[n])return EX_PAT[n];if(EX_NODEMO.has(n.toLowerCase()))return null;const k=Object.keys(EX_PAT).find(x=>x.toLowerCase()===n.toLowerCase());if(k)return EX_PAT[k];const l=n.toLowerCase(),g=EX_GUESS.find(([w])=>l.includes(w));return g?g[1]:null}
Object.entries(EXP).forEach(([k,v])=>{if(v)DEMOS["ex:"+k]=v});
const exDemoKey=name=>{const p=exPattern(name);return p?"ex:"+p:null};


window.PFDEMO={demoSVG,demoKey,anyDemoKey,exDemoKey,demoTip,demoMuscles};
})();
