/* Lern-App: offline verfügbar. Seite zuerst aus dem Netz (damit Updates
   ankommen), sonst aus dem Speicher. Bilder und Schriften aus dem Speicher. */
var CACHE='lernen-v35';
var CORE=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('lernen-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function put(req,res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(CACHE).then(function(ca){ca.put(req,c)})}return res}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  // Profil-Datei nie aus dem Speicher
  if(/\.mobileconfig$/.test(u.pathname))return;
  var page=r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname));
  if(page){
    e.respondWith(fetch(r).then(function(res){
      if(res.ok){var c=res.clone();caches.open(CACHE).then(function(ca){ca.put('./',c)})}
      return res;
    }).catch(function(){return caches.match('./').then(function(h){return h||caches.match('index.html')})}));
    return;
  }
  var font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  e.respondWith(caches.match(r).then(function(hit){
    var net=fetch(r).then(function(res){return put(r,res)});
    if(hit){net.catch(function(){});return hit}
    return net;
  }));
});
