(()=>{
'use strict';
const nav=document.getElementById('pwa-nav'),banner=document.getElementById('pwa-update'),message=document.getElementById('pwa-update-text');
let available=false,checking=false,lastCheck=0,registration=null;
window.updatePwaNav=(p)=>{
const key=p==='public-overview'||p==='overview'?'overview':p==='worktime'?'worktime':p==='backup'?'backup':p==='team'?'team':'tools';
for(const b of nav.querySelectorAll('button[data-page]')){const active=b.dataset.page===key;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
nav.querySelector('[data-page="team"] span').textContent=document.body.dataset.access==='team'?'Konto':'Anmelden';
};
window.updatePwaNav(document.body.dataset.page||'public-overview');
const account=document.getElementById('team'),settings=document.createElement('div');settings.className='panel pwa-app-settings no-print';settings.innerHTML='<h3>App &amp; Aktualisierung</h3><p class="muted small">Hubtisch PWA · Version <span class="pwa-version"></span>. Die App nutzt denselben Projektstand wie die Website. Für Anmeldung und Synchronisation ist Internet erforderlich.</p><div class="actions"><button type="button" id="pwa-check">Nach Updates suchen</button><button type="button" id="pwa-manual-reload">App neu laden</button></div><p class="small muted" id="pwa-check-status" role="status"></p>';account.append(settings);settings.querySelector('.pwa-version').textContent=PORTAL_VERSION;
const status=document.getElementById('pwa-check-status');
function connection(){if(!navigator.onLine){banner.classList.remove('hidden');message.textContent='Offline – Teamsynchronisation nicht verfügbar.';document.getElementById('pwa-reload').hidden=true}else{document.getElementById('pwa-reload').hidden=false;banner.classList.toggle('hidden',!available);message.textContent='Eine neue App-Version ist verfügbar.'}}
async function check(force=false){if(checking||(!force&&Date.now()-lastCheck<30000))return;checking=true;lastCheck=Date.now();try{const r=await fetch('./index.html',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const version=(await r.text()).match(/const PORTAL_VERSION='([0-9.]+)'/ )?.[1];if(!version)throw Error('Versionsangabe fehlt');available=version!==PORTAL_VERSION;connection();if(force)status.textContent=available?'Version '+version+' verfügbar.':'Die App ist aktuell.';registration?.update().catch(()=>{})}catch{if(force)status.textContent='Aktualisierung konnte nicht geprüft werden.'}finally{checking=false}}
function reload(){if(!navigator.onLine){status.textContent='Keine Internetverbindung.';return}if(!confirm('App neu laden? Noch nicht gespeicherte Formulareingaben können verloren gehen. Gespeicherte Einträge und lokale Entwürfe bleiben erhalten.'))return;window.flushProjectTeamSave?.();location.reload()}
document.getElementById('pwa-reload').onclick=reload;document.getElementById('pwa-manual-reload').onclick=reload;document.getElementById('pwa-check').onclick=()=>check(true);
window.addEventListener('online',()=>{connection();check(true)});window.addEventListener('offline',connection);window.addEventListener('pageshow',()=>check());document.addEventListener('visibilitychange',()=>{if(!document.hidden){connection();check()}});
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>registration=r).catch(()=>{status.textContent='Offline-Start nicht verfügbar. Online-Betrieb bleibt möglich.'});
connection();check();setInterval(()=>{if(!document.hidden)check()},300000);
})();