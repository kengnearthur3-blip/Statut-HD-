/* Statut HD v22 */
const C='statut-hd-v22',F=['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','mb.js','confidentialite.html'];
/* chaque fichier est mis en cache séparément : un fichier manquant ne bloque plus le mode hors ligne */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* seuls les fichiers de l'application passent par le cache : les échanges avec le serveur d'envoi
   ne doivent jamais recevoir une ancienne réponse gardée en mémoire */
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==self.location.origin)return;
  const put=r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return r};
  const old=()=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('./').then(x=>x||caches.match('index.html')):undefined)).catch(()=>undefined);
  e.respondWith((async()=>{
    const net=fetch(q).then(put);
    /* ouverture de l'application : si internet est lent ou coupé, on montre aussitôt la dernière version gardée
       au lieu d'un écran blanc ; la version en ligne la remplace au prochain lancement */
    const c=await old();
    if(c)return Promise.race([net.catch(()=>c),new Promise(r=>setTimeout(()=>r(c),q.mode==='navigate'?4000:3000))]);
    if(q.mode==='navigate')return net.catch(()=>new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:17px system-ui;padding:40px 22px;text-align:center"><p>Statut HD a besoin d\'internet pour s\'ouvrir la première fois.</p><p><a href="./">Réessayer</a></p>',{headers:{'content-type':'text/html; charset=utf-8'}}));
    return net
  })())});
