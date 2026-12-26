// Only does something inside the iPhone app (ios/). A web page sleeps when the phone locks, so instead of beeping
// itself, the page hands the app every upcoming sound with its exact time, and the app plays them.
function cues(){const o=[],add=(t,k,say)=>o.push({t:Math.round(t),k,...(say&&TC.voice?{say}:{})}),count=t=>[3,2,1].forEach(x=>add(t-x*1000,'tick'));
 if(d){
  if(d.auto){const c=cur();if(!c)return o;const it=itemAt(c),left=it.sets.slice(c[2]).filter(s=>!s.done),n=it.sets.filter(s=>s.t==='work').length;let t=d.auto.next;
   left.forEach((s,i)=>{count(t);add(t,'go',callOf('Set',n-left.length+i+1,n));if(i<left.length-1)t+=(d.auto.iv+(i?0:d.auto.add||0))*1000;else if(s.rest&&d.blocks.length>1){const e=t+(d.auto.wk+s.rest)*1000;count(e);add(e,'go')}})}
  else if(d.rest){count(d.rest);add(d.rest,'go')}}
 else if(R&&!R.paused&&R.fin==null){let t=R.start;R.ph.forEach((p,i)=>{if(i)add(t,p.k==='work'?'go':'rest',p.say);if(p.s==null)return;t+=p.s*1000;count(t);if(i===R.ph.length-1)add(t,'end')})}
 return o.sort((a,b)=>a.t-b.t)}
if(NATIVE){
 let sent='',on=null,bt;
 const push=()=>{if(!ready)return;const c=cues(),j=JSON.stringify(c);if(j!==sent){sent=j;toNative('cues',{list:c})}const a=!!d||!!(R&&!R.paused&&!where(Date.now()).done);if(a!==on)toNative('awake',{on:on=a})};
 setInterval(push,100);document.addEventListener('click',()=>setTimeout(push));document.addEventListener('visibilitychange',push);
 // The copy leaves out the undo data of all but the newest session, to stay small
 const copy=()=>{if(!st)return;const s=hist.map(({before,...h},i)=>i?h:{...h,before});toNative('backup',{text:JSON.stringify({app:'barbell-plan',v:1,state:st,sessions:s}),count:s.length})};
 self.dataChanged=()=>{clearTimeout(bt);bt=setTimeout(copy,1200)};
 // Called by the app with the copy it has. Only offered when this phone has no plan yet.
 self.foundBackup=t=>{if(!ready)return setTimeout(()=>self.foundBackup(t),300);const x=parseBackup(t);if(st||!x||impTxt)return;impTxt=t;msg=`Found your iCloud copy with ${x.sessions.length} ${x.sessions.length===1?'session':'sessions'}. Tap Restore this backup.`;render()};
 toNative('ready');self.dataChanged()}
