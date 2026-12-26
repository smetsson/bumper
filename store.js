// Where data lives. On the web: this phone's storage. Opened as a Claude artifact: the artifact's own database.
const ON_CLAUDE=!!self.claude?.use;
// Set inside the iPhone app, which plays the sounds (also when locked) and keeps a copy of the data. See native.js and ios/
const NATIVE=self.webkit?.messageHandlers?.bumper||null,toNative=(type,x={})=>NATIVE?.postMessage({type,...x});
const ls=(()=>{const P=ON_CLAUDE?'':'bt:';return{
 get(k){try{return JSON.parse(localStorage.getItem(P+k))}catch{return null}},
 set(k,v){try{v==null?localStorage.removeItem(P+k):localStorage.setItem(P+k,JSON.stringify(v))}catch{}}}})();
// Same small interface as the artifact database, kept in localStorage
function localDb(){const P='bt:db:',subs=new Set(),tell=()=>{subs.forEach(f=>f());self.dataChanged?.()};
 const read=k=>{try{return JSON.parse(localStorage.getItem(P+k))}catch{return null}};
 const snap=k=>{const v=read(k);return{id:k.split('/')[1],exists:v!=null,data:()=>v,metadata:{fromCache:false,hasPendingWrites:false}}};
 const listen=g=>{subs.add(g);setTimeout(g);return()=>subs.delete(g)};
 return{doc:k=>({get:async()=>snap(k),set:async v=>{localStorage.setItem(P+k,JSON.stringify(v));tell()},delete:async()=>{localStorage.removeItem(P+k);tell()},onSnapshot:f=>listen(()=>f(snap(k)))}),
  collection:c=>{let by='ts',max=1e9;const q={orderBy(f){by=f;return q},limit(n){max=n;return q},onSnapshot:f=>listen(()=>f({docs:Object.keys(localStorage).filter(k=>k.startsWith(P+c+'/')).map(k=>snap(k.slice(P.length))).filter(s=>s.exists).sort((a,b)=>b.data()[by]-a.data()[by]).slice(0,max)}))};return q}}}
const openDb=async()=>ON_CLAUDE?await self.claude.use('db'):(navigator.storage?.persist?.().catch(()=>{}),localDb());
const INSTALLED=ON_CLAUDE||!!NATIVE||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!ON_CLAUDE&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
