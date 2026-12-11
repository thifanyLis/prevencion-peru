import {build} from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
await build();
const assets=(await fs.readdir('dist/assets')).map(f=>'/assets/'+f);
const urls=['/','/prevencion','/index.html','/plano-trujillo-2017.png',...assets];
const version='m2-'+Date.now();
const sw=`const CACHE=${JSON.stringify(version)};
const SHELL=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('m2-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(u.pathname.startsWith('/api/')){e.respondWith(fetch(e.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(e.request,r.clone())}return r}).catch(async()=>{const r=await caches.match(e.request);if(!r)return new Response(JSON.stringify({error:'Sin copia local disponible'}),{status:503,headers:{'Content-Type':'application/json'}});const h=new Headers(r.headers);h.set('X-M2-Cache','offline');return new Response(await r.arrayBuffer(),{status:200,headers:h})}));return;}
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});`;
await fs.writeFile(path.join('dist','sw.js'),sw);
console.log('Service worker generado: interfaz, iconos, estilos, guías y mochila sin CDN.');
