const prefix='luna-'+self.registration.scope+'-',cache=prefix+'2.4.1'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','game.js','style.css','font.css','data.js','voice.js','pony.svg','192.png','512.png','app.webmanifest'].map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))))
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})())
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(cache).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))}
