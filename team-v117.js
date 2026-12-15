(() => {
'use strict';
const cfg=window.TEAM_CONFIG||{};
const localSave=save, localUpdate=updateStorage;
let client=null,user=null,active=false,role=null,busy=false,conflict=false,rev=null,baseline='',basePlan=null,localState=null,timer=null,notice='',connected=false,joining=false,booting=true,workBackupError='';
const copy=o=>JSON.parse(JSON.stringify(o));
const payload=()=>({version:1,scheduleRevision:state.scheduleRevision===2?2:1,tasks:copy(state.tasks),materials:copy(state.materials),workEntries:copy(state.workEntries||[]),workLessons:copy(state.workLessons||workDefaultLessons()),...(state.projectDefaults?{projectDefaults:copy(state.projectDefaults)}:{})});
// Compare values rather than JSON object property order (Postgres JSONB reorders keys).
function stable(v){if(Array.isArray(v))return v.map(stable);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));return v}
const fingerprint=p=>JSON.stringify(stable([p.scheduleRevision===2?2:1,p.tasks,p.materials,p.workEntries||[],p.workLessons||workDefaultLessons(),p.projectDefaults||null]));
const equal=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
function rememberBase(p){basePlan=copy(p);baseline=fingerprint(p)}
const startupPlan=payload();
// Three-way merge: keep remote fields that weren't edited locally, including unrelated changes.
// If both sides changed the same field differently, preserve the local draft and flag a conflict.
function mergeRows(base,local,remote,isTask){
 const old=new Map(base.map(x=>[x.id,x])),mine=new Map(local.map(x=>[x.id,x])),theirs=new Map(remote.map(x=>[x.id,x]));
 const out=remote.map(copy);let clash=false;let next=Math.max(0,...base.map(x=>x.id),...local.map(x=>x.id),...remote.map(x=>x.id))+1;
 const remove=id=>{const i=out.findIndex(x=>x.id===id);if(i>=0)out.splice(i,1)};
 for(const [id,b] of old){
  const l=mine.get(id),r=theirs.get(id);
  if(!l){if(r&&!equal(r,b))clash=true;else remove(id);continue}
  if(!r){if(!equal(l,b))clash=true;continue}
  const dest=out.find(x=>x.id===id);
  const fields=new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)]);fields.delete('id');
  // A date range is a single logical field; never combine two incompatible ranges.
  if(isTask){fields.delete('s');fields.delete('e');const B=[b.s,b.e],L=[l.s,l.e],R=[r.s,r.e];if(!equal(L,B)){if(!equal(R,B)&&!equal(L,R))clash=true;else [dest.s,dest.e]=L}}
  for(const k of fields){if(equal(l[k],b[k]))continue;if(!equal(r[k],b[k])&&!equal(l[k],r[k])){clash=true;continue}if(l[k]===undefined)delete dest[k];else dest[k]=l[k]}
 }
 for(const l of local){if(old.has(l.id))continue;const r=theirs.get(l.id);if(!r)out.push(copy(l));else if(!equal(l,r)){const added=copy(l);added.id=next++;out.push(added)}}
 // Retain a locally changed order if no other user reordered the same existing rows.
 const ids=rows=>rows.filter(x=>old.has(x.id)&&mine.has(x.id)&&theirs.has(x.id)).map(x=>x.id);
 const B=ids(base),L=ids(local),R=ids(remote);
 if(!equal(B,L)){if(!equal(B,R)&&!equal(L,R))clash=true;else{const order=new Map(L.map((id,i)=>[id,i]));const slots=out.map((x,i)=>order.has(x.id)?i:-1).filter(i=>i>=0);const ordered=slots.map(i=>out[i]).sort((a,b)=>order.get(a.id)-order.get(b.id));slots.forEach((i,j)=>out[i]=ordered[j])}}
 return {rows:out,clash}
}
function mergePlans(base,local,remote){
 const tasks=mergeRows(base.tasks,local.tasks,remote.tasks,true),materials=mergeRows(base.materials,local.materials,remote.materials,false);
 const afterReset=x=>(x.projectDefaults?.revision||0)>=WORK_RESET_REVISION;
 const L=afterReset(local),R=afterReset(remote),B=afterReset(base);
 const workEntries=L&&!R?{rows:copy(local.workEntries||[]),clash:false}:R&&!L?{rows:copy(remote.workEntries||[]),clash:false}:L&&R?mergeRows(B?base.workEntries||[]:[],local.workEntries||[],remote.workEntries||[],false):{rows:[],clash:false};
 const workLessons=mergeRows(base.workLessons||workDefaultLessons(),local.workLessons||workDefaultLessons(),remote.workLessons||workDefaultLessons(),false);
 if(tasks.clash||materials.clash||workEntries.clash||workLessons.clash)return null;
 const defaults=(local.projectDefaults?.revision||0)>(remote.projectDefaults?.revision||0)?local.projectDefaults:remote.projectDefaults;
 try{return validate({...remote,tasks:tasks.rows,materials:materials.rows,workEntries:workEntries.rows,workLessons:workLessons.rows,projectDefaults:defaults,scheduleRevision:2,selected:state.selected})}catch{return null}
}
const migrate=plan=>typeof migrateProjectDefaults==='function'?migrateProjectDefaults(plan):(migrateSchedule(plan)|migrateActuator(plan));
const dirty=()=>active&&role==='editor'&&fingerprint(payload())!==baseline;
const draftKey=()=>KEY+'-team-draft-'+user.id;
const workScope=()=>active&&user?'team-'+user.id:'local';
window.projectWorkScope=workScope;
window.projectWorkReady=()=>active&&role==='editor'&&!booting&&!joining;
window.projectWorkStatus=()=>active&&role==='viewer'?'Gastzugang · Nur Ansicht':workBackupError?'Lokale Sicherung fehlgeschlagen: '+workBackupError:booting||joining?'Teamstand wird geladen …':active?(conflict?'Versionskonflikt · lokale Sicherung vorhanden':dirty()?'Lokal gesichert · Teamsynchronisation ausstehend':'Mit Team synchronisiert'):'Anmeldung erforderlich';
function getDraft(){try{return JSON.parse(localStorage.getItem(draftKey())||'null')}catch{return null}}
function storeDraft(){if(role!=='editor'||!user)return;try{if(dirty())localStorage.setItem(draftKey(),JSON.stringify({revision:rev,conflict,base:basePlan,plan:payload()}));else localStorage.removeItem(draftKey())}catch{notice='Lokaler Entwurf konnte nicht gespeichert werden. Bitte JSON exportieren.'}}
function show(msg){if(msg!==undefined)notice=msg;window.setProjectAccess?.(active&&!joining,role); $('team-message').textContent=notice;
$('team-form').classList.toggle('hidden',!connected||!!user);
$('team-account').classList.toggle('hidden',!user);
$('team-setup').classList.toggle('hidden',connected);
$('team-login').disabled=busy;
$('team-logout').disabled=busy;
$('team-refresh').disabled=busy||!active;
$('team-save-now').disabled=busy||!active||role!=='editor'||conflict;
$('team-identity').textContent=user?user.email||'Teammitglied':'';
$('team-state').textContent=active?(role==='viewer'?'Gast · Lesezugriff':conflict?'Versionskonflikt':dirty()?'Änderungen ausstehend':'Teamstand synchronisiert'):(user?'Kein Teamzugriff':'Nicht angemeldet');
localUpdate();if(active)$('save-status').textContent=role==='viewer'?'Gast · Nur Ansicht':conflict?'Team: Konflikt':dirty()?'Team: ausstehend':'Team: synchronisiert';if(window.refreshWorkStorageStatus)window.refreshWorkStorageStatus();
}
updateStorage=()=>show();
save=()=>{if(!active||role!=='editor'){return false}storeDraft();show();clearTimeout(timer);if(!conflict&&dirty())timer=setTimeout(push,150);return true};
window.persistWorkEntries=(entries,previous)=>{if(!window.projectWorkReady())throw Error('Teamstand wird geladen. Bitte erst nach dem Laden speichern.');const scope=workScope();try{writeWorkBackup(scope,entries,true,active?(readWorkBackup(scope)?.pending?null:basePlan?.workEntries||[]):previous);workBackupError=''}catch(e){workBackupError=e.message;show();throw Error('Arbeitszeit konnte nicht lokal gesichert werden. Eintrag bleibt im Formular.')}state.workEntries=entries;const ok=save();if(!active&&ok)try{writeWorkBackup(scope,entries,false,entries)}catch(e){workBackupError=e.message}if(window.flushProjectTeamSave)window.flushProjectTeamSave();show();return ok!==false};
window.flushProjectTeamSave=()=>{if(active&&dirty()){storeDraft();if(!busy&&!conflict){clearTimeout(timer);void push()}}};
window.addEventListener('pagehide',()=>{if(active&&dirty())storeDraft()});
function queuePending(){if(active&&!conflict&&dirty()){clearTimeout(timer);timer=setTimeout(push,500)}}
function setRemote(row){const sel=state.selected;closeBom();state=validate({...row.payload,selected:sel});rev=Number(row.revision);rememberBase(payload());conflict=false;if(role==='viewer'){render();return}const migrated=migrate(state);const recovery=readWorkBackup(workScope());if(recovery?.pending){try{state.workEntries=mergeWorkBackup(state.workEntries,recovery)}catch(e){workBackupError=e.message;conflict=true}}storeDraft();render();if(migrated||dirty())save()}
async function readRole(){const m=await client.from('team_members').select('user_id').eq('user_id',user.id).maybeSingle();if(m.error)throw m.error;const g=await client.from('team_guests').select('user_id').eq('user_id',user.id).maybeSingle();if(g.error){if(m.data&&['42P01','PGRST205'].includes(g.error.code))return 'editor';throw g.error}if(g.data)return 'viewer';if(m.data)return 'editor';const err=Error('Dieses Konto ist nicht für das Projekt freigeschaltet.');err.code='TEAM_ACCESS_DENIED';throw err}
async function readRow(){const {data,error}=await client.from('team_plan').select('id,payload,revision,updated_at').eq('id',1).maybeSingle();if(error)throw error;if(!data){const err=Error('Kein Teamzugriff. Bitte Benutzer in team_members freischalten.');err.code='TEAM_ACCESS_DENIED';throw err}return data}
function accessDenied(e){return ['TEAM_ACCESS_DENIED','PGRST301','PGRST303','42501'].includes(e?.code)||[401,403].includes(Number(e?.status))}
function lockTeam(msg){if(active&&user&&dirty())storeDraft();clearTimeout(timer);active=false;role=null;conflict=false;rev=null;baseline='';basePlan=null;window.setProjectAccess?.(false);if(localState){closeBom();state=localState;localState=null;render()}show(msg)}
async function push(){
 if(!active||role!=='editor'||busy||conflict||!dirty())return;
 if(typeof PROJECT_DATA_REVISION!=='undefined'&&state.projectDefaults?.revision>PROJECT_DATA_REVISION){show('Neuere Projektversion verfügbar. Bitte Seite neu laden, bevor du Änderungen synchronisierst.');return}
 busy=true;show('Teamstand wird gespeichert …');
 try{
  const snapshot=payload(), expected=rev;
  const {data,error}=await client.from('team_plan').update({payload:snapshot}).eq('id',1).eq('revision',expected).select('id,payload,revision,updated_at').maybeSingle();
  if(error)throw error;
  if(!data){
   const row=await readRow();const remote=validate(row.payload);const merged=basePlan&&mergePlans(basePlan,payload(),remote);
   if(!merged){conflict=true;storeDraft();show('Gleichzeitige Änderungen an denselben Daten. Dein Entwurf bleibt erhalten. Bitte JSON sichern, bevor du den Serverstand lädst.');return}
   state=merged;rev=Number(row.revision);rememberBase(remote);migrate(state);storeDraft();render();show('Teamänderungen zusammengeführt. Lokale Änderungen werden gespeichert.');return
  }
  rev=Number(data.revision);rememberBase(snapshot);try{const server=validate(data.payload);const pending=readWorkBackup(workScope());if(pending&&equal(server.workEntries,snapshot.workEntries)){const sameNow=equal(state.workEntries,snapshot.workEntries);writeWorkBackup(workScope(),state.workEntries,!sameNow,server.workEntries)}}catch(e){workBackupError=e.message}storeDraft();show('Teamstand gespeichert.');
 }catch(e){if(accessDenied(e)){lockTeam('Teamzugriff nicht mehr verfügbar. Lokale Entwürfe bleiben erhalten.');return}storeDraft();show('Speichern fehlgeschlagen: '+e.message+' — Entwurf bleibt lokal, erneuter Versuch folgt.')}
 finally{busy=false;show();queuePending()}
}
async function pull(force=false){
 if(!active||busy)return;
 if(!force&&(dirty()||conflict||(document.activeElement?.closest?.('#work-live form')||['name','owner'].includes(document.activeElement?.id)||!$('bom-editor').classList.contains('hidden'))))return;
 if(force&&dirty()){
  if(!confirm('Lokale Team-Änderungen als JSON sichern und den Serverstand übernehmen?'))return;
  download('Team-Entwurf.json',JSON.stringify(state,null,2),'application/json');
 }
 const before=fingerprint(payload());busy=true;show('Teamstand wird geladen …');
 try{const checkedRole=await readRole();if(checkedRole!==role){lockTeam('Berechtigung geändert. Bitte erneut anmelden.');return}const row=await readRow();if(fingerprint(payload())!==before){show('Während des Abrufs wurde der Plan bearbeitet. Bitte erneut laden.');return}if(force||Number(row.revision)!==rev||fingerprint(validate(row.payload))!==baseline)setRemote(row);show('Teamstand aktuell.')}
 catch(e){if(accessDenied(e))lockTeam('Teamzugriff nicht mehr verfügbar. Bitte erneut anmelden.');else show('Abruf fehlgeschlagen: '+e.message)}
 finally{busy=false;show();queuePending()}
}
async function join(session){
 if(!session?.user||joining)return;
 joining=true;user=session.user;busy=true;show('Teamzugriff wird geprüft …');
 try{
  role=await readRole();const row=await readRow();localState=copy(state);
  if(role==='viewer'){if(!Array.isArray(row.payload?.tasks))throw Error('Der Teamplan wurde noch nicht eingerichtet.');active=true;setRemote(row);show('Als Gast angemeldet. Du kannst alle gemeinsamen Projektdaten lesen.');return}
  const draft=getDraft();
  if(!Array.isArray(row.payload?.tasks)){
   const useLocal=confirm('Der Teamplan ist noch leer. Soll der aktuelle lokale Zeitplan übernommen werden? Abbrechen verwendet die Standardvorlage.');
   const start=useLocal?localState:initial();
   const plan={version:1,scheduleRevision:start.scheduleRevision===2?2:1,tasks:start.tasks,materials:start.materials,workEntries:start.workEntries,workLessons:start.workLessons,...(start.projectDefaults?{projectDefaults:start.projectDefaults}:{})};
   const {data,error}=await client.from('team_plan').update({payload:plan}).eq('id',1).eq('revision',row.revision).select('id,payload,revision').maybeSingle();
   if(error)throw error;
   if(!data)throw Error('Ein anderes Mitglied hat den Teamplan bereits angelegt. Bitte erneut anmelden.');
   active=true;setRemote(data);
  }else{
   const remote=validate(row.payload);
   active=true;rev=Number(row.revision);rememberBase(remote);
   if(draft?.plan){
    const recovered=validate(draft.plan);
    if(fingerprint(recovered)!==baseline){const changedRemote=Number(draft.revision)!==rev;const merged=changedRemote&&draft.base?mergePlans(draft.base,recovered,remote):null;state=merged||recovered;conflict=(!merged&&!!draft.conflict)||(changedRemote&&!merged);if(!merged&&((remote.projectDefaults?.revision||0)>=WORK_RESET_REVISION)&&((state.projectDefaults?.revision||0)<WORK_RESET_REVISION)){migrate(state);state.workEntries=copy(remote.workEntries||[])}else migrate(state);storeDraft();render();if(!conflict)save();show(conflict?'Wiederhergestellter Entwurf steht im Konflikt mit dem Serverstand.':'Lokaler Entwurf wiederhergestellt.');return}
   }
   const recovery=readWorkBackup(workScope());if(recovery?.pending){setRemote(row);show('Lokal gesicherte Arbeitszeiten wurden geprüft.');return}
   const localNow=payload();const localChanged=fingerprint(localNow)!==fingerprint(startupPlan);
   if(localChanged){const merged=mergePlans(startupPlan,localNow,remote);if(merged){state=merged;conflict=false;migrate(state);storeDraft();render();save();show('Während der Anmeldung erfasste Änderungen übernommen.');return}state=validate(localNow);conflict=true;storeDraft();render();show('Lokale Änderungen während der Anmeldung stehen im Konflikt. Entwurf erhalten; bitte JSON sichern.');return}
   setRemote(row);
  }
  show('Angemeldet. Änderungen werden automatisch mit dem Team synchronisiert.');
 }catch(e){active=false;role=null;show('Teamzugriff fehlgeschlagen: '+e.message)}
 finally{joining=false;busy=false;show();queuePending()}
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
 try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;clearTimeout(timer);active=false;role=null;user=null;conflict=false;rev=null;baseline='';basePlan=null;if(localState){closeBom();state=localState;localState=null;localSave();render()}show('Abgemeldet. Du siehst jetzt nur die öffentliche Übersicht.')}
 catch(e){show('Abmeldung fehlgeschlagen: '+e.message)}
 finally{busy=false;show()}
};
$('team-refresh').onclick=()=>pull(true);$('team-save-now').onclick=()=>push();
setInterval(()=>{if(active){if(dirty()&&!conflict)push();else pull()}},10000);
window.addEventListener('online',()=>{if(active){if(dirty())push();else pull()}});
async function boot(){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.url||'')||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg.publishableKey||'')){booting=false;show('Team-Datenbank noch nicht verbunden. Nur die öffentliche Übersicht ist verfügbar.');return}
 try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 client=createClient(cfg.url,cfg.publishableKey,{auth:{storageKey:'scherenhubtisch-team-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 connected=true;show('Bitte mit einem freigeschalteten Teamkonto anmelden.');
 client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT')setTimeout(()=>{if(user&&!busy){lockTeam('Sitzung beendet. Bitte erneut anmelden.');user=null;show()}},0)});
 const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)await join(data.session);
 }catch(e){show('Team-Verbindung fehlgeschlagen: '+e.message)}finally{booting=false;show()}
}
boot();
})();
