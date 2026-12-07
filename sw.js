/* Lern-App: offline verfügbar. Start sofort aus dem Speicher, die Seite wird im
   Hintergrund aktualisiert; der Update-Check in der App lädt neue Versionen nach. */
var CACHE='lernen-v43';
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
  if(r.mode==='navigate'){
    // Start sofort aus dem Speicher, im Hintergrund aktualisieren (kein Warten auf schlechtes Netz)
    e.respondWith(caches.match('./').then(function(hit){
      var net=fetch(r).then(function(res){
        if(res.ok){var c=res.clone();return caches.open(CACHE).then(function(ca){return ca.put('./',c)}).then(function(){return res})}
        return res;
      });
      if(hit){e.waitUntil(net.catch(function(){}));return hit}
      return net.catch(function(){return caches.match('index.html')});
    }));
    return;
  }
  if(page){
    // Update-Check der Seite: immer aus dem Netz, neue Version sofort speichern
    e.respondWith(fetch(r).then(function(res){
      if(!res.ok)return res;var c=res.clone();
      return caches.open(CACHE).then(function(ca){return ca.put('./',c)}).then(function(){return res});
    }).catch(function(){return caches.match('./')}));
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
