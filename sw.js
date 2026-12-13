const CACHE='brushing-timer-v9';
const FILES=['./','./index.html','./song2.mp3','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./nunito.woff2','./chime.wav','./keepawake.mp4'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put('./',copy))}
      return res;
    }).catch(()=>caches.match('./').then(r=>r||caches.match('./index.html'))));
    return;
  }
  const range=req.headers.get('range');
  if(range){
    e.respondWith(caches.match(req.url,{ignoreSearch:true}).then(async res=>{
      if(!res)return fetch(req);
      const buf=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range);
      const start=m&&m[1]?+m[1]:0,end=m&&m[2]?+m[2]:buf.byteLength-1;
      return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${buf.byteLength}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
    }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{
    if(res.ok&&new URL(req.url).origin===location.origin){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}
    return res;
  })));
});
