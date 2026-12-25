// Everything that draws. State variables (st, d, R, ...) live in app.js.
/* ---------- plates ---------- */
const PL=[[25,'#d8203a',74,20],[20,'#1f5fd0',74,17],[15,'#f4c61a',74,15],[10,'#22934f',74,12],[5,'#f5f2f0',42,11],[2.5,'#d8203a',36,9],[2,'#1f5fd0',33,8],[1.5,'#f4c61a',30,8],[1,'#22934f',27,7],[.5,'#f5f2f0',23,6]];
function plates(w,bar){let s=Math.round((w-bar)/2*100)/100;const o=[];for(const p of PL)while(s>=p[0]-1e-6){o.push(p);s-=p[0]}return o}
const side=(w,bar)=>{const p=plates(w,bar);return p.length?p.map(x=>x[0]).join(' + ')+' kg per side':'empty bar'};
let lastBar='';
function barSvg(w,bar){const p=plates(w,bar),k='#140f0e',fresh=lastBar!==w+'/'+bar;lastBar=w+'/'+bar;let x=128,g='';
 p.forEach(([kgs,c,h,t],i)=>{for(const r of [0,1]){const X=r?600-x:x-t;g+=`<g class="pl" style="--i:${i};--f:${r?1:-1}"><rect x="${X}" y="${90-h}" width="${t}" height="${h*2}" rx="4" fill="${c}" stroke="${k}" stroke-width="2"/><rect x="${X+2.5}" y="${95-h}" width="3" height="${h*2-10}" rx="1.5" fill="#fff" opacity=".5"/><rect x="${X+t-4}" y="${95-h}" width="2.5" height="${h*2-10}" fill="#000" opacity=".22"/></g>`}x-=t+1});
 const m=`stroke="${k}" stroke-width="2"`;
 return`<svg class="bar ${fresh?'fresh':''}" viewBox="0 10 600 160" role="img" aria-label="Barbell with ${esc(side(w,bar))}"><defs><linearGradient id="st" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#cfcac6"/><stop offset="1" stop-color="#8d8782"/></linearGradient></defs><rect x="8" y="82" width="122" height="16" rx="4" fill="url(#st)" ${m}/><rect x="470" y="82" width="122" height="16" rx="4" fill="url(#st)" ${m}/><rect x="134" y="85.500" width="332" height="9" fill="url(#st)" ${m}/><rect x="129" y="74" width="10" height="32" rx="3" fill="url(#st)" ${m}/><rect x="461" y="74" width="10" height="32" rx="3" fill="url(#st)" ${m}/>${g}</svg>`}
// The face of a competition plate. dial: swaps the steel hub for a dark centre with a progress ring on the rim.
let uid=0;
function plateSvg(top,bottom,dial){const a='a'+ ++uid,b='b'+uid,h='h'+uid;
 return`<svg class="plate" viewBox="0 0 400 400" aria-hidden="true"><defs><path id="${a}" d="M42 200a158 158 0 0 1 316 0"/><path id="${b}" d="M31 200a169 169 0 0 0 338 0"/><linearGradient id="${h}" x2="1" y2="1"><stop stop-color="#f4f1ee"/><stop offset=".5" stop-color="#b9b3ae"/><stop offset="1" stop-color="#77716c"/></linearGradient></defs>
 <circle cx="200" cy="206" r="194" fill="#000" opacity=".25"/><circle cx="200" cy="200" r="194" class="p1"/><circle cx="200" cy="200" r="184" class="p2"/><path d="M27 138A184 184 0 0 1 200 16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
 <circle cx="200" cy="200" r="${dial?138:134}" class="p3"/><path d="M328 262A142 142 0 0 1 200 342" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>
 <text class="pt"><textPath href="#${a}" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text><text class="pt sm"><textPath href="#${b}" startOffset="50%" text-anchor="middle">${esc(bottom)}</textPath></text>
 ${dial?`<circle cx="200" cy="200" r="128" fill="#12100f"/><circle cx="200" cy="200" r="189" class="rt"/><circle cx="200" cy="200" r="189" class="rg" id="rg" pathLength="100" transform="rotate(-90 200 200)"/>`
 :`<circle cx="200" cy="200" r="78" class="p1"/><circle cx="200" cy="200" r="64" fill="url(#${h})"/><circle cx="200" cy="200" r="50" fill="none" stroke="#5d5752" stroke-width="2" opacity=".6"/><circle cx="200" cy="200" r="27" fill="#171413"/><path d="M174 193A27 27 0 0 1 207 174" fill="none" stroke="#000" stroke-width="3" opacity=".6"/>`}</svg>`}
const dial=(top,bottom,big,small)=>`<div class="dial">${plateSvg(top,bottom,1)}<div class="hub"><b id="${big}"></b><span id="${small}"></span></div></div>`;
const mini=(k,done)=>`<svg viewBox="0 0 60 60" data-day="${k}" aria-hidden="true"><circle cx="30" cy="30" r="28" class="p1"/><circle cx="30" cy="30" r="25" class="p2"/><circle cx="30" cy="30" r="17" class="p3"/>${done?'<circle cx="30" cy="30" r="12" fill="#fff"/><path d="M24 30.500l4 4 8-9" fill="none" stroke="#12100f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="30" cy="30" r="9" fill="#d5d0cb"/><circle cx="30" cy="30" r="4" fill="#171413"/>'}</svg>`;
/* ---------- shared bits ---------- */
const ICON={today:'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',plan:'<path d="M4 20v-5M9 20v-9M14 20V8M19 20V4"/>',progress:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',timer:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 2.500h5"/>',numbers:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.500 4-6.500 8-6.500s7.200 2 8 6.500"/>'};
const navBar=()=>`<nav aria-label="Views">${[['today','Train'],['plan','Plan'],['progress','Progress'],['timer','Timer'],['numbers','Numbers']].map(([k,n])=>`<button data-a="view" data-v="${k}" ${view===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}</button>`).join('')}</nav>`;
const phaseName=()=>{const W=WEEKS[st.week];return W.test?'Max test':W.n+(W.light?' week':' phase')};
const lvl=(W)=>W.test?1:Math.max(.16,(W.p-.6)/.5);
const ridge=()=>`<div class="ridge" aria-hidden="true">${WEEKS.slice(1).map((W,i)=>`<i class="${i+1<st.week?'past':i+1===st.week?'now':''}" style="height:${Math.round(lvl(W)*100)}%"></i>`).join('')}</div>`;
const repText=(it,s)=>s.t==='work'&&EX[it.id]?.max?'max reps':(s.lo===s.hi?s.lo:s.lo+' to '+s.hi)+(EX[it.id]?.sec?' seconds':'');
const onBar=it=>it.lift||EX[it.id]?.bar;
const setsOf=it=>{const w=it.sets.filter(x=>x.t!=='warm');return it.test?w.length+' attempts':`${w.length} x ${repText(it,w[0])}`};
function loadOf(it){const w=it.sets.filter(x=>x.t!=='warm'),e=EX[it.id];if(it.test)return w.map(x=>kg(x.w)).join(', ')+' kg';
 return(w[0].w?(it.est?'~':'')+kg(w[0].w)+' kg':'Bodyweight')+(w[0].w&&e?.u?' '+e.u:'')+(e?.each?', each '+(e.per||'leg'):'')}
const restOf=b=>{const s=b.items[b.items.length-1].sets.find(x=>x.t!=='warm');return mmss(s.rest)};
const blockName=b=>b.ss?`Superset ${b.ss}, rest ${restOf(b)} after each pair`:`Main lift, rest ${restOf(b)}`;
const note=(h,x='')=>`<div class="note ${x}">${h}</div>`;
/* ---------- train ---------- */
function today(e){
 const k=curKey(),B=build(st,k,ease),m=B[0].items[0],W=WEEKS[st.week],top=m.sets.find(s=>s.t!=='warm'),c=clash(st,k,Date.now());
 const alt=c&&KEYS.find(x=>!st.done.includes(x)&&!clash(st,x,Date.now())),gap=st.last?day(Date.now())-day(st.last.ts):0,warm=m.sets.filter(s=>s.t==='warm');
 return`<header class="hero train"><div class="deco">${plateSvg('','WEEK '+st.week)}</div><div class="w">
 <p class="kick">Week ${st.week} of 13, ${phaseName().toLowerCase()}</p><h1>${DAYS[k]}</h1>
 <div class="load"><b>${kg(top.w)}</b><span>kg<br>${m.test?'opener':setsOf(m)}</span></div>
 <p class="what">${esc(m.n)}${onBar(m)?'<br>'+side(top.w,st.bar):''}</p>${onBar(m)?barSvg(top.w,st.bar):''}
 <button class="go" data-a="start">Start session<small>about ${minutes(B)} min</small></button>
 <div class="acts"><button data-a="ease" aria-pressed="${ease}">10% lighter today</button><button data-a="skip">${arm==='skip'?'Tap again to skip':'Skip it'}</button></div></div></header>
 <main class="w">${e}${hint()}
 ${c?note(`${c}${alt?` ${DAYS[alt]} is a better fit now; pick it below.`:''}`):''}
 ${gap>=10?note(`It has been ${gap} days. The plan waited for you. Use “10% lighter today” to ease back in.`):''}
 ${W.test&&k!=='build'?note('Only attempt a max with safety arms or a spotter for squat and bench. Stop if your form breaks down or something hurts.'):''}
 ${st.notes.length?note(`<h3>What changed after last time</h3>${st.notes.map(n=>`<p>${esc(n)}</p>`).join('')}`):''}
 <section><h2>This week, any order</h2><div class="pick">${KEYS.map(x=>{const f=st.done.includes(x);return`<button data-a="pick" data-v="${x}" aria-pressed="${x===k}" ${f?'disabled':''}>${mini(x,f)}<b>${DAYS[x].replace(' day','')}</b><small>${f?'done':x===nextKey()?'up next':'to do'}</small></button>`}).join('')}</div></section>
 <section><h2>What you will do</h2>${B.map(b=>`<div class="card"><p class="cap">${blockName(b)}</p>${b.items.map(it=>`<div class="line"><div><h3>${esc(it.n)}</h3></div><div><b>${setsOf(it)}</b><span>${loadOf(it)}</span></div></div>`).join('')}${b.ss?'':`<div class="ramp"><span>Warm-up</span>${warm.map(s=>`<i>${s.w?kg(s.w):'light'} x ${s.r}</i>`).join('')}</div>`}</div>`).join('')}
 ${B.some(b=>b.items.some(i=>i.est&&i.sets.at(-1).w))?'<p class="dim">~ is a starting estimate. Change it on the day and the app remembers.</p>':''}</section></main>`}
const hint=()=>INSTALLED||ls.get('hint')?'':note('<h3>Put it on your home screen</h3><p>On iPhone: tap Share, then Add to Home Screen. It then opens full screen and works without a connection. Do this before you start logging: the installed app keeps its own data.</p><button data-a="hint">Got it</button>');
/* ---------- in a session ---------- */
function row(bi,ii,si,s,it,cur){const id=`${bi}-${ii}-${si}`,wn=it.sets.slice(0,si+1).filter(x=>(x.t==='warm')===(s.t==='warm')).length,sec=EX[it.id]?.sec;
 return`<div class="set ${cur?'cur':''} ${s.done?'ok':''}"><span>${s.t==='warm'?'Warm-up':s.t==='try'?'Try '+wn:'Set '+wn}</span>
 <label><input id="w${id}" data-p="${id}" data-f="w" inputmode="decimal" value="${kg(s.w)}" aria-label="Weight in kg">kg</label><label><input id="r${id}" data-p="${id}" data-f="r" inputmode="numeric" value="${s.r}" aria-label="${sec?'Seconds':'Reps'}">${sec?'sec':'reps'}</label>
 <button class="tick" data-a="tick" data-p="${id}" aria-pressed="${!!s.done}" aria-label="Set done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></button></div>`}
function heroCur(){const c=cur();if(!c)return`<p class="kick" id="pk"></p><h1>All sets done</h1>${dial(DAYS[d.key],'WEEK '+d.week,'dt','dl')}<p class="cue">Finish to save and update your next weights.</p>`;const it=itemAt(c),s=at(c),e=EX[it.id];
 const tip=it.lift||s.t!=='work'?'':e.tip?e.tip:e.max?'Stop when your form slips.':`Stop with ${e.sec?'a few seconds':d.key==='build'?'1 good rep':'1 or 2 good reps'} left.`;
 return`<p class="kick" id="pk"></p><h1>${d.auto?setNo(c):esc(it.n)}</h1>${dial(it.n,s.t==='warm'?'WARM-UP':s.t==='try'?'MAX ATTEMPT':setNo(c),'dt','dl')}
 <p class="cue"><strong>${s.t==='warm'?'Warm-up: ':''}${s.w?kg(s.w)+' kg'+(e?.u?' '+e.u:''):'Bodyweight'} x ${repText(it,s)}</strong>${onBar(it)?`<br>${side(s.w,st.bar)}`:''}${tip?'<br>'+tip:''}</p>${onBar(it)?barSvg(s.w,st.bar):''}`}
function active(e){const c=cur();return`<header class="hero live"><div class="w"><p class="top"><span>${DAYS[d.key]}</span><span id="el"></span></p><div id="hc">${heroCur()}</div></div></header><main class="w">${e}
 ${d.blocks.map((b,bi)=>`<section class="card"><p class="cap">${blockName(b)}</p>${b.items.map((it,ii)=>{const opts=it.cfg?.opts||[],a=st.acc[accKey(it.id,it.cfg)];
 return`<div class="ex">${opts.length>1&&!it.sets.some(s=>s.done)?`<select id="sw${bi}${ii}" data-swap="${bi}-${ii}" aria-label="Exercise">${opts.map(o=>`<option value="${o}" ${o===it.id?'selected':''}>${EX[o].n}</option>`).join('')}</select>`:`<h3>${esc(it.n)}</h3>`}
 <p class="dim">${setsOf(it)}, ${loadOf(it)}${a?`. Last time ${kgOr(a.lw).toLowerCase()} x ${(a.lr||[]).map(num).join(', ')}`:''}</p>
 ${it.sets.map((s,si)=>row(bi,ii,si,s,it,c&&c.join()===[bi,ii,si].join())).join('')}</div>`}).join('')}</section>`).join('')}
 <div class="acts"><button data-a="finish">${arm==='finish'?'Tap again to finish':'Finish early'}</button><button data-a="discard">${arm==='discard'?'Tap again to delete this session':'Discard session'}</button></div></main>`}
const ev0warm=()=>!d.lastP||at(d.lastP).t==='warm';
const step=(a,p,v,mid)=>`<div class="step"><button data-a="${a}" ${p?`data-p="${p}"`:''} data-v="${-v}" aria-label="Less">−</button>${mid}<button data-a="${a}" ${p?`data-p="${p}"`:''} data-v="${v}" aria-label="More">+</button></div>`;
function dock(){const D=$('#dock');if(!d){D.innerHTML='';return}
 const c=cur(),L=d.lastP&&at(d.lastP)?.done?d.lastP:null,s=c&&at(c),resting=!!d.rest;
 const main=d.blocks[0].items[0],askR=main.lift&&!main.test&&!WEEKS[d.week].light&&!d.ease&&main.sets.every(x=>x.done)&&d.rir==null;
 const ep=L?L:c?c.join('-'):null,ev=ep&&at(ep),head=`<div class="mini"><b id="tm"></b><p><span id="ph"></span><strong id="nx"></strong></p></div>`;
 if(d.auto){D.innerHTML=`<div class="dock auto"><div class="w">${head}<p id="lk" ${lock?'hidden':''}>Your phone did not let the app keep the screen on. Set auto-lock to a longer time so the beeps keep going.</p>
  <div class="row"><button data-a="hfadd">+30 s rest</button><button data-a="hfstop">Stop hands-free</button></div></div></div>`;dockText();tick();dialTick();return}
 const hf=hfSets(),hideRep=hf&&ev0warm();
 D.innerHTML=`<div class="dock"><div class="w">${askR?`<div class="rir"><p>Good reps left after that last ${esc(main.n.toLowerCase())} set? Correct any missed reps in the list first.</p><div class="row">${[0,1,2,3,4].map(n=>`<button data-a="rir" data-v="${n}">${n===4?'4+':n}</button>`).join('')}</div></div>`:''}${head}
 <div class="row">${ev&&ev.t!=='try'&&!hideRep?step('rep',ep,1,`<span class="val"><b><span id="rv">${ev.r}</span> ${EX[itemAt(ep.split('-')).id]?.sec?'sec':'reps'}</b><small>${ev.done?'last set':'this set'}</small></span>`):''}
 ${resting&&c?'<button data-a="more">+30 s</button>':''}
 ${!c?`<button class="go" data-a="save" ${busy?'disabled':''}>${busy?'Saving':'Finish and save'}</button>`:s.t==='try'?'<button data-a="miss">Missed</button><button class="go" data-a="done">Made it</button>':'<button class="go" data-a="done">Complete set</button>'}</div>
 ${hf?`<div class="row">${step('hfiv','',5,`<span class="val"><b id="iv">${mmss(ivOf(hf.s))}</b><small>per set</small></span>`)}<button class="hf" data-a="hfgo">Start hands-free</button></div>`:''}</div></div>`;
 dockText();tick();dialTick()}
function dockText(){const c=cur(),n=$('#nx');if(!n)return;if(!c){n.textContent='Nice work';return}const it=itemAt(c),s=at(c);n.textContent=`${it.n}, ${s.w?kg(s.w)+' kg':'bodyweight'} x ${EX[it.id]?.max&&s.t==='work'?'max':s.t==='work'?s.r:s.lo}${EX[it.id]?.sec?' sec':''}`}
// Fills the plate dial: rest countdown while resting, otherwise the weight to lift
let restKey=0,restMax=1;
const put=(i,v)=>{const x=$(i);if(x&&x.textContent!==v)x.textContent=v};
function ring(f){const r=$('#rg');if(r)r.style.strokeDashoffset=String(100-Math.max(0,Math.min(1,f))*100)}
function dialTick(){if(!d||!$('#dt'))return;const now=Date.now(),c=cur(),h=$('.hero.live');let big,small,f,k='';
 if(!c){big=mmss(((d.end||now)-d.start)/1000);small='session time';f=1}
 else{const s=at(c),it=itemAt(c),l=d.auto?(d.auto.next-now)/1000:d.rest?(d.rest-now)/1000:0;
  if(d.auto){big=l>0?mmss(Math.ceil(l)):'Lift';small=l>0?'until '+setNo(c).toLowerCase():setNo(c);f=l>0?l/d.auto.iv:1;k=l>0?'rest':'lift'}
  else if(l>0){if(restKey!==d.rest){restKey=d.rest;restMax=Math.max(l,s.t==='warm'?40:60)}big=mmss(Math.ceil(l));small='rest';f=l/restMax;k='rest'}
  else{big=s.w?kg(s.w):EX[it.id]?.max?'Max':String(s.r);small=s.w?`kg x ${EX[it.id]?.max&&s.t==='work'?'max':s.lo===s.hi?s.lo:s.lo+' to '+s.hi}`:EX[it.id]?.sec?'seconds':'reps';f=it.sets.filter(x=>x.done).length/it.sets.length}}
 put('#dt',big);put('#dl',small);put('#pk',$('#ph')?.textContent||'');$('#dt').className=big.length>4?'l':'';ring(f);if(h.dataset.k!==k)h.dataset.k=k}
/* ---------- finished ---------- */
function finished(){return`<header class="hero done" data-day="${fin.key}"><div class="deco">${plateSvg('','DONE')}</div><div class="w"><p class="kick">${esc(date(fin.ts))}</p><h1>${DAYS[fin.key]} done</h1>
 <div class="load"><b>${fin.vol.toLocaleString()}</b><span>kg<br>lifted</span></div><p class="what">${fin.sets} working sets in ${fin.min} minutes.<br>${st.done.length?`${st.done.length} of 4 sessions this week.`:'That completes the week.'}</p>
 <button class="go" data-a="view" data-v="today">See what is next</button></div></header>
 <main class="w">${st.notes.length?note(`<h3>Next time</h3>${st.notes.map(n=>`<p>${esc(n)}</p>`).join('')}`):note('Your weights stay the same next time. Aim for one more rep on the accessories.')}</main>`}
/* ---------- plan ---------- */
let planWeek=0;
function plan(e){const left=(13-st.week)*4-st.done.length,when=Date.now()+Math.max(0,left)/4*7*864e5,sel=planWeek||st.week;
 const cell=(k,i)=>{const it=build({...st,week:i,done:[]},k)[0].items[0],x=it.sets.filter(q=>q.t!=='warm');return it.test?['3 tries','up to '+kg(x[2].w)]:[`${x.length} x ${x[0].lo}`,kg(x[0].w)]};
 const S=WEEKS[sel];
 return`<header class="hero"><div class="w"><p class="kick">Cycle ${st.cycle}, ${st.done.length} of 4 sessions done this week</p><h1>${st.week===13?'Test week is here':'Max test around '+date(when,{day:'numeric',month:'long'})}</h1>
 <div class="mount" role="group" aria-label="Weeks">${WEEKS.slice(1).map((W,i)=>`<button data-a="pw" data-v="${i+1}" aria-pressed="${i+1===sel}" class="${i+1<st.week?'past':''} ${i+1===st.week?'now':''}" aria-label="Week ${i+1}, ${W.n}"><i style="height:${Math.round(lvl(W)*100)}%"></i>${i+1}</button>`).join('')}</div></div></header><main class="w">${e}
 <section><h2>Week ${sel}: ${S.test?'max test':S.n.toLowerCase()}${sel===st.week?', now':''}</h2><div class="trio">${['squat','bench','deadlift'].map(k=>{const [a,b]=cell(k,sel);return`<div data-day="${k}"><span>${k[0].toUpperCase()+k.slice(1)}</span><b>${b}</b><span>${a}${S.test?'':', kg'}</span></div>`}).join('')}</div>
 <p class="dim">${S.test?'Three attempts per lift. Your best one sets the next cycle.':S.light?'Lighter on purpose, so you recover and come back stronger.':sel<5?'More reps at moderate weight, to build muscle and technique.':sel<9?'Fewer reps, heavier weight.':'Short, heavy sets that prepare you for the test.'} Future weights move with what you log. Test date assumes four sessions a week.</p></section>
 <section><details><summary>All 13 weeks</summary><table><thead><tr><th>Week</th><th>Squat</th><th>Bench</th><th>Deadlift</th></tr></thead><tbody>${WEEKS.slice(1).map((W,i)=>`<tr class="${i+1===st.week?'now':''}"><td>${i+1} ${W.n}</td>${['squat','bench','deadlift'].map(k=>{const c=cell(k,i+1);return`<td>${W.test?c[1]:c[0].replaceAll(' ','')+' at '+c[1]}</td>`}).join('')}</tr>`).join('')}</tbody></table></details>
 <details><summary>How your weights are set</summary><h3>Main lifts</h3><p>Weights are a percentage of 90% of your estimated max. If the last set leaves plenty in reserve, the estimate rises by up to 2.5%. If you miss reps, it drops by 2.5% to 5%. The light back squat on bench day follows your squat estimate automatically.</p><h3>Accessories</h3><p>First time, the app estimates from your main lifts. After that it uses your log: hit the top of the rep range on every set and the weight goes up, fall below the range and it comes down. On build day, take each set to about RPE 9, one good rep short of failure.</p><h3>Test week</h3><p>Your best successful attempt becomes the new max for the next cycle, even if it is lower than an old estimate.</p></details></section></main>`}
/* ---------- progress ---------- */
const kgOr=w=>num(w)?kg(num(w))+' kg':'Bodyweight';
const volume=h=>(h.items||[]).reduce((a,x)=>a+(x.s||[]).reduce((q,s)=>q+num(s[0])*num(s[1]),0),0);
function progress(e){const logs=hist.filter(h=>!h.skipped),lv=levelData();
 return`<header class="hero"><div class="w"><p class="kick">Cycle ${st.cycle}, week ${st.week}</p><h1>${logs.length?'Your progress':'Your progress starts here'}</h1>
 <div class="stats"><div><b>${logs.length}</b><span>${logs.length===1?'session':'sessions'}</span></div><div><b>${(logs.reduce((a,h)=>a+volume(h),0)/1000).toFixed(1)}</b><span>tonnes lifted</span></div><div><b>${(logs.reduce((a,h)=>a+num(h.min),0)/60).toFixed(1)}</b><span>hours trained</span></div></div></div></header><main class="w">${e}
 <section><h2>Estimated max</h2><div class="lifts">${Object.keys(LIFTS).map(l=>`<div class="card lift" data-day="${l}"><div class="lt"><div><h3>${LIFTS[l]}</h3><p class="dim">${st.tested[l]?'Tested':'Entered'} max ${kg(st.pr[l])} kg${lv?`. ${lv.find(x=>x.l===l).name}`:''}</p></div><div class="fig"><b>${kg(rnd(st.tm[l]/.9,.5))}</b> kg</div></div><svg data-l="${l}" role="img" aria-label="${LIFTS[l]} estimated max over time"></svg></div>`).join('')}</div></section>
 ${Object.keys(st.acc).filter(exOf).length?`<section><h2>Accessory weights</h2><table><thead><tr><th>Exercise</th><th>Last</th><th>Next</th></tr></thead><tbody>${Object.keys(st.acc).filter(exOf).map(k=>`<tr><td>${exOf(k).n}${k.endsWith('_build')?', build day':''}</td><td>${kgOr(st.acc[k].lw)} x ${(st.acc[k].lr||[]).map(num).join(', ')}</td><td><strong>${kgOr(st.acc[k].w)}</strong></td></tr>`).join('')}</tbody></table></section>`:''}
 <section><h2>Session log</h2>${hist.length?hist.map((h,i)=>`<details ${i===0&&arm==='undo'?'open':''}><summary><span class="dot" data-day="${DAYS[h.key]?h.key:'squat'}"></span><b>${DAYS[h.key]||''}</b><span class="dim">${esc(date(num(h.ts)))}${h.skipped?', skipped':`, ${num(h.min)} min`}</span></summary>${(h.items||[]).map(x=>`<p><strong>${esc(x.n)}</strong> ${(x.s||[]).map(s=>(num(s[0])?kg(num(s[0]))+' x ':'')+num(s[1])+(num(s[0])?'':' reps')).join(', ')}</p>`).join('')}${i===0&&h.before?`<p><button data-a="undo">${arm==='undo'?'Tap again to undo':'Undo this session'}</button></p>`:''}</details>`).join(''):note('Finish your first session and it shows up here, with every set.')}</section></main>`}
function charts(){document.querySelectorAll('svg[data-l]').forEach(v=>{const l=v.dataset.l,p=[...hist].reverse().filter(h=>h.est?.[l]).map(h=>num(h.est[l])),W=v.clientWidth,H=110;v.style.height=p.length<2?'44px':'';
 if(p.length<2){v.innerHTML=`<line x1="0" x2="${W}" y1="12" y2="12" stroke="var(--line)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><text x="0" y="38" fill="var(--dim)" font-size="14">Your trend appears after two sessions</text>`;return}
 const a=Math.min(...p)-2,b=Math.max(...p)+2,X=i=>4+i*(W-60)/(p.length-1),Y=x=>94-(x-a)/(b-a)*76,n=p.length-1,q=p.map((x,i)=>X(i)+','+Y(x)).join(' ');
 v.innerHTML=`<polygon points="${X(0)},${H} ${q} ${X(n)},${H}" fill="var(--c)" opacity=".22"/><polyline points="${q}" fill="none" stroke="var(--cl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(n)}" cy="${Y(p[n])}" r="6" fill="var(--cl)"/><text x="${X(n)+12}" y="${Y(p[n])+5}" fill="var(--ink)" font-size="15" font-weight="700">${kg(rnd(p[n],.5))}</text><text x="${X(0)}" y="${Math.max(14,Y(p[0])-10)}" fill="var(--dim)" font-size="13">${kg(rnd(p[0],.5))}</text>`})}
/* ---------- timer ---------- */
const MODES={emom:['EMOM','Start a set on every interval, for a number of rounds.'],amrap:['AMRAP','As many rounds as possible before the clock hits zero.'],time:['For time','Counts up until you finish or reach the time cap.'],tabata:['Tabata','Fixed work and rest, repeated.'],mix:['Mix','Build your own sequence of work and rest.']};
const two2=(id,n,v)=>`<input id="${id}-m" data-tf="${id}" inputmode="numeric" value="${Math.floor(v/60)}" aria-label="${n}, minutes"><span>min</span><input id="${id}-s" data-tf="${id}" inputmode="numeric" value="${String(v%60).padStart(2,'0')}" aria-label="${n}, seconds"><span>sec</span>`;
const tbtn=(id,n,v,t)=>`<button data-a="tstep" data-p="${id}" data-v="${v}" aria-label="${n}, ${v<0?'less':'more'}">${t}</button>`;
const tf=(id,n,v,s)=>`<div class="tf long"><b>${n}</b>${tbtn(id,n,-s,'−')}${two2(id,n,v)}${tbtn(id,n,s,'+')}</div>`;
const nf=(id,n,v)=>`<div class="tf"><b>${n}</b>${tbtn(id,n,-1,'−')}<input id="${id}-n" data-tf="${id}" inputmode="numeric" value="${v}" aria-label="${n}">${tbtn(id,n,1,'+')}</div>`;
function timer(e){if(R)return face();const m=TC.mode,x=TC[m],tot=totalOf(TC);
 return`<header class="hero"><div class="w"><p class="kick">Workout timer</p><h1>${MODES[m][0]}</h1><p>${MODES[m][1]}</p>
 <div class="modes">${Object.keys(MODES).map(k=>`<button data-a="tmode" data-v="${k}" aria-pressed="${k===m}">${MODES[k][0]}</button>`).join('')}</div></div></header><main class="w">${e}<div class="card">
 ${m==='emom'?tf('emom.iv','Every',x.iv,5)+nf('emom.n','Rounds',x.n):m==='amrap'?tf('amrap.t','Work time',x.t,60)+nf('amrap.n','Number of AMRAPs',x.n)+(x.n>1?tf('amrap.rest','Rest between',x.rest,15):''):m==='time'?tf('time.cap','Time cap, 0 for none',x.cap,60)
 :m==='tabata'?tf('tabata.w','Work',x.w,5)+tf('tabata.r','Rest',x.r,5)+nf('tabata.n','Rounds',x.n)
 :x.segs.map((g,j)=>`<div class="tf seg1"><select id="seg${j}" data-seg="${j}" aria-label="Step ${j+1} type"><option value="work" ${g.k==='work'?'selected':''}>Work</option><option value="rest" ${g.k==='rest'?'selected':''}>Rest</option></select>${two2('mix.segs.'+j,'Step '+(j+1),g.s)}<button data-a="tdel" data-v="${j}" aria-label="Remove step ${j+1}" ${x.segs.length<2?'disabled':''}>×</button></div>`).join('')+`<div class="acts"><button data-a="tadd" data-v="work">Add work</button><button data-a="tadd" data-v="rest">Add rest</button></div>`+nf('mix.n','Repeat',x.n)}</div>
 <button class="go" data-a="tgo">Start timer<small id="tot">${totText()}</small></button>
 <div class="tf plain"><b>Say the round out loud</b><button class="txt" data-a="tvoice" aria-pressed="${TC.voice}">${TC.voice?'On':'Off'}</button><button class="txt" data-a="ttest">Test sound</button></div><p class="dim">You get a 10 second countdown first. The voice also calls out your sets when you train hands-free.</p></main>`}
function face(){const w=where(Date.now()),m=R.mode,count=m==='amrap'||m==='time';
 return`<div class="face" id="face" data-k="${w.done?'work':w.p.k}"><div class="w"><div class="mid"><h1 id="fl"></h1>${dial(MODES[m][0],'BUMPER','ft','fk')}<p class="sub" id="fs"></p><p id="lk" ${lock||w.done?'hidden':''}>The app could not keep your screen on. Set auto-lock to a longer time so the beeps keep going.</p></div>
 <div class="acts">${w.done?'<button data-a="tstop">Change timer</button><button class="go" data-a="tagain">Start again</button>':`${count?'<button class="go" data-a="tround">Count round</button>':''}<button data-a="tpause">${R.paused?'Resume':'Pause'}</button>${m==='time'?'<button data-a="tfin">Finish</button>':''}<button data-a="tstop">${arm==='tstop'?'Tap again to stop':'Stop'}</button>`}</div></div></div>`}
function faceTick(){if(!R||d||!$('#ft'))return;const w=where(Date.now());ring(w.done?1:w.p.s?w.left/w.p.s:(w.into%60)/60);put('#fk',w.done?'':w.p.k==='rest'?'rest':w.p.k==='ready'?'seconds':w.p.s&&R.mode!=='time'?'left':'elapsed');$('#ft').className=$('#ft').textContent.length>4?'l':''}
/* ---------- numbers ---------- */
const field=(id,n,v,x='')=>`<label>${n}<input id="${id}" data-n="${id}" inputmode="decimal" value="${v||''}" ${x}></label>`;
function levelData(){const age=st.dob?ageOn(st.dob,Date.now()):null;if(!st.sex||!st.bw||age==null||age<13||age>100)return null;
 return Object.keys(LIFTS).map(l=>{const t=standards(st.sex,st.bw,age,l),m=rnd(st.tm[l]/.9,.5),v=levelOf(t,m);return{l,t,m,v,age,name:v.i<0?'Below Beginner':LEVELS[v.i]}})}
function levels(){const all=levelData();if(!all)return note('Fill in your sex, date of birth and bodyweight below to see your level on each lift.');
 return all.map(({l,m,v,name})=>`<div class="lv card" data-day="${l}"><div class="lt"><h3><span>${LIFTS[l]}: </span>${name}</h3><div class="fig"><b>${kg(m)}</b> kg</div></div><div class="seg" aria-hidden="true">${LEVELS.map((_,j)=>`<i><b style="width:${j<=v.i?100:j===v.i+1?Math.round(v.part*100):0}%"></b></i>`).join('')}</div><p class="dim">${v.i<0?'':`Stronger than at least ${PCT[v.i]}% of lifters. `}${v.next?`${LEVELS[v.i+1]} starts at ${v.next} kg, ${kg(v.next-m)} kg to go.`:'That is the top level.'}</p></div>`).join('')
 +`<details><summary>What each level takes</summary><table><thead><tr><th>Level</th><th>Squat</th><th>Bench</th><th>Deadlift</th></tr></thead><tbody>${LEVELS.map((n,j)=>`<tr><td>${n}</td>${['squat','bench','deadlift'].map(l=>`<td>${all.find(a=>a.l===l).t[j]} kg</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p class="dim">For a ${st.sex==='m'?'man':'woman'} of ${all[0].age} at ${kg(st.bw)} kg. Uses your current working estimate, so it moves as you train. Standards from <a href="https://strengthlevel.com/strength-standards" target="_blank" rel="noopener">Strength Level</a>, based on lifters who log there, not the general population.</p></details>`}
function backup(){return`<section><details ${impTxt||msg||arm==='restore'?'open':''}><summary>Back up or move your data</summary><p>${ON_CLAUDE?'Copy everything here, then paste it into the web app to carry on there.':'Your training is stored only on this phone. Save a backup now and then, and before you change phones.'}</p>
 <div class="acts"><button data-a="copy">Copy my data</button>${ON_CLAUDE?'':'<button data-a="file">Save backup file</button>'}</div>${restore()}</details></section>`}
const restore=()=>`<label class="full">Paste a backup here, or choose a backup file<textarea id="imp" rows="3" placeholder="Paste your data">${esc(impTxt)}</textarea></label><input id="impf" type="file" accept=".json,application/json" aria-label="Backup file"><div class="acts"><button data-a="restore">${arm==='restore'?'Tap again to replace everything here':'Restore this backup'}</button></div><p id="msg" role="status">${esc(msg)}</p>`;
function numbers(e){return`<header class="hero"><div class="w"><p class="kick">Every weight comes from these</p><h1>My numbers</h1><div class="grid big3">${Object.keys(LIFTS).map(l=>field('pr-'+l,LIFTS[l]+', kg',kg(st.pr[l]))).join('')}</div><p>Your one-rep maxes. A new max resets that lift's working weights to match it.</p></div></header><main class="w">${e}
 <section><h2>Your level</h2><div id="lv">${levels()}</div></section>
 <section><h2>You and your gym</h2><div class="grid card"><label>Sex<select id="sex" data-n="sex"><option value="">Choose</option><option value="m" ${st.sex==='m'?'selected':''}>Male</option><option value="f" ${st.sex==='f'?'selected':''}>Female</option></select></label><label>Date of birth<input id="dob" type="date" data-n="dob" value="${st.dob}"></label>${field('bw','Bodyweight, kg',st.bw?kg(st.bw):'')}${field('bar','Barbell weight, kg',kg(st.bar))}<label>Round barbell weights to<select id="step" data-n="step">${[1,2,2.5,5].map(x=>`<option value="${x}" ${x===st.step?'selected':''}>${x} kg</option>`).join('')}</select></label><label>Current week<select id="week" data-n="week">${WEEKS.slice(1).map((W,i)=>`<option value="${i+1}" ${i+1===st.week?'selected':''}>Week ${i+1}, ${W.n.toLowerCase()}</option>`).join('')}</select></label></div><p class="dim">Changing the week starts it from its first session. Your log and weights stay.</p></section>${backup()}</main>`}
function setup(){const s=ls.get('setup')||{};return`<header class="hero train"><div class="deco up">${plateSvg('','')}</div><div class="w"><p class="kick">13 weeks to a new max</p><h1>Set up your lifts</h1><p>Enter your best single, tested or estimated. Every weight in the plan comes from these.</p>${barSvg(140,20)}</div></header><main class="w"><p id="err" class="note" role="alert" hidden></p>${hint()}<div class="grid card">${Object.keys(LIFTS).map(l=>field('new-'+l,LIFTS[l]+', kg',esc(s['new-'+l]||''))).join('')}</div><button class="go" data-a="create">Create my plan</button>
 <section style="margin-top:32px"><details ${impTxt||msg||arm==='restore'?'open':''}><summary>I already have data from another device</summary>${restore()}</details></section></main>`}
