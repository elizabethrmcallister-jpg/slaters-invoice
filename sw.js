var CACHE='slaters-invoice-v1';
var FILES=['./','index.html','jspdf.umd.min.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('slaters-invoice')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
/* Newest version first when there is signal; saved copy when there is none or the signal is slow. */
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){
      var net=fetch(e.request.url,{cache:'no-cache'}).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r});
      if(!hit)return net;
      var slow=new Promise(function(res){setTimeout(function(){res(hit)},3000)});
      return Promise.race([net.catch(function(){return hit}),slow])})}))});
