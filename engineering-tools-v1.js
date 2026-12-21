(() => {
'use strict';
const key='scherenhubtisch-tools-v1';
const checks=[
 ['Planung / Beschaffung',[['p1','CAD-Baugruppe, Einbaumaße und Kollisionsfreiheit kontrolliert'],['p2','Motor-Datenblatt, Hub, Kraft und Einbaulängen bestätigt'],['p3','Hub- und Kraftberechnung anhand realer Anlenkgeometrie überprüft'],['p4','Scherensteher, Bolzen, Gelenke und Materialfestigkeit nachgewiesen'],['p5','Relais, Not-Aus, Taster, Netzteil und Leitungen technisch geeignet'],['p6','Schaltplan, Sicherung und Schutzkonzept durch Lehrkraft geprüft']]],
 ['Mechanische Montage',[['m1','Druckteile ohne Risse, Verzug oder lose Gewindeeinsätze'],['m2','Kräftig mattgelbe Scherenarme und Warnhinweise angebracht'],['m3','Bolzen, Lager, Führungen und Befestigungen gesichert'],['m4','Scherenmechanik kollisionsfrei; mechanische Endlagen überprüft'],['m5','Quetsch- und Scherstellen abgesichert; Absinken verhindert']]],
 ['Elektrik / Schutz',[['e1','Verdrahtung gegen freigegebenen Schaltplan geprüft'],['e2','Zugentlastung, Isolation, Leitungsschutz und Polarität kontrolliert'],['e3','Netzteil-Ausgangsspannung gemessen (V)'],['e4','Motor-Betriebsstrom gemessen (A), Last und Richtung dokumentiert'],['e5','Motor-Anlaufstrom erfasst (A), geeignete Messmethode'],['e6','Not-Aus stoppt gefährliche Bewegung; sichere Lastabschaltung geprüft'],['e7','Kein unerwarteter Wiederanlauf nach Entriegelung oder Spannungsrückkehr'],['e8','Gegenseitige Richtungsverriegelung; gleichzeitige Fahrbefehle geprüft'],['e9','Obere und untere Endlagenabschaltung funktionsfähig']]],
 ['Funktions- und Belastungsprüfung (erst nach Freigabe)',[['f1','Fahrt ohne Last in beiden Richtungen; Stoppen beim Loslassen'],['f2','Minimale und maximale Tischhöhe / vertikaler Hub gemessen (mm)'],['f3','Verfahrzeit auf / ab gemessen (s)'],['f4','Belastungsprüfung mit 1 kg nach Freigabe; Ergebnis dokumentiert'],['f6','Stabilität, Verformung und Halteverhalten beurteilt'],['f7','Wiederholte Funktionsprüfung; Auffälligkeiten dokumentiert']]],
 ['Abschluss',[['a1','Offene Mängel behoben und erneut geprüft'],['a2','Messprotokolle, Fotos und Berechnungen in Projektmappe übernommen'],['a3','Abnahme durch betreuende Lehrkraft dokumentiert']]]];

const chapters=[
 ['1. Vorbereitung und Konstruktion',[
 [['p1'],'CAD-Baugruppe und Einbaumaße kontrolliert'],
 [['p2','p3'],'Motor, Zylinderhub und Antriebskraft überprüft'],
 [['p4'],'Scherenarme, Gelenke und Druckmaterial auf Belastbarkeit geprüft'],
 [['p5','p6'],'Elektrische Bauteile, Schaltplan und Schutzkonzept mit Lehrkraft geprüft']
 ]],
 ['2. Mechanische Montage',[
 [['m1'],'Druckteile und Gewindeeinsätze in Ordnung'],
 [['m3'],'Schrauben, Lager, Führungen und Antrieb sicher befestigt'],
 [['m4'],'Schere bewegt sich frei; keine Kollision in den Endlagen'],
 [['m2','m5'],'Warnhinweise, Quetschstellenschutz und Schutz gegen Absinken vorhanden']
 ]],
 ['3. Elektrik und Sicherheit',[
 [['e1'],'Verdrahtung entspricht dem geprüften Schaltplan'],
 [['e2'],'Polarität, Sicherung, Isolation und Zugentlastung in Ordnung'],
 [['e3'],'Netzteil-Ausgangsspannung geprüft'],
 [['e4','e5'],'Motor-Betriebsstrom und Anlaufstrom gemessen'],
 [['e6'],'Not-Aus stoppt gefährliche Bewegung sicher'],
 [['e7'],'Kein selbstständiger Wiederanlauf nach Not-Aus oder Stromausfall'],
 [['e8'],'AUF und AB sind gegenseitig verriegelt; gleichzeitiges Drücken geprüft'],
 [['e9'],'Obere und untere Endlagenabschaltung funktionieren']
 ]],
 ['4. Funktion und Belastung (nach Freigabe der Lehrkraft)',[
 [['f1'],'AUF und AB funktionieren ohne Last; Bewegung stoppt beim Loslassen'],
 [['f2','f3'],'Tischhöhe, Hubweg und Fahrzeit gemessen'],
 [['f4'],'Hubtisch hebt und hält 1 kg sicher'],
 [['f6','f7'],'Wiederholter Betrieb: stabil, keine unzulässige Verformung oder Auffälligkeit']
 ]],
 ['5. Abschluss',[
 [['a1'],'Mängel behoben und erneut geprüft'],
 [['a2'],'Messwerte, Fotos und Berechnungen in Projektmappe übernommen'],
 [['a3'],'Abnahme durch Lehrkraft dokumentiert']
 ]]
];
const statuses={open:'Offen',ok:'Bestanden',fail:'Mangel',na:'Nicht zutreffend'};
const byId=id=>document.getElementById(id);
const allIds=checks.flatMap(([,items])=>items.map(([id])=>id));
const emptyRec=()=>({status:'open',value:'',note:'',who:'',date:''});
function cleanRecords(raw){const r={};for(const id of allIds){const x=raw?.[id];if(!x||typeof x!=='object')continue;r[id]={status:Object.hasOwn(statuses,x.status)?x.status:'open',value:typeof x.value==='string'?x.value.slice(0,200):'',note:typeof x.note==='string'?x.note.slice(0,1000):'',who:typeof x.who==='string'?x.who.slice(0,100):'',date:typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)?x.date:''}}return r}
function cleanData(raw){return {params:raw?.params&&typeof raw.params==='object'&&!Array.isArray(raw.params)?raw.params:{},records:cleanRecords(raw?.records),notes:typeof raw?.notes==='string'?raw.notes.slice(0,5000):''}}
let data=cleanData(null);
try{data=cleanData(JSON.parse(localStorage.getItem(key)||'null'))}catch{}
const getRec=id=>data.records[id]||emptyRec();
function statusOf(ids){const states=ids.map(id=>getRec(id).status);return states.includes('fail')?'fail':states.every(x=>x==='ok')?'ok':'open'}
function setStatus(ids,status){if(!window.canEditProject())return;for(const id of ids)data.records[id]={...getRec(id),status};persist()}
function persist(){if(window.isProjectViewer?.())return;try{localStorage.setItem(key,JSON.stringify(data));byId('check-storage').textContent='Automatisch lokal gespeichert · nicht im Team synchronisiert'}catch{byId('check-storage').textContent='Speicherung fehlgeschlagen – bitte JSON sichern.'}}
function back(){return '<div class="no-print" style="margin-bottom:14px"><button type="button" data-eng-page="tools" class="back-icon-btn" aria-label="Zurück zu den Projekttools" title="Zurück zu den Projekttools"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8.8 1.2 1.3 8.7l7.5 7.5 3.1-3.1-2.2-2.2h4a5 5 0 0 1 0 10v3.1a8.6 8.6 0 0 0 0-17.2h-4l2.2-2.5z"/></svg></button></div>'}
function install(){
 const style=el('style');style.textContent=`.calc-table td:first-child{width:38%;font-weight:600}.calc-table td{white-space:normal;vertical-align:top}.calc-section h3{margin:0 0 12px}.calc-section p{margin:10px 0}.simple-check-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}.simple-check-progress{height:8px;background:var(--line);border-radius:8px;overflow:hidden;margin:12px 0}.simple-check-progress>span{display:block;height:100%;background:#389b87;transition:width .2s}.simple-check-row{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:11px 0;border-top:1px solid var(--line)}.simple-check-row label{display:flex;align-items:flex-start;gap:12px;cursor:pointer;flex:1;min-width:0}.simple-check-row input[type=checkbox]{width:21px;height:21px;min-width:21px;margin:2px 0;accent-color:#389b87;cursor:pointer}.simple-check-row[data-status=ok] label span{color:#8bd4be}.simple-check-row[data-status=fail] label span{color:#ef9c9c}.simple-check-row button{font-size:12px;padding:5px 9px;min-width:70px}.simple-check-row[data-status=fail] button{border-color:#e48a8a;color:#ef9c9c}.simple-check-count{font-size:13px;font-weight:600}.simple-notes{display:block;width:100%;min-height:110px;box-sizing:border-box;margin-top:8px;resize:vertical}.simple-check-group{margin-bottom:14px}.simple-check-group h3{margin:0 0 10px}.simple-check-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}@media print{.simple-check-row{break-inside:avoid}.simple-check-row label span{color:#111!important}.simple-check-row[data-status=fail] label span:after{content:" (Mangel)"}.simple-check-group{break-inside:avoid}.simple-notes{min-height:90px}}`;document.head.append(style);
 byId('force').innerHTML=back()+`
 <div class="panel"><div class="toolbar"><div><h2>Technische Berechnungen</h2><p class="small muted">CAD-Stand vom 21.12.2026 · idealisierte Rechnung für 1 kg</p></div><button data-page="documentation" data-doc="spec">Pflichtenheft</button></div>
 <div class="specs"><div><span class="muted small">Linearantrieb</span><strong>Jvnvlki · 12 V DC · 50 mm Zylinderhub</strong></div><div><span class="muted small">Motorangaben (vorläufig)</span><strong>188 N · 5 mm/s</strong></div><div><span class="muted small">Nutzlast</span><strong>Mindestens 1 kg</strong></div><div><span class="muted small">Vertikaler Hub</span><strong>104 mm im CAD · mindestens 50 mm gefordert</strong></div></div>
 <p class="note" style="margin-top:14px">Die Maße stammen aus den beiden Endstellungen in Inventor. Die Kraftrechnung gilt für eine mittige Nutzlast und einen direkten waagrechten Antrieb der unteren Führungsrolle.</p></div>
 <div class="panel calc-section"><h3>1 · Hubweg und Antriebskraft</h3><div class="scroll"><table class="bom-table calc-table"><tbody>
 <tr><td>Gewichtskraft bei 1 kg</td><td>F = m × g = 1 × 9,81 = <strong>9,81 N</strong></td></tr>
 <tr><td>Tischhub</td><td>Von der Unterseite der Grundplatte bis zur Tischoberseite. 155 mm − 51 mm = <strong>104 mm</strong>.</td></tr>
 <tr><td>Senkrechter Gelenkabstand h</td><td>Höhenunterschied zwischen unterer und oberer Gelenkachse. Unten 21 mm, oben 125 mm. Differenz <strong>104 mm</strong>.</td></tr>
 <tr><td>Waagrechter Gelenkabstand x</td><td>Vom festen Gelenk bis zur Rollenachse. 178 mm − 128 mm = <strong>50 mm</strong>. Bei direkter Anlenkung bleibt keine Wegreserve.</td></tr>
 <tr><td>Antriebskraft unten</td><td>Gewichtskraft × x / h = 9,81 N × 178 / 21 ≈ <strong>83,15 N</strong></td></tr>
 <tr><td>Antriebskraft oben</td><td>9,81 N × 128 / 125 ≈ <strong>10,05 N</strong></td></tr>
 </tbody></table></div><p class="note">Die vorläufige Motorangabe von 188 N ist kein Tragfähigkeitsnachweis. Die reale Anlenkung, bewegte Eigenmasse, Reibung und ungünstigste Stellung müssen überprüft werden. Aus dem CAD die Einbaulängen beider Endlagen übernehmen; Hubweg, Totpunkte und Kraftbedarf nachweisen. Belastungsprüfung erst nach Freigabe.</p></div>
 <div class="panel calc-section"><h3>2 · Scherenarme und Gelenke</h3><div class="scroll"><table class="bom-table calc-table"><tbody>
 <tr><td>Festgelegte Maße</td><td>Platten 230 × 180 mm; Scherenarme 200 × 20 mm; Gelenkachsabstand 180 mm.</td></tr>
 <tr><td>Festigkeitsnachweise</td><td>Nettoquerschnitt A = (20 − d) × t; Normalspannung σ = N/A; Biegung, Knicken, Lochleibung und Bolzenscherung prüfen.</td></tr>
 <tr><td>Führung</td><td>MR105ZZ 5 × 10 × 4 mm; 11-mm-Langloch; nominell 0,5 mm Spiel je Seite.</td></tr>
 <tr><td>Durchgehende Welle</td><td>Entwurf Ø 3,8 × 142 mm, Kraftangriff in der Mitte. Die Lagerbohrung hat Ø 5 mm. Lagersitz, Biegung, Werkstoff und Sicherung vor der Fertigung prüfen. Die Antriebskraft allein ergibt keine zulässige Wellenlast.</td></tr>
 <tr><td>Maßkontrolle</td><td>Bei senkrecht übereinanderliegenden Festgelenken ergeben 180 mm Armlänge zwischen den Achsen und 125 mm Gelenkhöhe rechnerisch 129,52 mm waagrecht. In Inventor wurden 128 mm ermittelt. Achsversatz und Messpunkte prüfen.</td></tr>
 </tbody></table></div><p class="small muted">Noch offen: endgültige Armdicke, Bohrungen, Druckmaterial, Schichtorientierung, zulässige Spannungen und tatsächliche Gelenkkräfte. Kein Festigkeitsnachweis allein aus den Abmessungen.</p></div>
 <div class="panel calc-section"><h3>3 · Elektrische Auslegung</h3><div class="scroll"><table class="bom-table calc-table"><tbody>
 <tr><td>Erster Motorversuch 09.12.</td><td>Max. angezeigte 0,2 A beim Ausfahren gegen manuellen Gegendruck; kein Last- oder Blockierstromnachweis.</td></tr>
 <tr><td>Herstellerangaben</td><td>5 W Motorleistung, 0,5 A Blockierstrom. Mit einer aktiven Relaisspule ergeben sich 0,5 A + 0,044 A = <strong>0,544 A</strong>. Bei 12 V sind das 6,53 W.</td></tr>
 <tr><td>Netzteil</td><td>Frecom F18W-120150SPKV · 12 V DC / 1,5 A / 18 W. Rechnerisch 36,3 % ausgelastet, 11,47 W Reserve. Der Antriebshersteller hat die Eignung bestätigt.</td></tr>
 <tr><td>Leitung (Planwert)</td><td>4 × 1 mm², 2 m; Motorpfad 8 m, R ≈ 0,14 Ω. Bei 2 A: ΔU ≈ 0,28 V.</td></tr>
 <tr><td>Verfahrzeit (nur Vergleich)</td><td>50 mm / 5 mm/s = 10 s für den gesamten Zylinderhub. Tatsächliche Tischfahrzeit messen.</td></tr>
 </tbody></table></div><p class="small muted">Anlaufstrom, Einfahren, reale Last, Sicherung, DC-Schaltleistung, Schutzbeschaltung und Netzteil/Buchse prüfen.</p></div>
 <div class="panel calc-section"><h3>4 · Noch für die Projektmappe benötigt</h3><ul><li>Abstand beider Antriebsbolzen in den Endlagen und tatsächlich erreichte Tischhöhen.</li><li>Kraft- und Festigkeitsnachweis mit tatsächlichen Daten.</li><li>Messwerte und Prüfprotokoll des fertig montierten Hubtisches.</li></ul><div class="actions no-print"><button data-page="checks">Zur Prüfliste</button><button data-page="documentation" data-doc="spec">Ausführliche Berechnungen im Pflichtenheft</button><button id="calc-print">Drucken / PDF</button></div></div>`;
 byId('checks').innerHTML=back()+`
 <div class="panel"><div class="simple-check-head"><div><h2>Prüfung &amp; Inbetriebnahme</h2><p class="small muted">Haken setzen, wenn ein Punkt geprüft wurde und funktioniert.</p></div><strong id="check-count"></strong></div><div class="simple-check-progress" role="progressbar" aria-label="Bestandene Prüfpunkte" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="check-progress"><span></span></div><p id="check-summary" class="small muted"></p><p id="check-warning" class="note"></p></div>
 <div id="checks-groups"></div>
 <div class="panel"><h3>Messwerte und Bemerkungen (optional)</h3><p class="small muted">Hier könnt ihr alle Messwerte und Mängel gemeinsam notieren. Keine Pflichtfelder pro Prüfpunkt.</p><textarea id="check-notes" class="simple-notes" maxlength="5000" placeholder="z. B. Tischhöhe unten/oben, Hubzeit, Stromaufnahme, Datum, Auffälligkeiten …" aria-label="Messwerte und Bemerkungen"></textarea><p id="check-storage" class="small muted" style="margin-top:8px"></p><div class="simple-check-actions no-print"><button id="checks-print">Drucken / PDF</button><button id="checks-csv">CSV</button><button id="checks-json">JSON sichern</button><button id="checks-import">JSON importieren</button><input id="checks-file" type="file" accept=".json,application/json" hidden><button id="checks-reset" class="danger">Haken zurücksetzen</button></div></div>`;
 document.querySelectorAll('[data-eng-page]').forEach(b=>b.onclick=()=>page(b.dataset.engPage));
 for(const b of byId('force').querySelectorAll('[data-page]'))b.onclick=()=>page(b.dataset.page,false,b.dataset.doc);
 byId('calc-print').onclick=byId('checks-print').onclick=()=>window.print();
 byId('check-notes').value=data.notes;
 byId('check-notes').oninput=e=>{if(!window.canEditProject())return;data.notes=e.target.value;persist()};
 byId('checks-json').onclick=()=>download('Scherenhubtisch_Pruefliste.json',JSON.stringify({version:1,...data},null,2),'application/json');
 byId('checks-csv').onclick=exportChecks;
 byId('checks-import').onclick=()=>{if(window.canEditProject())byId('checks-file').click()};
 byId('checks-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(!window.canEditProject())return;if(f.size>1000000)throw Error('Datei zu groß');const x=JSON.parse(await f.text());if(x.version!==1||!x.records||typeof x.records!=='object'||Array.isArray(x.records))throw Error('Keine gültige Prüfdaten-Sicherung');if(window.canEditProject()&&confirm('Lokale Prüfdaten aus dieser Sicherung übernehmen?')){data=cleanData(x);byId('check-notes').value=data.notes;renderChecks();persist()}}catch(err){alert('Import fehlgeschlagen: '+err.message)}finally{e.target.value=''}};
 byId('checks-reset').onclick=()=>{if(!window.canEditProject())return;if(confirm('Alle Haken und Mangelmarkierungen zurücksetzen? Notizen und bisherige Messdaten bleiben erhalten.')){for(const id of allIds)if(data.records[id])data.records[id].status='open';renderChecks();persist()}};
 renderChecks();persist();
}
function renderStats(){
 const total=chapters.reduce((n,[,items])=>n+items.length,0);let ok=0,fail=0;
 for(const [i,[,items]] of chapters.entries()){const done=items.filter(([ids])=>statusOf(ids)==='ok').length;ok+=done;fail+=items.filter(([ids])=>statusOf(ids)==='fail').length;byId('check-group-'+i).textContent=done+' / '+items.length}
 const progress=Math.round(ok/total*100);byId('check-count').textContent=ok+' / '+total+' bestanden';const bar=byId('check-progress');bar.firstElementChild.style.width=progress+'%';bar.setAttribute('aria-valuenow',String(progress));byId('check-summary').textContent=(total-ok-fail)+' offen · '+fail+' mit Mangel';
 byId('check-warning').textContent=fail?'Mängel beheben und erneut prüfen. Keine Freigabe.':ok===total?'Alle Punkte abgehakt. Die tatsächliche Freigabe erfolgt durch die Lehrkraft.':'Nur nach erfolgreicher Prüfung abhaken. Belastungstests erst nach Freigabe der Lehrkraft.';
}
function renderChecks(){
 const root=byId('checks-groups');root.replaceChildren();
 for(const [i,[title,items]] of chapters.entries()){const panel=el('div','panel simple-check-group'),head=el('div','simple-check-head'),count=el('span','simple-check-count muted');count.id='check-group-'+i;head.append(el('h3','',title),count);panel.append(head);
 for(const [ids,name] of items){const row=el('div','simple-check-row'),label=el('label'),check=el('input');check.type='checkbox';check.disabled=!!window.isProjectViewer?.();check.setAttribute('aria-label',name+' – bestanden');label.append(check,el('span','',name));const bad=el('button','no-print','Mangel');bad.type='button';bad.setAttribute('aria-label',name+' – Mangel markieren');const sync=()=>{const status=statusOf(ids);check.checked=status==='ok';row.dataset.status=status;bad.textContent=status==='fail'?'Mangel ✓':'Mangel';bad.setAttribute('aria-pressed',String(status==='fail'))};check.onchange=()=>{setStatus(ids,check.checked?'ok':'open');sync();renderStats()};bad.onclick=()=>{setStatus(ids,statusOf(ids)==='fail'?'open':'fail');sync();renderStats()};row.append(label,bad);sync();panel.append(row)}root.append(panel)}renderStats()
}
function csvCell(v){let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
function exportChecks(){const list=[['Kapitel','Prüfpunkt','Status'],...chapters.flatMap(([title,items])=>items.map(([ids,name])=>[title,name,statuses[statusOf(ids)]])),[],['Messwerte und Bemerkungen',data.notes],[],['Bisherige Einzelprotokolle (falls erfasst)'],['Prüfbereich','Prüfpunkt','Status','Messwert','Prüfer','Datum','Bemerkung'],...checks.flatMap(([title,items])=>items.filter(([id])=>{const r=getRec(id);return r.value||r.who||r.date||r.note||r.status==='na'}).map(([id,name])=>{const r=getRec(id);return [title,name,statuses[r.status],r.value,r.who,r.date,r.note]}))];download('Scherenhubtisch_Pruefliste.csv','\uFEFF'+list.map(r=>r.map(csvCell).join(';')).join('\r\n'),'text/csv;charset=utf-8')}
install();
let savedLocal=null;
window.updateCheckAccess=role=>{if(role==='viewer'){if(!savedLocal)savedLocal=data;data=cleanData(null)}else if(savedLocal){data=savedLocal;savedLocal=null}byId('check-notes').value=data.notes;byId('check-notes').readOnly=role==='viewer';renderChecks();if(role==='viewer'){byId('check-storage').textContent='Gastansicht: Prüfergebnisse werden bisher nur lokal im Browser der Teammitglieder gespeichert; keine gemeinsamen Prüfdaten verfügbar.';byId('check-count').textContent='Prüfliste · Vorlage';byId('check-summary').textContent='Keine synchronisierten Prüfergebnisse verfügbar.'}else byId('check-storage').textContent='Automatisch lokal gespeichert · nicht im Team synchronisiert'};
})();