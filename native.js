// Only does something inside the iPhone app (ios/). A web page sleeps when the phone locks, so instead of beeping
// itself, the page hands the app every upcoming sound with its exact time, and the app plays them.
function cues(){const o=[],add=(t,k,say)=>o.push({t:Math.round(t),k,...(say&&TC.voice?{say}:{})}),count=t=>[3,2,1].forEach(x=>add(t-x*1000,'tick'));
 if(d){
  if(d.auto){const c=cur();if(!c)return o;const it=itemAt(c),left=it.sets.slice(c[2]).filter(s=>!s.done),n=it.sets.filter(s=>s.t==='work').length;let t=d.auto.next;
   left.forEach((s,i)=>{count(t);add(t,'go',callOf('Set',n-left.length+i+1,n));if(i<left.length-1)t+=(d.auto.iv+(i?0:d.auto.add||0))*1000;else if(s.rest&&d.blocks.length>1){const e=t+(d.auto.wk+s.rest)*1000;count(e);add(e,'go')}})}
  else if(d.rest){count(d.rest);add(d.rest,'go')}}
 else if(R&&!R.paused&&R.fin==null){let t=R.start;R.ph.forEach((p,i)=>{if(i)add(t,p.k==='work'?'go':'rest',p.say);if(p.s==null)return;t+=p.s*1000;count(t);if(i===R.ph.length-1)add(t,'end')})}
 return o.sort((a,b)=>a.t-b.t)}
// What the lock screen shows, planned the same way: from time t (0 = already now) until the next entry.
// end = count down to it, up = count up from it
function liveView(){const o=[],add=(t,k,head,line,sub,x={})=>o.push({t:Math.round(t),k,head,line,sub:sub||'',...x});
 if(d){const c=cur();if(!c){add(0,'done','Done','All sets done','Open Bumper to finish');return o}
  const show=p=>{const it=itemAt(p),s=at(p),e=EX[it.id],w=s.w?kg(s.w)+' kg':'Bodyweight',n=e?.max&&s.t==='work'?'max reps':(s.t==='work'?s.r:s.lo)+(e?.sec?' sec':'');
   return[it.n,`${w} x ${n}, ${s.t==='warm'?'warm-up':s.t==='try'?'max attempt':setNo(p).toLowerCase()}`]};
  if(d.auto){const all=order(d.blocks).filter(([b,i,s])=>!d.blocks[b].items[i].sets[s].done),own=all.filter(p=>p[0]===0);let t=d.auto.next,from=0;
   own.forEach((p,i)=>{const [a,b]=show(p);add(from,'rest',from||p[2]&&d.blocks[0].items[0].sets[p[2]-1].t==='work'?'Rest':'Get ready',a,b,{end:Math.round(t)});from=t+d.auto.wk*1000;add(t,'lift','Lift',a,b);
    if(i<own.length-1)t+=(d.auto.iv+(i?0:d.auto.add||0))*1000;
    else if(all.length>own.length){const [x,y]=show(all[own.length]),e=from+at(p).rest*1000;if(e>from)add(from,'rest','Rest',x,y,{end:Math.round(e)});add(e,'lift','Go',x,y)}
    else add(from,'done','Done','All sets done','Open Bumper to finish')})}
  else{const [a,b]=show(c);if(d.rest&&d.rest>Date.now())add(0,'rest','Rest',a,b,{end:Math.round(d.rest)});add(d.rest||0,'lift',d.rest?'Go':'Up now',a,b)}}
 else if(R&&!where(Date.now()).done){const name=MODES[R.mode][0];if(R.paused){const w=where(Date.now());add(0,'rest','Paused',w.p.l||'Get ready',name);return o}
  let t=R.start;R.ph.forEach((p,i)=>{const nx=R.ph[i+1];add(i?t:0,p.k==='work'?'lift':'rest',p.k==='ready'?'Get ready':p.k==='rest'?'Rest':'Work',p.k==='work'?p.l:nx?.l||name,name,R.mode==='time'&&p.k==='work'?{up:Math.round(t)}:p.s==null?{}:{end:Math.round(t+p.s*1000)});if(p.s!=null){t+=p.s*1000;if(!nx)add(t,'done','Done',name+' finished','')}});
  const now=Date.now();return o.filter((e,i)=>!(o[i+1]&&o[i+1].t<=now))}
 const now=Date.now();return o.filter((e,i)=>!(o[i+1]&&o[i+1].t<=now&&o[i+1].t))}
if(NATIVE){
 let sent='',seen='',on=null,bt;
 const push=()=>{if(!ready)return;const c=cues(),j=JSON.stringify(c);if(j!==sent){sent=j;toNative('cues',{list:c})}const v=liveView(),q=JSON.stringify([v,d?.key]);if(q!==seen){seen=q;toNative('live',{list:v,day:d?d.key:'timer'})}const a=!!d||!!(R&&!R.paused&&!where(Date.now()).done);if(a!==on)toNative('awake',{on:on=a})};
 setInterval(push,100);document.addEventListener('click',()=>setTimeout(push));document.addEventListener('visibilitychange',push);
 // The copy leaves out the undo data of all but the newest session, to stay small
 const copy=()=>{if(!st)return;const s=hist.map(({before,...h},i)=>i?h:{...h,before});toNative('backup',{text:JSON.stringify({app:'barbell-plan',v:1,state:st,sessions:s}),count:s.length})};
 self.dataChanged=()=>{clearTimeout(bt);bt=setTimeout(copy,1200)};
 // Called by the app with the copy it has. Only offered when this phone has no plan yet.
 self.foundBackup=t=>{if(!ready)return setTimeout(()=>self.foundBackup(t),300);const x=parseBackup(t);if(st||!x||impTxt)return;impTxt=t;msg=`Found your iCloud copy with ${x.sessions.length} ${x.sessions.length===1?'session':'sessions'}. Tap Restore this backup.`;render()};
 toNative('ready');self.dataChanged()}
