'use strict';
const CACHE='hubtisch-pwa-offline-v175';
const OFFLINE=new URL('offline.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.add(new Request(OFFLINE,{cache:'reload'}));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('hubtisch-pwa-offline-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;event.respondWith((async()=>{try{return await fetch(r,{cache:'no-store'})}catch{const cache=await caches.open(CACHE);return await cache.match(OFFLINE)||new Response('Keine Internetverbindung. Bitte erneut versuchen.',{headers:{'Content-Type':'text/plain; charset=utf-8'}})}})())});
