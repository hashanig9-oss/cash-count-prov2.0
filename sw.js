const V='shteti-im-v2',F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(e.request.method==='GET'&&r.ok)caches.open(V).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request))));
