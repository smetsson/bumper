// Offline support. Change VERSION with every release so phones fetch the new files.
const VERSION='bumper-11',FILES=['./','index.html','app.css','logic.js','store.js','views.js','app.js','native.js','manifest.webmanifest','fonts/archivo.woff2','icons/180.png','icons/192.png','icons/512.png'];
addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bumper-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))});
