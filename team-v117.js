(() => {
'use strict';
const cfg=window.TEAM_CONFIG||{};
const localSave=save, localUpdate=updateStorage;
let client=null,user=null,active=false,busy=false,conflict=false,rev=null,baseline='',localState=null,timer=null,notice='',connected=false;
const copy=o=>JSON.parse(JSON.stringify(o));
const payload=()=>({version:1,scheduleRevision:state.scheduleRevision===2?2:1,tasks:copy(state.tasks),materials:copy(state.materials),...(state.projectDefaults?{projectDefaults:copy(state.projectDefaults)}:{})});
const fingerprint=p=>JSON.stringify([p.scheduleRevision===2?2:1,p.tasks,p.materials,p.projectDefaults||null]);
const migrate=plan=>typeof migrateProjectDefaults==='function'?migrateProjectDefaults(plan):(migrateSchedule(plan)|migrateActuator(plan));
const dirty=()=>active&&fingerprint(payload())!==baseline;
const draftKey=()=>KEY+'-team-draft-'+user.id;
function getDraft(){try{return JSON.parse(localStorage.getItem(draftKey())||'null')}catch{return null}}
function storeDraft(){try{if(dirty())localStorage.setItem(draftKey(),JSON.stringify({revision:rev,conflict,plan:payload()}));else localStorage.removeItem(draftKey())}catch{notice='Lokaler Entwurf konnte nicht gespeichert werden. Bitte JSON exportieren.'}}
function show(msg){if(msg!==undefined)notice=msg; $('team-message').textContent=notice;
$('team-form').classList.toggle('hidden',!connected||!!user);
$('team-account').classList.toggle('hidden',!user);
$('team-setup').classList.toggle('hidden',connected);
$('team-login').disabled=busy;
$('team-logout').disabled=busy;
$('team-refresh').disabled=busy||!active;
$('team-save-now').disabled=busy||!active||conflict;
$('team-identity').textContent=user?user.email||'Teammitglied':'';
$('team-state').textContent=active?(conflict?'Versionskonflikt':dirty()?'Änderungen ausstehend':'Teamstand synchronisiert'):(user?'Nicht verbunden':'Lokaler Modus');
localUpdate();if(active)$('save-status').textContent=conflict?'Team: Konflikt':dirty()?'Team: ausstehend':'Team: synchronisiert';
}
updateStorage=()=>show();
save=()=>{if(!active){localSave();return}storeDraft();show();clearTimeout(timer);if(!conflict&&dirty())timer=setTimeout(push,650)};
function setRemote(row){const sel=state.selected;closeBom();state=validate({...row.payload,selected:sel});rev=Number(row.revision);baseline=fingerprint(payload());conflict=false;const migrated=migrate(state);storeDraft();render();if(migrated)save()}
async function readRow(){const {data,error}=await client.from('team_plan').select('id,payload,revision,updated_at').eq('id',1).maybeSingle();if(error)throw error;if(!data)throw Error('Kein Teamzugriff. Bitte Benutzer in team_members freischalten.');return data}
async function push(){
 if(!active||busy||conflict||!dirty())return;
 if(typeof PROJECT_DATA_REVISION!=='undefined'&&state.projectDefaults?.revision>PROJECT_DATA_REVISION){show('Neuere Projektversion verfügbar. Bitte Seite neu laden, bevor du Änderungen synchronisierst.');return}
 busy=true;show('Teamstand wird gespeichert …');
 try{
  const snapshot=payload(), expected=rev;
  const {data,error}=await client.from('team_plan').update({payload:snapshot}).eq('id',1).eq('revision',expected).select('id,payload,revision,updated_at').maybeSingle();
  if(error)throw error;
  if(!data){conflict=true;storeDraft();show('Eine andere Person hat den Plan geändert. Dein Entwurf bleibt erhalten. Exportiere ihn und lade den Serverstand.');return}
  rev=Number(data.revision);baseline=fingerprint(snapshot);storeDraft();show('Teamstand gespeichert.');
 }catch(e){storeDraft();show('Speichern fehlgeschlagen: '+e.message+' — Entwurf bleibt lokal, erneuter Versuch folgt.')}
 finally{busy=false;show()}
}
async function pull(force=false){
 if(!active||busy)return;
 if(!force&&(dirty()||conflict||(['name','owner'].includes(document.activeElement?.id)||!$('bom-editor').classList.contains('hidden'))))return;
 if(force&&dirty()){
  if(!confirm('Lokale Team-Änderungen als JSON sichern und den Serverstand übernehmen?'))return;
  download('Team-Entwurf.json',JSON.stringify(state,null,2),'application/json');
 }
 const before=fingerprint(payload());busy=true;show('Teamstand wird geladen …');
 try{const row=await readRow();if(fingerprint(payload())!==before){show('Während des Abrufs wurde der Plan bearbeitet. Bitte erneut laden.');return}if(force||Number(row.revision)!==rev)setRemote(row);show('Teamstand aktuell.')}
 catch(e){show('Abruf fehlgeschlagen: '+e.message)}
 finally{busy=false;show()}
}
async function join(session){
 if(!session?.user)return;
 user=session.user;busy=true;show('Teamzugriff wird geprüft …');
 try{
  const row=await readRow();localState=copy(state);
  const draft=getDraft();
  if(!Array.isArray(row.payload?.tasks)){
   const useLocal=confirm('Der Teamplan ist noch leer. Soll der aktuelle lokale Zeitplan übernommen werden? Abbrechen verwendet die Standardvorlage.');
   const start=useLocal?localState:initial();
   const plan={version:1,scheduleRevision:start.scheduleRevision===2?2:1,tasks:start.tasks,materials:start.materials,...(start.projectDefaults?{projectDefaults:start.projectDefaults}:{})};
   const {data,error}=await client.from('team_plan').update({payload:plan}).eq('id',1).eq('revision',row.revision).select('id,payload,revision').maybeSingle();
   if(error)throw error;
   if(!data)throw Error('Ein anderes Mitglied hat den Teamplan bereits angelegt. Bitte erneut anmelden.');
   active=true;setRemote(data);
  }else{
   const remote=validate(row.payload);
   active=true;rev=Number(row.revision);baseline=fingerprint(remote);
   if(draft?.plan){
    const recovered=validate(draft.plan);
    if(fingerprint(recovered)!==baseline){state=recovered;conflict=!!draft.conflict||Number(draft.revision)!==rev;if(!conflict){migrate(state)}storeDraft();render();if(!conflict)save();show(conflict?'Wiederhergestellter Entwurf steht im Konflikt mit dem Serverstand.':'Lokaler Entwurf wiederhergestellt.');return}
   }
   setRemote(row);
  }
  show('Angemeldet. Änderungen werden automatisch mit dem Team synchronisiert.');
 }catch(e){active=false;show('Teamzugriff fehlgeschlagen: '+e.message)}
 finally{busy=false;show()}
}
$('team-form').addEventListener('submit',async e=>{
 e.preventDefault();if(!client||busy)return;
 busy=true;show('Anmeldung läuft …');
 try{const {data,error}=await client.auth.signInWithPassword({email:$('team-email').value.trim(),password:$('team-password').value});$('team-password').value='';if(error)throw error;await join(data.session)}
 catch(e){show('Anmeldung fehlgeschlagen: '+e.message)}
 finally{busy=false;show()}
});
$('team-logout').onclick=async()=>{
 if(!client||busy)return;
 if(dirty()&&!confirm('Nicht synchronisierte Änderungen bleiben als lokaler Entwurf erhalten. Trotzdem abmelden?'))return;
 busy=true;show();
 try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;clearTimeout(timer);active=false;user=null;conflict=false;rev=null;baseline='';if(localState){closeBom();state=localState;localState=null;localSave();render()}show('Abgemeldet. Lokaler Zeitplan aktiv.')}
 catch(e){show('Abmeldung fehlgeschlagen: '+e.message)}
 finally{busy=false;show()}
};
$('team-refresh').onclick=()=>pull(true);$('team-save-now').onclick=()=>push();
setInterval(()=>{if(active){if(dirty()&&!conflict)push();else pull()}},10000);
window.addEventListener('online',()=>{if(active){if(dirty())push();else pull()}});
async function boot(){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.url||'')||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg.publishableKey||'')){show('Team-Datenbank noch nicht verbunden. Lokaler Zeitplan bleibt verfügbar.');return}
 try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 client=createClient(cfg.url,cfg.publishableKey,{auth:{storageKey:'scherenhubtisch-team-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 connected=true;show('Bitte mit einem freigeschalteten Teamkonto anmelden.');
 const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)await join(data.session);
 }catch(e){show('Team-Verbindung fehlgeschlagen: '+e.message)}
}
boot();
})();
