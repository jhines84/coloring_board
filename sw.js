/* Color Board offline support. No version number to change: after you upload a new
   index.html, the app picks it up in the background and shows it the next time it opens. */
var CACHE='color-board-v1';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
function fill(){return caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.match(f).then(function(hit){
  if(!hit)return fetch(f,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(f,r)}).catch(function(){})})}))})}
self.addEventListener('install',function(e){e.waitUntil(fill().then(function(){return self.skipWaiting()}))});
/* only ever removes this app's own old caches, never another app's on the same site */
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(n){
  if(n.indexOf('color-board-')===0&&n!==CACHE)return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('message',function(e){if(e.data==='refill')e.waitUntil(fill())});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  var key=e.request.mode==='navigate'?'./':e.request.url;
  var fresh=fetch(e.request.url,{cache:'no-cache'}).then(function(r){
    if(r.ok&&!r.redirected){var copy=r.clone();return caches.open(CACHE).then(function(c){return c.put(key,copy)}).then(function(){return r})}return r});
  e.waitUntil(fresh.catch(function(){}));
  e.respondWith(caches.open(CACHE).then(function(c){return c.match(key)}).then(function(hit){return hit||fresh}));
});
