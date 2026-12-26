// State, saving, the running session and every action. Drawing is in views.js, training rules in logic.js.
/* ---------- storage: one writer, newest value wins ---------- */
let db=null,st=null,hist=[],d=null,view='today',pick=null,ease=false,ready=false,err='',busy=false,arm='',fin=null,impTxt='',msg='';
const q={};
function save(path,val){if(!db)return Promise.reject(new Error('offline'));const j=q[path]??={p:Promise.resolve()};j.v=val;j.n=(j.n||0)+1;const n=j.n;
 return j.p=j.p.catch(()=>{}).then(()=>{if(n!==j.n)return;return db.doc(path).set(clone(val))})}
const warnSave=()=>{err='That did not save. Your sets are still on this phone; try again in a moment.';const e=$('#err');if(e){e.hidden=false;e.textContent=err}};
let dt;function saveDraft(){if(d)d.ts=Date.now();ls.set('draft',d);clearTimeout(dt);dt=setTimeout(()=>save('app/draft',d||{none:true,ts:Date.now()}).then(()=>{if(err){err='';const e=$('#err');if(e)e.hidden=true}}).catch(warnSave),700)}
const saveState=()=>save('app/state',st).catch(warnSave);

/* ---------- views ---------- */
const nextKey=()=>KEYS.find(k=>!st.done.includes(k));
const curKey=()=>pick&&!st.done.includes(pick)?pick:nextKey();
function render(){
 if(!ready)return;const c=document.body.classList;c.toggle('active',!!d);c.toggle('running',!!R&&!d&&view==='timer');
 document.documentElement.dataset.day=d?d.key:fin?fin.key:st?curKey():'squat';
 const e=`<p id="err" class="note" role="alert" ${err?'':'hidden'}>${esc(err)}</p>`;
 $('#app').innerHTML=!st?setup():d?active(e):fin?finished():{today,plan,progress,timer,numbers}[view](e);
 $('#nav').innerHTML=st&&!d?navBar():'';dock();scrolled()}
// Once the plate dial scrolls away, the dock shows the time instead
const scrolled=()=>{const x=$('.hero .dial');document.body.classList.toggle('scrolled',!!x&&x.getBoundingClientRect().bottom<140);const h=$('.hero');document.body.classList.toggle('past',!!h&&h.getBoundingClientRect().bottom<50)};
addEventListener('scroll',scrolled,{passive:true});
const cur=()=>order(d.blocks).find(([b,i,s])=>!d.blocks[b].items[i].sets[s].done)||null;
const at=p=>{const [b,i,s]=typeof p==='string'?p.split('-').map(Number):p;return d.blocks[b].items[i].sets[s]};
const itemAt=p=>d.blocks[p[0]].items[p[1]];
/* Hands-free: straight working sets of the first exercise run on a fixed interval.
   d.auto = {iv: seconds between set starts, wk: seconds allowed for the set, next: start time of the current set, add: one-off extra seconds} */
function hfSets(){const c=cur();if(!c||c[0]!==0||d.blocks[0].items.length>1)return null;const it=itemAt(c),s=at(c);if(it.test||s.t!=='work')return null;
 const left=it.sets.slice(c[2]).filter(x=>!x.done).length;return left>1?{s,left}:null}
const workSec=s=>Math.max(10,Math.round((s.r*3.5+8)/5)*5),ivMin=s=>workSec(s)+30;
const ivOf=s=>Math.min(600,Math.max(ivMin(s),s.rest+workSec(s)+st.hf));
const setNo=c=>{const w=itemAt(c).sets.map((x,i)=>[x,i]).filter(([x])=>x.t==='work');return`Set ${w.findIndex(([,i])=>i===c[2])+1} of ${w.length}`};
// iPhones put web sound to sleep between taps, so wake it before every beep. Too late is worse than silent.
function hear(f){if(!ac||NATIVE)return;const t=Date.now();if(ac.state==='running')return f();ac.resume().then(()=>Date.now()-t<1000&&f()).catch(()=>{})}
function tone(f,l,o=0){hear(()=>{try{const s=ac.createOscillator(),g=ac.createGain();s.frequency.value=f;g.gain.value=.3;s.connect(g).connect(ac.destination);s.start(ac.currentTime+o);s.stop(ac.currentTime+o+l)}catch{}})}
/* Spoken calls: the phone's own voice first (instant, offline); a Claude voice if that one has not started in time */
let tts=null,sayN=0,utt=null;
const callOf=(w,i,n)=>n<2?'':i===n?'Last '+w.toLowerCase():w+' '+i;
function primeVoice(){if(NATIVE)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;self.speechSynthesis.speak(u)}catch{}} // iPhones only allow speech first started by a tap
function say(x){if(!x||!TC.voice||NATIVE)return;const id=++sayN;let ok=false;
 const backup=()=>{if(ok||id!==sayN)return;ok=true;try{self.speechSynthesis.cancel()}catch{}try{tts?.speak(x,{language:'en'})?.catch?.(()=>{})}catch{}};
 try{const y=self.speechSynthesis;if(y.speaking)y.cancel();utt=new SpeechSynthesisUtterance(x);utt.lang='en-US';utt.onstart=()=>{ok=true};utt.onerror=backup;y.speak(utt);setTimeout(backup,1200)}catch{backup()}}
const sayAfterBeep=x=>x&&setTimeout(()=>say(x),700);
let toned='';
function autoTick(now){const a=d.auto;let hit=false,c;
 while(d.auto&&(c=cur())&&now>=a.next+a.wk*1000){const s=at(c),t=a.next+a.wk*1000;s.done=true;d.lastP=c.join('-');d.rest=null;hit=true;a.next+=(a.iv+(a.add||0))*1000;a.add=0;
  const n=cur();if(!n||n[0]!==0){d.auto=null;d.rest=s.rest?t+s.rest*1000:null;if(!n)d.end=t}}
 if(!hit)return;saveDraft();
 if(document.activeElement?.closest?.('.set')){document.querySelectorAll('.tick').forEach(b=>{const x=at(b.dataset.p).done;b.setAttribute('aria-pressed',!!x);b.closest('.set').classList.toggle('ok',!!x)});$('#hc').innerHTML=heroCur();dock()}else render()}
let beeped=0,ac=null,stuck=false; // stuck: sound did not wake after a tap, so the next tap makes a new one
function tick(){if(!d)return;const now=Date.now();if(d.auto&&now>=d.auto.next+d.auto.wk*1000)return autoTick(now);const t=$('#tm'),p=$('#ph'),e=$('#el');if(e)e.textContent=mmss((now-d.start)/1000);if(!t)return;
 if(!cur()){t.textContent=mmss(((d.end||now)-d.start)/1000);p.textContent='Session time';return}
 if(d.auto){const l=(d.auto.next-now)/1000,k=Math.ceil(l),id=d.auto.next+':'+k;
  if(l>0){t.textContent=mmss(k);p.textContent=setNo(cur())+' starts in';if(k<=3&&toned!==id){toned=id;tone(700,.12)}}
  else{t.textContent='Lift';p.textContent=setNo(cur());const g=d.auto.next+':go';if(toned!==g){toned=g;if(l>-3){tone(1100,.7);const [i,n]=setNo(cur()).match(/\d+/g).map(Number);sayAfterBeep(callOf('Set',i,n));try{navigator.vibrate?.(500)}catch{}}}}return}
 if(d.rest){const l=(d.rest-now)/1000;t.textContent=l>0?mmss(Math.ceil(l)):'Go';p.textContent=l>0?'Rest, then':'Rest is over';const k=Math.ceil(l),id=d.rest+':'+k;if(l>0&&k<=3&&toned!==id){toned=id;tone(700,.12)}if(l<=0&&beeped!==d.rest){beeped=d.rest;if(l>-3)beep()}return}
 if(d.lastP&&at(d.lastP).done){t.textContent='Go';p.textContent='No rest, straight to'}else{t.textContent='Ready';p.textContent='First up'}}
setInterval(()=>{tick();dialTick()},250);
function beep(){try{navigator.vibrate?.([200,100,200])}catch{}tone(1100,.7)}
let lock=null;const awake=async()=>{lock=null;if(NATIVE)lock=NATIVE;else try{lock=await navigator.wakeLock?.request('screen')||null}catch{}const n=$('#lk');if(n)n.hidden=!!lock;lock?.addEventListener?.('release',()=>{lock=null})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;ac?.resume().catch(()=>{});if(d||R)awake()});
/* ---------- standalone workout timer ---------- */
const TC={mode:'emom',voice:true,emom:{iv:135,n:4},amrap:{t:720,n:1,rest:60},time:{cap:1200},tabata:{n:8,w:20,r:10},mix:{n:3,segs:[{k:'work',s:60},{k:'rest',s:30}]},...(ls.get('timer')||{})};
let R=ls.get('timerRun'),rTone='';
const saveT=()=>{ls.set('timer',TC);ls.set('timerRun',R)};
// A run is a list of phases; s null means open-ended
function phases(c){const o=[{k:'ready',s:10}],m=c.mode,x=c[m],W=(s,l,say='')=>o.push({k:'work',s,l,say}),P=s=>s>0&&o.push({k:'rest',s,l:'Rest'});
 if(m==='emom')for(let i=1;i<=x.n;i++)W(x.iv,`Round ${i} of ${x.n}`,callOf('Round',i,x.n));
 if(m==='amrap')for(let i=1;i<=x.n;i++){W(x.t,x.n>1?`AMRAP ${i} of ${x.n}`:'AMRAP',callOf('Round',i,x.n));if(i<x.n)P(x.rest)}
 if(m==='time')W(x.cap||null,'For time');
 if(m==='tabata')for(let i=1;i<=x.n;i++){W(x.w,`Round ${i} of ${x.n}`,callOf('Round',i,x.n));if(i<x.n)P(x.r)}
 if(m==='mix')for(let i=1;i<=x.n;i++)x.segs.forEach((g,j)=>{if(g.k==='work')W(g.s,`Round ${i} of ${x.n}`,j===x.segs.findIndex(q=>q.k==='work')?callOf('Round',i,x.n):'');else if(i<x.n||j<x.segs.length-1)P(g.s)});
 return o}
const totalOf=c=>phases(c).slice(1).reduce((a,p)=>a+(p.s||0),0);
function where(now){let t=((R.paused||now)-R.start)/1000;if(R.fin!=null)return{done:true};for(let i=0;i<R.ph.length;i++){const p=R.ph[i],len=p.s??Infinity;if(t<len)return{i,p,into:t,left:len-t,rest:R.ph.slice(i+1).reduce((a,q)=>a+(q.s||0),0)+len-t};t-=len}return{done:true,late:t}}
const isCount=id=>id.endsWith('.n');
function tget(id){const [m,k,j]=id.split('.');return k==='segs'?TC[m].segs[j].s:TC[m][k]}
function tset(id,v){const [m,k,j]=id.split('.'),lo=id==='time.cap'||id==='amrap.rest'||id==='tabata.r'?0:isCount(id)?1:5,x=Math.min(isCount(id)?99:5999,Math.max(lo,Math.round(num(v,lo))));if(k==='segs')TC[m].segs[j].s=x;else TC[m][k]=x;saveT()}
const totText=()=>{const t=totalOf(TC);return t?'total '+mmss(t):'no time cap'};
function tmTick(){if(!R||d)return;const now=Date.now(),w=where(now),m=R.mode,on=$('#face');
 if(w.done&&!R.ended){R.ended=true;saveT();if(R.fin==null&&w.late<3)[0,.45,.9].forEach(o=>tone(1100,.35,o));if(on){render();return}}
 if(!w.done&&!R.paused){const k=Math.ceil(w.left),id=w.i+':'+k;if(k<=3&&k>0&&rTone!==id){rTone=id;tone(700,.12)}
  if(R.cue!==w.i){R.cue=w.i;if(w.i&&w.into<1.5){tone(w.p.k==='work'?1100:500,.7);sayAfterBeep(w.p.say);try{navigator.vibrate?.(400)}catch{}}saveT()}}
 if(!on||!$('#ft'))return;const T=(i,v)=>{const x=$(i);if(x.textContent!==v)x.textContent=v},n=R.rounds.length;
 const rs=n?`${n} ${n===1?'round':'rounds'}, last ${mmss(R.rounds[n-1]-(R.rounds[n-2]||0))}`:'';
 if(w.done){T('#fl',m==='time'?(R.fin!=null?'Finished':'Time cap'):'Done');T('#ft',mmss(R.fin??R.ph.slice(1).reduce((a,p)=>a+(p.s||0),0)));T('#fs',rs);return}
 if(on.dataset.k!==w.p.k)on.dataset.k=w.p.k;
 T('#fl',(R.paused?'Paused: ':'')+(w.p.k==='ready'?'Get ready':w.p.l));T('#ft',mmss(m==='time'&&w.p.k==='work'?Math.floor(w.into):Math.ceil(w.left)));
 T('#fs',rs||(w.p.k==='ready'?MODES[m][0]:m==='time'?(w.p.s?'Time cap '+mmss(w.p.s):''):R.ph.length>2?'Total left '+mmss(Math.ceil(w.rest)):''))}
setInterval(()=>{tmTick();faceTick()},200);
// seconds of the workout itself, without the countdown
const worked=()=>Math.max(0,((R.paused||Date.now())-R.start)/1000-10);
document.addEventListener('change',e=>{const i=e.target;if(i.dataset.tf){const id=i.dataset.tf;tset(id,isCount(id)?i.value:num(document.getElementById(id+'-m').value)*60+num(document.getElementById(id+'-s').value));
  const v=tget(id);if(isCount(id))i.value=v;else{document.getElementById(id+'-m').value=Math.floor(v/60);document.getElementById(id+'-s').value=String(v%60).padStart(2,'0')}
  put('#tot',totText())}
 else if(i.dataset.seg){TC.mix.segs[i.dataset.seg].k=i.value;saveT();render()}});
/* ---------- actions ---------- */
const planned=(k,e)=>{const B=build(st,k,e);B.forEach(b=>b.items.forEach(i=>i.sets.forEach(s=>s.pw=s.w)));return B};
function show(v){view=['today','plan','progress','timer','numbers'].includes(v)?v:'today';fin=null;planWeek=0;msg='';render();charts();tmTick();faceTick()}
let lastTap=0;const quick=()=>Date.now()-lastTap<700; // ignores an accidental double tap
const two=k=>{if(arm===k){arm='';return true}arm=k;render();charts();setTimeout(()=>{if(arm===k){arm='';render();charts();tmTick()}},4000);return false};
function doneSet(p,r){const s=at(p);if(r!=null)s.r=r;s.done=true;d.lastP=p;lastTap=Date.now();
 if(s.t==='try'&&!s.r){const it=itemAt(p.split('-')),i=+p.split('-')[2],good=Math.max(0,...it.sets.filter(x=>x.t==='try'&&x.done&&x.r).map(x=>x.w));it.sets.slice(i+1).forEach(x=>x.w=good?rnd((good+s.w)/2,st.step):rnd(s.w*.95,st.step))}
 // Inside a superset there is no rest: a set.rest of 15 s or less is only walking time for the session estimate
 const [b,i]=p.split('-').map(Number),n=cur(),go=s.rest<=15&&n&&n[0]===b&&n[1]!==i,sec=s.rest&&s.rest<=15?60:s.rest;
 d.rest=sec&&!go?Date.now()+sec*1000:null;if(!cur())d.end=Date.now()}
async function record(entry,ns){busy=true;dock();const id=`c${st.cycle}w${st.week}-${entry.key}`;
 try{await save('sessions/'+id,{...entry,cycle:st.cycle,week:st.week,before:clone({...st,notes:[]})});await save('app/state',ns);st=ns;d=null;ls.set('draft',null);clearTimeout(dt);save('app/draft',{none:true,ts:Date.now()}).catch(()=>{});pick=null;ease=false;err='';view='today';fin=entry.skipped?null:{key:entry.key,ts:entry.ts,min:entry.min,vol:Math.round(volume(entry)),sets:entry.items.reduce((a,x)=>a+x.s.length,0)}}
 catch{err='That did not save. Nothing is lost; try again in a moment.'}
 busy=false;render();scrollTo(0,0)}
function finish(){if(busy)return;const now=Date.now(),any=d.blocks.some(b=>b.items.some(i=>i.sets.some(s=>s.done&&s.t!=='warm')));if(!any){err='Log at least one working set first, or discard the session.';render();return}
 const ns=apply(st,d,now);record({key:d.key,ts:now,min:Math.round(((d.end||now)-d.start)/6e4),rir:d.rir??null,ease:!!d.ease,est:Object.fromEntries(Object.keys(LIFTS).map(l=>[l,ns.tm[l]/.9])),items:d.blocks.flatMap(b=>b.items.map(i=>({n:i.n,s:i.sets.filter(s=>s.done&&s.t!=='warm').map(s=>[s.w,s.r])}))).filter(i=>i.s.length)},ns)}
const A={
 view:v=>{if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);show(v);scrollTo(0,0)},
 pick:v=>{pick=v;render();scrollTo(0,0)},ease(){ease=!ease;render()},
 start(){R=null;saveT();const k=curKey();d={key:k,week:st.week,cycle:st.cycle,ease,start:Date.now(),blocks:planned(k,ease),rir:null,rest:null};awake();saveDraft();render();scrollTo(0,0)},
 skip(){if(!two('skip'))return;const k=curKey(),ns=norm(st);advance(ns,k);ns.notes=[];record({key:k,ts:Date.now(),skipped:true},ns)},
 done(){if(quick())return;doneSet(cur().join('-'));saveDraft();render()},miss(){if(quick())return;doneSet(cur().join('-'),0);saveDraft();render()},
 tvoice(){TC.voice=!TC.voice;saveT();render()},ttest(){if(NATIVE)return toNative('test',{say:TC.voice?'Round 1':''});tone(1100,.7);if(TC.voice){primeVoice();sayAfterBeep('Round 1')}},
 tmode(v){TC.mode=v;saveT();render()},tstep(v,p){tset(p,tget(p)+ +v);render();document.querySelector(`[data-p="${p}"][data-v="${v}"]`)?.focus()},
 tadd(v){if(TC.mix.segs.length<20)TC.mix.segs.push({k:v,s:v==='work'?60:30});saveT();render()},tdel(v){TC.mix.segs.splice(+v,1);saveT();render()},
 tgo(){if(!phases(TC).some(p=>p.k==='work'))return;R={mode:TC.mode,ph:phases(TC),start:Date.now(),paused:null,rounds:[],fin:null};rTone='';awake();primeVoice();saveT();render();tmTick();scrollTo(0,0)},
 tagain(){R={...R,start:Date.now(),paused:null,rounds:[],fin:null,ended:false,cue:null};rTone='';awake();primeVoice();saveT();render();tmTick()},
 tpause(){if(where(Date.now()).done)return;if(R.paused){R.start+=Date.now()-R.paused;R.paused=null;awake()}else R.paused=Date.now();saveT();render();tmTick()},
 tround(){const w=where(Date.now());if(w.done||w.p.k!=='work'||R.paused||quick())return;lastTap=Date.now();R.rounds.push(worked());saveT();tmTick()},
 tfin(){const w=where(Date.now());if(w.done||w.p.k!=='work')return;R.fin=worked();R.ended=true;saveT();render();tmTick()},
 tstop(){if(!where(Date.now()).done&&!two('tstop')){tmTick();return}R=null;saveT();render()},
 hfiv(v){const s=hfSets()?.s;if(!s)return;const want=Math.min(600,Math.max(ivMin(s),ivOf(s)+ +v));st.hf=want-s.rest-workSec(s);$('#iv').textContent=mmss(ivOf(s))},
 hfgo(){const h=hfSets();if(!h||quick())return;d.auto={iv:ivOf(h.s),wk:workSec(h.s),next:Math.max(Date.now()+1e4,d.rest||0),add:0};d.rest=null;awake();primeVoice();saveState();saveDraft();render();scrollTo(0,0)},
 hfadd(){if(Date.now()<d.auto.next)d.auto.next+=3e4;else d.auto.add=(d.auto.add||0)+30;saveDraft();tick()},
 hfstop(){const n=d.auto.next;d.auto=null;if(n>Date.now())d.rest=n;saveDraft();render()},
 more(){d.rest=Math.max(d.rest,Date.now())+3e4;saveDraft();tick()},
 rep(v,p){const s=at(p);s.r=Math.max(0,s.r+v*(EX[itemAt(p.split('-')).id]?.sec?5:1));saveDraft();sync()},
 rir(v){d.rir=+v;saveDraft();dock()},
 tick(v,p){const s=at(p);d.auto=null;if(s.done){s.done=false;d.end=null;d.rest=null;if(d.blocks[0].items[0].sets.some(x=>!x.done))d.rir=null}else doneSet(p);saveDraft();render()},
 save:finish,finish(){if(two('finish'))finish()},
 discard(){if(!two('discard'))return;d=null;err='';saveDraft();render();scrollTo(0,0)},
 async undo(){if(!two('undo'))return;const h=hist[0];if(!h?.before)return;const ns=norm(h.before);try{await save('app/state',ns);st=ns;await db.doc('sessions/'+h.id).delete();hist=hist.filter(x=>x.id!==h.id)}catch{err='Undo did not save. Try again.'}render();charts()},
 async create(){const pr={};for(const l in LIFTS)pr[l]=num($('#new-'+l).value);if(Object.values(pr).some(x=>x<20||x>500)){const e=$('#err');e.hidden=false;e.textContent='Enter a max between 20 and 500 kg for each lift.';return}st=norm({pr});await saveState();ls.set('setup',null);show('today')},
 retry(){location.reload()},
 light(v){st.light={...st.light,[v]:!st.light[v]};planWeek=+v;saveState();render()},
 kcal(v){st.kcal=Math.min(800,Math.max(-800,st.kcal+ +v));saveState();$('#food').innerHTML=food()},
 pw(v){planWeek=+v;render()},hint(){ls.set('hint',1);render()},
 async copy(){const t=dump();if(NATIVE){toNative('copy',{text:t});msg='Copied. Paste it where you want to restore it.';return render()}try{await navigator.clipboard.writeText(t);msg='Copied. Paste it where you want to restore it.'}catch{impTxt=t;msg='Copying was blocked. Select the text in the box and copy it yourself.'}render()},
 async file(){const n='bumper-backup-'+new Date().toLocaleDateString('sv')+'.json';if(NATIVE)return toNative('share',{text:dump(),name:n});const f=new File([dump()],n,{type:'application/json'});try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}msg='Backup ready.'}catch(e){msg=e?.name==='AbortError'?'':'Could not save the file. Use Copy my data instead.'}render()},
 async restore(){const x=parseBackup(impTxt);if(!x){msg='That is not a backup from this app. Copy it again, from the first { to the last }.';render();return}
  if(st&&!two('restore'))return;try{for(const h of hist)if(!x.sessions.some(s=>s.id===h.id))await db.doc('sessions/'+h.id).delete();for(const {id,...h} of x.sessions)await save('sessions/'+id,h);await save('app/state',x.state);st=x.state;hist=x.sessions.sort((a,b)=>b.ts-a.ts);impTxt='';err='';ls.set('setup',null);view='progress';show('progress')}catch{msg='The restore did not finish. Try again.';render()}}};
/* ---------- backup ---------- */
const dump=()=>JSON.stringify({app:'barbell-plan',v:1,state:st,sessions:hist});
function parseBackup(t){try{const x=JSON.parse(t);if(x.app!=='barbell-plan'||!x.state)return null;const s=norm(x.state);if(Object.values(s.pr).some(v=>!(v>=20&&v<=500)))return null;
 const keep=(x.sessions||[]).filter(h=>h&&/^c\d+w\d+-(squat|bench|deadlift|build)$/.test(h.id)&&DAYS[h.key]).map(h=>({...h,ts:num(h.ts)}));return{state:s,sessions:keep}}catch{return null}}
document.addEventListener('input',e=>{if(e.target.id==='imp')impTxt=e.target.value});
document.addEventListener('change',async e=>{if(e.target.id==='impf'&&e.target.files[0]){impTxt=await e.target.files[0].text();msg='File loaded. Tap Restore this backup.';render()}});
function sync(){document.querySelectorAll('.set input').forEach(i=>{if(i!==document.activeElement)i.value=i.dataset.f==='w'?kg(at(i.dataset.p).w):at(i.dataset.p).r});const h=$('#hc');if(h)h.innerHTML=heroCur();const rb=$('.dock [data-a=rep]'),rv=$('#rv');if(rb&&rv)rv.textContent=at(rb.dataset.p).r;dockText()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(!NATIVE)try{if(ac&&stuck&&ac.state!=='running'){ac.close().catch(()=>{});ac=null}ac??=new (self.AudioContext||self.webkitAudioContext)();stuck=false;const x=ac;x.resume().catch(()=>{});setTimeout(()=>{stuck=ac===x&&x.state!=='running'},600)}catch{}A[b.dataset.a](b.dataset.v,b.dataset.p)});
document.addEventListener('input',e=>{if(e.target.id?.startsWith('new-')){const s=ls.get('setup')||{};s[e.target.id]=e.target.value;ls.set('setup',s)}});
document.addEventListener('change',e=>{const i=e.target;
 if(i.dataset.f){const s=at(i.dataset.p),[b,x,n]=i.dataset.p.split('-').map(Number),v=Math.max(0,num(i.value,s[i.dataset.f]));if(i.dataset.f==='r')s.r=Math.round(v);else{s.w=v;if(s.t==='work')d.blocks[b].items[x].sets.slice(n+1).forEach(o=>{if(!o.done&&o.t==='work')o.w=v})}i.value=i.dataset.f==='w'?kg(s.w):s.r;saveDraft();sync()}
 else if(i.dataset.swap){const [b,x]=i.dataset.swap.split('-').map(Number),o=d.blocks[b].items[x];st.swap[o.slot]=i.value;const z=o.sets.slice(-1)[0],n=accItem(st,i.value,o.cfg,weekAt(st,d.week),d.ease?.9:1);if(z.end)Object.assign(n.sets.slice(-1)[0],{rest:z.rest,end:1});n.sets.forEach(s=>s.pw=s.w);d.blocks[b].items[x]=n;saveState();saveDraft();render()}
 else if(i.dataset.n&&st&&!i.id.startsWith('new-')){const k=i.dataset.n,v=num(i.value);
  if(k.startsWith('pr-')){const l=k.slice(3);if(v>=20&&v<=500&&v!==st.pr[l]){st.pr[l]=v;st.tm[l]=v*.9;delete st.tested[l]}else i.value=kg(st.pr[l])}
  else if(k==='week'){st.week=v;st.done=[];st.notes=[]}else if(k==='bar'){if(v>=5&&v<=30)st.bar=v;else i.value=kg(st.bar)}else if(k==='sex'||k==='dob'||k==='act'||k==='goal')st[k]=i.value;else st[k]=v;saveState();const L=$('#lv');if(L)L.innerHTML=levels();const F=$('#food');if(F)F.innerHTML=food()}});
addEventListener('hashchange',()=>{if(!d&&st)show(location.hash.slice(1))});
/* ---------- boot ---------- */
async function boot(){
 const fail=m=>{if(ready)return;$('#app').innerHTML=`<header class="hero"><div class="w"><h1>Could not load your plan</h1><p>${m}</p><button class="go" data-a="retry">Try again</button></div></header>`};
 const t=setTimeout(()=>fail('The connection is slow or you are signed out of Claude. Your saved training is untouched.'),12000);
 db=await openDb().catch(()=>null);if(!db){fail('Open this page while signed in to Claude so it can reach your saved training.');return}
 const local=ls.get('draft');let dr=null;try{const s=await db.doc('app/draft').get();dr=s.exists?clone(s.data()):null}catch{}
 const cand=[local,dr].filter(Boolean).sort((a,b)=>num(b.ts)-num(a.ts))[0];
 db.doc('app/state').onSnapshot(s=>{if(!s.exists&&s.metadata?.fromCache)return;
  if(ready){if(s.exists&&!d&&!busy&&!s.metadata?.hasPendingWrites){const n=norm(s.data());if(JSON.stringify(n)!==JSON.stringify(st)&&!/INPUT|SELECT/.test(document.activeElement?.tagName)){st=n;render();charts()}}return}
  clearTimeout(t);st=s.exists?norm(s.data()):null;ready=true;
  if(st&&cand?.blocks&&cand.week===st.week&&cand.cycle===st.cycle&&!st.done.includes(cand.key)){d=cand;if(!d.blocks.some(b=>b.items.some(i=>i.sets.some(s=>s.done))))d.blocks=planned(d.key,d.ease); // nothing logged yet: use the current plan
   if(d.rest&&d.rest<Date.now())beeped=d.rest}
  show(location.hash.slice(1))},()=>fail('Your saved training is untouched. Try again in a moment.'));
 db.collection('sessions').orderBy('ts','desc').limit(300).onSnapshot(s=>{hist=s.docs.map(x=>({id:x.id,...clone(x.data())}));if(ready&&st&&!d&&view==='progress'){render();charts()}},()=>{})}
boot();
self.claude?.use?.('tts')?.then(t=>{tts=t}).catch(()=>{});
