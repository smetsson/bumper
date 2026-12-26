// Training programme and rules. No page code here: everything takes plain data and returns plain data.
/* ---------- programme ---------- */
const LIFTS={squat:'Back squat',bench:'Bench press',deadlift:'Deadlift'};
const DAYS={squat:'Squat day',bench:'Bench day',deadlift:'Deadlift day',build:'Build day'},KEYS=Object.keys(DAYS);
// pct is of the training max (90% of the estimated max). d = deadlift sets x reps
const WEEKS=[null,
{n:'Volume',p:.72,s:4,r:8,d:[4,6],rest:120},{n:'Volume',p:.76,s:4,r:8,d:[4,6],rest:120},{n:'Volume',p:.80,s:4,r:8,d:[4,6],rest:120},
{n:'Volume',p:.82,s:4,r:8,d:[4,6],rest:120},
{n:'Strength',p:.84,s:4,r:5,d:[3,5],rest:150},{n:'Strength',p:.88,s:4,r:5,d:[3,5],rest:150},{n:'Strength',p:.92,s:4,r:4,d:[3,4],rest:150},
{n:'Light',p:.74,s:3,r:4,d:[2,4],rest:90,light:1},
{n:'Heavy',p:.95,s:4,r:3,d:[3,3],rest:180},{n:'Heavy',p:1,s:4,r:2,d:[3,2],rest:180},{n:'Heavy',p:1.05,s:3,r:1,d:[2,1],rest:180},
{n:'Light',p:.80,s:3,r:2,d:[2,2],rest:120,light:1},
{n:'Test',test:1,light:1,p:1,s:3,r:1,d:[3,1],rest:240}];
// Weeks 4 and 8 can be a light or a normal week. The one not in WEEKS is here; weekAt picks by the user's setting.
const ALT={4:{n:'Light',p:.68,s:3,r:5,d:[2,5],rest:90,light:1},8:{n:'Strength',p:.93,s:4,r:4,d:[3,4],rest:150}};
const weekAt=(s,w)=>ALT[w]&&!!s.light?.[w]!==!!WEEKS[w].light?ALT[w]:WEEKS[w];
const blockOf=w=>w<5?0:w<9?1:2;
// ratio x lift = starting weight for about 11 reps; inc = step; u = unit note
const EX={
inclineDb:{db:1,n:'Incline dumbbell press',k:'c',l:'bench',q:.25,inc:2,u:'per hand'},machPress:{n:'Machine chest press',k:'c',l:'bench',q:.5,inc:2.5},dip:{n:'Dips',k:'c',q:0,inc:2.5,u:'added'},
dbRow:{db:1,n:'One-arm dumbbell row',k:'c',l:'bench',q:.26,inc:2,each:1,per:'arm'},cableRow:{n:'Seated cable row',k:'c',l:'bench',q:.55,inc:2.5},bbRow:{bar:1,n:'Bent-over barbell row',k:'c',l:'bench',q:.55,inc:2},
dbRdl:{db:1,tip:'Push your hips back, knees slightly bent. Stop with 2 good reps left.',n:'Dumbbell Romanian deadlift',k:'c',l:'deadlift',q:.15,rg:[10,12],inc:2,u:'per hand'}, // same reps all cycle, to keep the lower back fresh
legCurl:{n:'Leg curl',k:'i',l:'squat',q:.39,inc:2.5},backExt:{tip:'Bend at your hips, not your lower back. Stop with 1 or 2 good reps left.',n:'Back extension',k:'i',q:0,inc:2.5,u:'added'},
legRaise:{n:'Hanging leg raise',k:'i',q:0,inc:1,u:'added'},crunches:{n:'Crunch',k:'i',q:0,inc:0,rg:[15,25]},plank:{n:'Plank',k:'i',q:0,inc:0,rg:[30,60],sec:1},
legExt:{n:'Leg extension',k:'i',l:'squat',q:.45,inc:2.5},
pullup:{n:'Pull-up',k:'c',q:0,inc:1,u:'added'},pulldown:{n:'Lat pulldown',k:'c',l:'bench',q:.55,inc:2.5},
lateral:{db:1,n:'Dumbbell lateral raise',k:'i',l:'bench',q:.09,inc:1,u:'per hand'},cableLat:{n:'Cable lateral raise',k:'i',l:'bench',q:.055,inc:1.25,u:'per hand'},
pushdown:{n:'Triceps pushdown',k:'i',l:'bench',q:.28,inc:2.5},ohTri:{n:'Overhead cable triceps extension',k:'i',l:'bench',q:.2,inc:2.5},
shPress:{db:1,n:'Seated dumbbell shoulder press',k:'c',l:'bench',q:.18,inc:2,u:'per hand'},machSh:{n:'Machine shoulder press',k:'c',l:'bench',q:.35,inc:2.5},
facePull:{n:'Face pull',k:'i',l:'bench',q:.22,inc:2.5},rearFly:{n:'Reverse pec deck',k:'i',l:'bench',q:.33,inc:2.5},
legPress:{n:'Leg press',k:'c',l:'squat',q:1.1,inc:5},goblet:{db:1,n:'Goblet squat',k:'c',l:'squat',q:.27,inc:2},
curl:{db:1,n:'Incline dumbbell curl',k:'i',l:'bench',q:.11,inc:1,u:'per hand'},ezCurl:{n:'EZ-bar curl',k:'i',l:'bench',q:.28,inc:2.5},
inclineBar:{bar:1,n:'Incline bench press',k:'c',l:'bench',q:.52,inc:2},pausedBench:{bar:1,tip:'Hold the bar still on your chest for 1 full second each rep. Stop with 1 good rep left.',n:'Paused bench press',k:'c',l:'bench',q:.6,inc:2},
lightSquat:{bar:1,n:'Light back squat',k:'c',l:'squat',pct:[.74,.78,.82],rg:[5,5],inc:1,tip:'Fast, clean reps. This one should not be a grind.'}, // pct of the squat training max, by block
dbCurl:{db:1,n:'Dumbbell curl',k:'i',l:'bench',q:.12,inc:1,u:'per hand'},hammer:{db:1,n:'Dumbbell hammer curl',k:'i',l:'bench',q:.13,inc:1,u:'per hand'},cableCurl:{n:'Cable curl',k:'i',l:'bench',q:.25,inc:2.5},
pushup:{n:'Push-up',k:'i',q:0,inc:0,max:1},
calf:{n:'Standing calf raise',k:'i',l:'squat',q:.6,inc:2.5}};
// No longer offered, but open sessions and old logs may still name them
Object.assign(EX,{barCurl:{n:'Barbell curl',k:'i',l:'bench',q:.28,inc:1},crunch:{n:'Cable crunch',k:'i',l:'bench',q:.35,inc:2.5},csRow:{db:1,n:'Chest-supported dumbbell row',k:'c',l:'bench',q:.22,inc:2,u:'per hand'},
split:{db:1,n:'Bulgarian split squat',k:'c',l:'squat',q:.13,inc:2,u:'per hand',each:1},lunge:{db:1,n:'Walking lunge',k:'c',l:'squat',q:.13,inc:2,u:'per hand',each:1}});
const ACC={
squat:[[['lateral','cableLat'],['dbRow','cableRow','bbRow']],[['dbRdl','backExt','legCurl'],['legRaise','crunches','plank']]],
bench:[[['lightSquat','legPress','legExt','goblet'],['pullup','pulldown']],[['inclineDb','machPress','dip'],['pushdown','ohTri']]],
deadlift:[[['shPress','machSh'],['pulldown','pullup']],[['facePull','rearFly'],['crunches','plank','legRaise']]],
build:[[['pausedBench','inclineBar','inclineDb']],[['dbRow','cableRow'],['legExt','legPress','goblet']],[['dbCurl','ezCurl','curl'],['pushup','dip']],[['hammer','cableCurl'],['pushdown','ohTri']]]};
// Build day keeps its own rep ranges and rests, and is trained to about RPE 9
const BUILD={rg:[[[6,8]],[[6,8],[12,15]],[[10,12],[10,20]],[[8,10],[12,15]]],rest:[120,90,60,60]};
const RANGE={c:[[10,12],[8,10],[6,8]],i:[[12,15],[10,12],[10,12]]};

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=(v,d=0)=>{v=parseFloat(String(v).replace(',','.'));return Number.isFinite(v)?v:d};
const rnd=(v,s)=>Math.round(Math.round(v/s)*s*100)/100,clone=o=>JSON.parse(JSON.stringify(o)),kg=v=>String(Math.round(v*100)/100);
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const day=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const date=(t,o)=>new Date(t).toLocaleDateString(undefined,o||{weekday:'short',day:'numeric',month:'short'});
/* ---------- strength levels ----------
   One-rep max in kg by bodyweight, from strengthlevel.com/strength-standards (read December 2026), every 10 kg and interpolated between.
   Columns: Beginner, Novice, Intermediate, Advanced, Elite = stronger than 5, 20, 50, 80, 95% of lifters. */
const LEVELS=['Beginner','Novice','Intermediate','Advanced','Elite'],PCT=[5,20,50,80,95];
const STD={m:{from:50,
squat:[[36,55,78,106,137],[49,71,98,129,162],[62,86,116,149,185],[75,101,132,168,206],[87,115,148,186,226],[98,128,163,203,244],[109,140,177,218,261],[120,152,191,233,278],[130,164,203,247,293],[140,175,215,261,307]],
bench:[[27,41,58,78,101],[37,53,72,95,119],[47,64,85,110,136],[56,75,98,124,151],[65,85,109,137,165],[73,95,120,149,179],[81,104,131,160,191],[89,113,140,171,203],[97,121,150,181,214],[104,129,158,191,225]],
deadlift:[[46,68,96,129,164],[61,86,117,153,191],[75,103,137,175,216],[89,119,155,196,239],[102,134,172,215,260],[114,148,188,232,279],[126,161,203,249,298],[137,174,217,265,315],[148,186,231,280,331],[159,198,243,294,346]]},
f:{from:40,
squat:[[19,34,53,76,102],[26,42,63,88,116],[32,49,72,99,129],[37,56,80,109,140],[42,62,88,117,149],[47,68,94,125,158],[52,74,101,132,166],[56,79,107,139,174],[60,83,112,145,181]],
bench:[[10,19,33,49,68],[14,25,40,58,79],[19,31,47,66,88],[22,36,53,74,96],[26,40,59,80,104],[30,45,64,86,111],[33,49,69,92,117],[36,53,73,97,123],[39,56,77,102,128]],
deadlift:[[26,43,65,92,121],[34,52,76,105,136],[40,60,86,116,149],[46,68,95,126,160],[52,74,102,135,170],[57,80,109,143,180],[61,86,116,151,188],[66,91,122,158,196],[70,96,128,164,203]]}};
// Same source, by age, relative to ages 25 to 40
const AGE=[[15,.855],[20,.977],[25,1],[40,1],[45,.947],[50,.885],[55,.817],[60,.748],[65,.679],[70,.611],[75,.542],[80,.489],[85,.435],[90,.389]];
const lerp=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const [a,b]=t[i-1],[c,e]=t[i];return b+(e-b)*(x-a)/(c-a)}return t[t.length-1][1]};
function ageOn(dob,now){const [y,m,a]=dob.split('-').map(Number),n=new Date(now);return n.getFullYear()-y-(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<a)?1:0)}
function standards(sex,bw,age,lift){const S=STD[sex],T=S[lift];return LEVELS.map((_,j)=>Math.round(lerp(T.map((q,i)=>[S.from+i*10,q[j]]),bw)*lerp(AGE,age)))}
function levelOf(t,max){let i=-1;while(i<4&&max>=t[i+1])i++;return{i,next:i<4?t[i+1]:null,part:i<4?Math.max(0,Math.min(1,(max-(i<0?0:t[i]))/(t[i+1]-(i<0?0:t[i])))):1}}
/* ---------- pure training logic ---------- */
// Dumbbells: 1 kg steps up to 10 kg, 2 kg steps above. Everything else uses its own step.
const snap=(e,w)=>e.db?(w<=10?Math.max(1,Math.round(w)):Math.round(w/2)*2):Math.max(e.inc,rnd(w,e.inc));
const up=(e,w)=>snap(e,w+(e.db?(w<10?1:2):e.inc)),down=(e,w)=>{const n=w-(e.db?(w<=10?1:2):e.inc);return n>0?snap(e,n):e.db?1:0};
/* ---------- nutrition ---------- */
// Resting energy from weight, sex and age: Schofield equations, FAO/WHO/UNU table 5.2 [from age, kcal per kg, plus]
const REST={m:[[18,15.057,692.2],[30,11.472,873.1],[60,11.711,587.7]],f:[[18,14.818,486.6],[30,8.126,845.6],[60,9.082,658.5]]};
// Daily life without training, as a multiple of resting energy
const ACT={sit:['Sitting',1.4],feet:['On your feet',1.6],phys:['Physical',1.8]};
// Energy against maintenance, protein in g per kg
const GOAL={keep:['Stay the same',1,1.8],gain:['Build muscle',1.1,1.8],lose:['Lose fat',.85,2.2]};
function macros(s,now){const age=s.dob?ageOn(s.dob,now):null;if(!s.sex||!(s.bw>=35&&s.bw<=250)||age==null||age<18||age>100)return null;
 const [,k,c]=REST[s.sex].filter(r=>age>=r[0]).at(-1),rest=k*s.bw+c;
 const train=4*(40/60)*4*s.bw/7; // four 40-minute sessions a week, lifting at about 4 kcal per kg an hour above rest
 const keep=rest*ACT[s.act][1]+train,[,f,p]=GOAL[s.goal],kcal=Math.round(Math.max(rest,keep*f+s.kcal)/50)*50,r5=v=>Math.round(v/5)*5;
 const protein=r5(s.bw*p),fat=r5(kcal*.28/9);return{kcal,protein,fat,carbs:Math.max(0,r5((kcal-protein*4-fat*9)/4)),keep:Math.round(keep/50)*50,min:Math.round(rest/50)*50}}
function norm(s){
 s=clone(s);const o={pr:{},tm:{},cycle:Math.max(1,num(s.cycle,1)|0),week:Math.min(13,Math.max(1,num(s.week,1)|0)),done:(s.done||[]).filter(k=>DAYS[k]),acc:s.acc||{},swap:s.swap||{},bar:num(s.bar,20),step:num(s.step,1)||1,bw:num(s.bw,0),hf:num(s.hf,0),sex:s.sex==='m'||s.sex==='f'?s.sex:'',dob:/^\d{4}-\d\d-\d\d$/.test(s.dob)?s.dob:'',tested:s.tested||{},last:s.last||null,notes:s.notes||[],light:{4:!!s.light?.[4],8:s.light?.[8]!==false},act:ACT[s.act]?s.act:'sit',goal:GOAL[s.goal]?s.goal:'keep',kcal:Math.min(800,Math.max(-800,num(s.kcal,0)))};
 for(const l in LIFTS){o.pr[l]=num(s.pr?.[l]);o.tm[l]=num(s.tm?.[l])||o.pr[l]*.9}
 return o}
function warm(st,W,lift,heavy){
 const p=lift==='deadlift'?[[.5,5],[.7,3],[.85,1]]:[[0,8],[.5,5],[.7,3],[.85,heavy?1:2]];let last=0;const out=[];
 for(const [f,r] of p){const w=Math.max(st.bar,rnd(W*f,5));if(w>last&&w<W){out.push({t:'warm',w,lo:r,hi:r,r,rest:f>.8?75:40});last=w}}
 if(out.length)out[out.length-1].rest=90;return out}
// Build day logs under its own key, so an exercise used on two days progresses separately on each
const accKey=(id,c)=>c?.rg?id+'_build':id,exOf=k=>EX[k.replace('_build','')];
function accTarget(st,id,week,rg){
 const e=EX[id],[lo,hi]=rg||e.rg||RANGE[e.k][blockOf(week)],a=st.acc[accKey(id,{rg})];let w,reps=lo,est=false;
 if(a){w=num(a.w);const oh=num(a.hi,hi);if(oh!==hi&&w>0)w=w*(1+oh/30)/(1+hi/30);else if(oh===hi)reps=Math.min(hi,Math.max(lo,num(a.r,lo)+(e.sec?5:1)))}
 else{w=e.l?st.pr[e.l]*e.q*(1+11/30)/(1+((lo+hi)/2)/30):0;est=!!e.l}
 return{w:w?snap(e,w):0,lo,hi,reps,est}}
function build(st,key,ease){
 const W=weekAt(st,st.week),blocks=[],f=ease?.9:1;
 if(key==='build'){/* accessories only, below */}
 else if(W.test){const E=st.tm[key]/.9,a=[.93,1.01,1.04].map(p=>rnd(E*p,st.step));
  blocks.push({items:[{lift:key,n:LIFTS[key],test:1,sets:[...warm(st,a[0],key,1),...a.map(w=>({t:'try',w,lo:1,hi:1,r:1,rest:240}))]}]})}
 else{const [s,r]=key==='deadlift'?W.d:[W.s,W.r],w=Math.max(st.bar,rnd(st.tm[key]*W.p*f,st.step));
  blocks.push({items:[{lift:key,n:LIFTS[key],sets:[...warm(st,w,key,W.p>=.9),...Array.from({length:s},()=>({t:'work',w,lo:r,hi:r,r,rest:W.rest}))]}]})}
 const own=key==='build';
 if(!W.test||own)ACC[key].forEach((g,bi)=>blocks.push({ss:g.length>1?(own?bi:bi+1):0,items:g.map((opts,i)=>{
  const slot=key+bi+i,id=opts.includes(st.swap[slot])?st.swap[slot]:opts[0],last=i===g.length-1;
  return accItem(st,id,{slot,opts,i,rg:own?BUILD.rg[bi][i]:null,lead:own&&!bi,warm:own?bi===1:!bi,rest:!last?15:own?BUILD.rest[bi]:bi?60:75},W,f)})}));
 blocks.forEach(b=>{const l=b.items[b.items.length-1].sets;l[l.length-1].rest=60;l[l.length-1].end=1});
 blocks[blocks.length-1].items.slice(-1)[0].sets.slice(-1)[0].rest=0;
 return blocks}
function accItem(st,id,c,W,f){
 const e=EX[id],t=e.pct?{w:0,lo:e.rg[0],hi:e.rg[1],reps:e.rg[0],est:false}:accTarget(st,id,st.week,c.rg);
 const w=e.pct?Math.max(st.bar,rnd(st.tm[e.l]*e.pct[blockOf(st.week)]*f*(W.light?.9:1),st.step)):t.w?snap(e,t.w*f*(W.light?.9:1)):0,sets=[];
 if(e.pct)[[.65,5],[.85,3]].forEach(([p,n])=>sets.push({t:'warm',w:Math.max(st.bar,rnd(w*p,5)),lo:n,hi:n,r:n,rest:45}));
 else if(c.lead&&e.bar)sets.push(...warm(st,w,'bench'));
 else if(c.lead||(c.warm&&w))sets.push({t:'warm',w:w?snap(e,w*.6):0,lo:6,hi:6,r:6,rest:c.i||c.lead?30:10});
 for(let k=0;k<(W.light?2:3);k++)sets.push({t:'work',w,lo:t.lo,hi:t.hi,r:t.reps,rest:c.rest});
 return{id,slot:c.slot,cfg:c,n:e.n,est:t.est,sets}}
function order(blocks){const o=[];blocks.forEach((b,bi)=>{const m=Math.max(...b.items.map(i=>i.sets.length));for(let k=0;k<m;k++)b.items.forEach((it,ii)=>{const s=k-(m-it.sets.length);if(s>=0)o.push([bi,ii,s])})});return o}
function minutes(blocks){let t=60;for(const [b,i,s] of order(blocks)){const it=blocks[b].items[i],x=it.sets[s];t+=x.r*(EX[it.id]?.sec?1:3.5)*(EX[it.id]?.each?2:1)+10+x.rest}return Math.round(t/60)}
// Applies one finished session to the plan and says what changed
function apply(st0,d,now){
 const st=norm(st0),W=weekAt(st,d.week),notes=[];
 for(const b of d.blocks)for(const it of b.items){
  if(it.lift&&!it.second){const l=it.lift,work=it.sets.filter(s=>s.t!=='warm');
   if(it.test){const best=Math.max(0,...work.filter(s=>s.done&&s.r>0).map(s=>s.w));
    if(best){const old=st.pr[l];st.pr[l]=best;st.tested[l]=now;st.tm[l]=best*.9;notes.push(`${LIFTS[l]} max is now ${kg(best)} kg (${best>old?'up '+kg(best-old)+' kg':best<old?'was listed as '+kg(old)+' kg':'matches your old number'}). Next cycle is built on it.`)}
    else notes.push(`No successful ${LIFTS[l].toLowerCase()} attempt logged, so its weights stay the same.`)}
   else if(!W.light&&!d.ease&&work.length&&work.every(s=>s.done)){
    const miss=work.reduce((a,s)=>a+(s.w<=s.pw?Math.max(0,s.lo-s.r):0),0),tot=work.reduce((a,s)=>a+s.lo,0),z=work[work.length-1],old=st.tm[l];let m=1;
    if(miss)m=miss/tot>.2?.95:.975;else if(z.w<z.pw*.97)m=.975;
    // All reps done but nothing left: the estimate is too high. Weeks 10 and 11 are meant to feel like that.
    else if(d.rir===0&&z.r<=z.lo&&z.w<=z.pw&&d.week!==10&&d.week!==11)m=.975;
    else if(d.rir!=null){const n=Math.min(15,z.r+d.rir),e=z.w*36/(37-n)*.9;if(e>old*1.02)m=Math.min(1.025,1+(e/old-1)/2)}
    st.tm[l]=old*m;if(m!==1)notes.push(`${LIFTS[l]}: working estimate ${m>1?'up':'down'} from ${kg(rnd(old/.9,.5))} to ${kg(rnd(st.tm[l]/.9,.5))} kg.`)}}
  else if(it.id&&!EX[it.id].pct){const e=EX[it.id],work=it.sets.filter(s=>s.t==='work'&&s.done);if(!work.length)continue;
   const w=work[work.length-1].w,at=work.filter(s=>s.w===w),lo=Math.min(...at.map(s=>s.r)),{lo:L,hi:H}=work[0];
   if(W.light||d.ease)continue;
   let nw=w,r=lo;if(!e.inc){}else if(lo>=H&&work.length>1){nw=up(e,w);if(lo>=H+4&&w>=e.inc*8)nw=up(e,nw);r=L-1}else if(lo<L&&w>0){nw=Math.min(down(e,w),snap(e,w*.95));r=L-1}
   st.acc[accKey(it.id,it.cfg)]={w:nw,hi:H,r,lw:w,lr:work.map(s=>s.r),at:now};
   if(nw!==w)notes.push(`${e.n}: ${kg(nw)} kg next time (${nw>w?'you hit the top of the range':'reps fell below the range'}).`)}}
 advance(st,d.key);st.last={key:d.key,ts:now};st.notes=notes;return st}
function advance(st,key){if(!st.done.includes(key))st.done.push(key);if(st.done.length>=4){st.done=[];if(++st.week>13){st.week=1;st.cycle++}}}
function clash(st,key,now){if(!st.last)return'';const g=day(now)-day(st.last.ts),p=st.last.key;
 if(g<1)return'You already trained today. Leave this one for tomorrow if you can.';
 const legs=['squat','deadlift'];if(g<2&&legs.includes(key)&&legs.includes(p)&&p!==key)return`You did ${DAYS[p].toLowerCase()} yesterday and this is heavy on the same muscles.`;
 const press=['bench','build'];if(g<2&&press.includes(key)&&press.includes(p)&&p!==key)return`You did ${DAYS[p].toLowerCase()} yesterday and this has heavy pressing again.`;
 return''}
if(typeof self!=='undefined')self.logic={standards,levelOf,ageOn,norm,build,minutes,apply,order,clash,WEEKS,weekAt,macros,KEYS,EX,accTarget};
