(() => {
'use strict';
let fileName=""; 
function node(tag,cls,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e}
function saveFile(bytes,mime,ext){const url=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=node('a');a.href=url;a.download=fileName+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function costRows(){
 const list=state.materials.map(x=>({name:x.n,cat:/filament|druckmaterial/i.test(x.n)?'Rohmaterial':x.category==='Werkzeug'?'Werkzeug':/versand/i.test(x.n)?'Lieferkosten':/schrauben|bolzen|muttern|rollen|kleinteile/i.test(x.n)?'Montagematerial':'Sonstiges Material',qty:x.qty,price:(x.cents??0)/100,note:BOM_STATUSES[x.status]+(x.cents===null?' · Preis offen (0 als Rechenplatzhalter)':'')+(x.note?' · '+x.note:''),url:x.url,open:x.cents===null}));
 return list;
}
function summary(list){let totals={};for(const x of list)totals[x.cat]=(totals[x.cat]||0)+x.qty*x.price;const material=Object.values(totals).reduce((a,b)=>a+b,0),mg=material*.1,ms=material+mg,lohn=workActualMinutes()/60*14.72,maschine=0,fert=ms+lohn+maschine,fg=fert*.05,hk=fert+fg,vg=hk*.08,sk=hk+vg,gew=sk*.2,net=sk+gew,skonto=net/(1-.025)*.025,ziel=net+skonto,ust=ziel*.2,brutto=ziel+ust;
 return {totals,material,mg,ms,lohn,maschine,fert,fg,hk,vg,sk,gew,net,skonto,ziel,ust,brutto}}
let tab='project',circuitReady=false,circuitLoading=null;
const CIRCUIT_PDF='assets/Schaltplan_14-12-2026.pdf';
const circuitNames=['Steuerstromkreis','Hauptstromkreis','Klemmenplan'];
function openCircuit(){window.open(CIRCUIT_PDF,'_blank','noopener')}
function downloadCircuit(){const a=document.createElement('a');a.href=CIRCUIT_PDF;a.download='Schaltplan_Scherenhubtisch_14-12-2026.pdf';document.body.append(a);a.click();a.remove()}
function zoomable(img){
 img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',img.alt+' vergrößern');img.title='Zum Vergrößern auswählen';
 img.onclick=()=>{
  const dialog=node('dialog','doc-zoom'),bar=node('div','zoom-bar'),close=node('button','', 'Schließen'),body=node('div','zoom-body'),copy=node('img');
  dialog.setAttribute('aria-label',img.alt);copy.src=img.src;copy.alt=img.alt;
  close.type='button';close.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
  bar.append(node('strong','',img.alt),close);body.append(copy);dialog.append(bar,body);document.body.append(dialog);dialog.showModal()
 };
 img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}};
 return img
}
function loadCircuit(){
 if(circuitReady||circuitLoading)return circuitLoading;
 const status=$('work-circuit-status'),target=$('work-circuit-pages');
 status.classList.remove('hidden');status.textContent='Original-Schaltplan wird für die Vorschau geladen …';
 circuitLoading=(async()=>{
  try{
   const figures=await Promise.all(circuitNames.map(async(name,i)=>{
    const figure=node('figure','circuit-sheet'),img=node('img');
    img.alt='Blatt '+(i+1)+' – '+name;img.src='dokumente/Schaltplan-'+(i+1)+'.png?v=185';
    await img.decode();figure.append(node('figcaption','no-print',img.alt),zoomable(img));return figure
   }));
   target.replaceChildren(...figures);circuitReady=true;status.classList.add('hidden');
  }catch(err){
   target.replaceChildren();status.classList.remove('hidden');status.textContent='Die eingebettete Vorschau ist in diesem Browser nicht verfügbar. Über „Original-PDF öffnen“ lässt sich der vollständige Schaltplan ansehen und drucken; der PDF-Download bleibt verfügbar.';
  }
 })().finally(()=>{circuitLoading=null});return circuitLoading;
}
let schoolResult=null,schoolKey='',schoolPending=null,schoolSeq=0;
function schoolData(){const list=costRows();return {s:summary(list),hours:workActualMinutes()/60,open:list.filter(x=>x.open).length,unpriced:[...new Set(list.filter(x=>x.open).map(x=>x.cat==='Rohmaterial'?'raw':['Montagematerial','Lieferkosten'].includes(x.cat)?'assembly':'other'))]}}
function schoolButtons(ready){for(const id of ['work-project-word','work-calc-xlsx','work-docs-pdf','work-docs-print'])$(id).disabled=!ready}
function requestSchool(){
 const kind=tab,a=schoolData(),key=kind+JSON.stringify(a);
 if(schoolKey===key&&schoolResult){schoolButtons(true);return Promise.resolve(schoolResult)}
 if(schoolKey===key&&schoolPending)return schoolPending;
 schoolKey=key;schoolResult=null;const seq=++schoolSeq;
 const status=$('school-doc-status');status.classList.remove('hidden');status.textContent=kind==='project'?'Projektmappe wird mit Arbeitszeiten und Kosten aktualisiert …':'Kalkulation wird aktualisiert …';schoolButtons(false);$('work-doc-preview').replaceChildren();
 schoolPending=window.schoolTemplateDocs.build(kind,a).then(result=>{
  if(seq!==schoolSeq||tab!==kind)return null;
  schoolResult=result;$('work-doc-preview').replaceChildren(...result.images.map((src,i)=>{const img=node('img','school-page');img.alt=(kind==='project'?'Projektmappe':'Kalkulation')+' – Seite '+(i+1);img.src=src;return zoomable(img)}));status.classList.add('hidden');schoolButtons(true);return result
 }).catch(err=>{if(seq===schoolSeq&&tab===kind){schoolKey='';status.textContent='Originalvorlage konnte nicht ausgefüllt werden: '+err.message+'. Bitte Reiter erneut öffnen.';schoolButtons(false)}return null}).finally(()=>{if(seq===schoolSeq)schoolPending=null});return schoolPending
}
const docs={
 brief:{title:'Projektübersicht',file:'Projektuebersicht',count:1,info:'Eine Seite · 22.12.2026',hint:'CAD abgeschlossen · 3D-Druck und mechanische Teilmontage laufen.'},
 project:{title:'Projektmappe',info:'Arbeitsfassung · 12 Seiten · 22.12.2026',hint:'Arbeitszeit und Preise werden automatisch übernommen. Auf Seite 9 sind für X2D und A1 je eine Zeile für Druckzeit (h) und Filamentverbrauch (g) zum Nachtragen vorgesehen.'},
 spec:{title:'Pflichtenheft',info:'5 Seiten · 22.12.2026',count:5,hint:'Anforderungen, CAD-Maße, Kräfte, Stromversorgung und Zeitplan.'},
 manual:{title:'Bedienungsanleitung',count:8,hint:'Entwurf für den Prototyp mit Sicherheitshinweisen und Prüfprotokoll auf Seite 8.'},
 circuit:{title:'Schaltplan',info:'3 Seiten · 14.12.2026 · Paul Wohlesser',hint:'Steuerstromkreis, Hauptstromkreis und Klemmenplan im Original.'},
 calc:{title:'Kalkulation',info:'Excel-Schulvorlage mit aktuellen Projektdaten',hint:'Preise und Arbeitszeiten stammen aus der Stückliste und dem Arbeitszeitkalender.'}
};
const preview=$('work-doc-preview'),statusLine=$('school-doc-status');
function address(doc,suffix){return 'dokumente/'+(doc.file||doc.title)+'_Scherenhubtisch'+suffix+'?v=185'}
function downloadStatic(doc,ext){
 const a=node('a');a.href=address(doc,'.'+ext);a.download=(doc.file||doc.title)+'_Scherenhubtisch.'+ext;
 document.body.append(a);a.click();a.remove();
}
function showPages(doc){
 const kind=tab;
 preview.replaceChildren(...Array.from({length:doc.count},(_,i)=>{
  const img=node('img','school-page');
  img.alt=doc.title+' · Seite '+(i+1)+' von '+doc.count;
  img.width=1280;img.height=1811;
  img.onerror=()=>{if(tab===kind&&img.isConnected){statusLine.textContent='Vorschau unvollständig. Bitte das PDF öffnen.';statusLine.classList.remove('hidden')}};
  img.src=address(doc,'-'+(i+1)+'.jpg');return zoomable(img)
 }));
}
let shown='';
function refresh(){
 const doc=docs[tab],circuit=tab==='circuit',school=!doc.count&&!circuit;
 const active=document.body.dataset.page==='documentation'&&document.body.dataset.access==='team';
 for(const key of Object.keys(docs)){
  const b=$('work-'+key+'-tab');b.classList.toggle('primary',tab===key);b.setAttribute('aria-pressed',String(tab===key))
 }
 $('work-project-word').classList.toggle('hidden',circuit||tab==='calc');
 $('work-calc-xlsx').classList.toggle('hidden',tab!=='calc');
 $('work-circuit-open').classList.toggle('hidden',!circuit);
 preview.classList.toggle('hidden',circuit);
 $('work-circuit-preview').classList.toggle('hidden',!circuit);
 $('work-original-templates').classList.toggle('hidden',!school);
 $('work-docs-subtitle').textContent=doc.title+' · '+(doc.info||doc.count+' Seiten · 21.12.2026');
 $('work-docs-hint').textContent=doc.hint;
 if(!active)return;
 if(shown!==tab){
  shown=tab;schoolSeq++;schoolKey='';schoolResult=null;schoolPending=null;
  statusLine.classList.add('hidden');preview.replaceChildren();
  if(doc.count)showPages(doc);
 }
 if(school)requestSchool();
 else{schoolButtons(true);if(circuit)loadCircuit()}
}
for(const key of Object.keys(docs))$('work-'+key+'-tab').onclick=()=>{tab=key;refresh()};
function saveSchool(result,office){if(!result)return;fileName=result.name;saveFile(office?result.office:result.pdf,office?result.mime:'application/pdf',office?result.ext:'pdf')}
$('work-project-word').onclick=async()=>{if(docs[tab].count)downloadStatic(docs[tab],'docx');else if(tab==='project')saveSchool(await requestSchool(),true)};
$('work-calc-xlsx').onclick=async()=>{if(tab==='calc')saveSchool(await requestSchool(),true)};
$('work-circuit-open').onclick=openCircuit;
$('work-docs-pdf').onclick=async()=>{if(tab==='circuit')downloadCircuit();else if(docs[tab].count)downloadStatic(docs[tab],'pdf');else saveSchool(await requestSchool(),false)};
$('work-docs-print').onclick=async()=>{
 if(tab==='circuit'){if(circuitReady)window.print();else openCircuit();return}
 const kind=tab,doc=docs[kind];
 if(!doc.count&&!(await requestSchool()))return;
 try{
  await Promise.all([...preview.querySelectorAll('img')].map(img=>img.decode()));
  if(tab===kind&&document.body.dataset.page==='documentation')window.print()
 }catch{
  if(kind!==tab)return;
  statusLine.textContent='Eine Seite konnte nicht geladen werden. Bitte das PDF zum Drucken verwenden.';
  statusLine.classList.remove('hidden');
  if(doc.count)downloadStatic(doc,'pdf')
 }
};
const originalRefresh=window.refreshProjectDocuments;
window.refreshProjectDocuments=(key)=>{if(Object.hasOwn(docs,key))tab=key;originalRefresh?.();refresh()};
refresh();
})();
