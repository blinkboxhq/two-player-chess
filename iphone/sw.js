// Keeps the game on the phone, so it also opens without internet. build.py fills in the two names and the list.
// A new version is loaded in the background and used at the next start; a game that is open keeps running as it is.
const CORE='chess-core-68edda874f',SOUND='chess-sound-6fa6b8628e',FILES=["./","app.js","bot.js","bridge.js","config.js","engine/Copying.txt","engine/stockfish-19-lite-single.js","engine/stockfish-19-lite-single.wasm","icon-180.png","icon-192.png","icon-512.png","iphone.css","look.js","manifest.webmanifest","net.js","openings.js","parts.js","qr.svg","review.js","rules.js","shell.js","style.css"];
addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>/^chess-(core|sound)-/.test(n)&&n!==CORE&&n!==SOUND).map(n=>caches.delete(n))))));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url),own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(q.method!=='GET'||!own&&!font)return;
  e.respondWith((async()=>{
    const hit=await caches.match(q,{ignoreSearch:own});if(hit)return hit;
    const r=await fetch(q);
    if(r.ok||font&&r.type==='opaque'){const copy=r.clone();e.waitUntil(caches.open(font?'chess-fonts':u.pathname.includes('/audio/')?SOUND:CORE).then(c=>c.put(q,copy)).catch(()=>{}))}
    return r;
  })());
});
