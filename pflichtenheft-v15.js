(() => {
'use strict';
const pages=[
 [
  [
   "title",
   "Pflichtenheft"
  ],
  [
   "sub",
   "Elektrischer Scherenhubtisch"
  ],
  [
   "meta",
   "Fachberufsschule Villach 1 · Mechatronik"
  ],
  [
   "meta",
   "Projektzeitraum: 25.11.2026 bis 05.02.2027"
  ],
  [
   "h",
   "1. Aufgabenstellung und Projektziel"
  ],
  [
   "p",
   "Das Ziel ist die Planung, Konstruktion, Fertigung und Inbetriebnahme eines elektrisch betriebenen Scherenhubtisches. Die Art des Antriebs ist frei wählbar. Der benötigte Hubweg und die Antriebskraft sind zu berechnen, um einen geeigneten Antrieb auszuwählen."
  ],
  [
   "table",
   [
    0.53,
    0.47
   ],
   [
    [
     "Anforderung",
     "Vorgabe"
    ],
    [
     "Mindestnutzlast",
     "1 kg"
    ],
    [
     "Vertikaler Mindesthub",
     "50 mm"
    ],
    [
     "Materialbudget",
     "120 € (40 € pro Person)"
    ]
   ]
  ],
  [
   "h",
   "2. Gewählte technische Umsetzung"
  ],
  [
   "p",
   "Der Hubtisch besteht aus einer Grund- und einer Tischplatte, zwei Scherenpaaren, Gelenken und Führungen. Als Antrieb wurde ein 12-V-Gleichstrom-Linearantrieb gewählt, der waagerecht auf der Grundplatte montiert wird. Die Konstruktion erfolgt in Autodesk Inventor; die mechanischen Bauteile werden überwiegend im 3D-Druck hergestellt."
  ],
  [
   "table",
   [
    0.46,
    0.54
   ],
   [
    [
     "Bauteil",
     "Gewählte Ausführung"
    ],
    [
     "Grund- und Tischplatte",
     "230 × 180 mm"
    ],
    [
     "Scherenarme / Achsabstand",
     "200 × 20 mm / 180 mm"
    ],
    [
     "Führungsrollen",
     "MR105ZZ, 5 × 10 × 4 mm"
    ],
    [
     "Linearantrieb",
     "Jvnvlki, 12 V DC, 50 mm Hub"
    ],
    [
     "Netzteil",
     "Frecom, 12 V DC / 1,5 A"
    ]
   ]
  ]
 ],
 [
  [
   "h",
   "3. Funktion und Bedienung"
  ],
  [
   "p",
   "Der Linearantrieb verändert die Stellung der Scherenarme und hebt oder senkt dadurch die Tischplatte. Zwei Relais kehren die Polarität des Gleichstrommotors um. Die Steuerung erfolgt im Tippbetrieb über ein kabelgebundenes Handbediengerät."
  ],
  [
   "table",
   [
    0.38,
    0.62
   ],
   [
    [
     "Bedienelement",
     "Funktion"
    ],
    [
     "AUF (weiß)",
     "Tisch anheben, solange der Taster betätigt wird."
    ],
    [
     "AB (schwarz)",
     "Tisch absenken, solange der Taster betätigt wird."
    ],
    [
     "Not-Aus (rot)",
     "Bewegung im Notfall unterbrechen; Entriegelung mit Schlüssel."
    ]
   ]
  ],
  [
   "p",
   "Die Taster und Relais werden gegenseitig elektrisch verriegelt, damit nicht beide Bewegungsrichtungen gleichzeitig angesteuert werden. Die Endabschaltung erfolgt durch die im Linearantrieb integrierten Endschalter."
  ],
  [
   "h",
   "3.1 Handbediengerät und Steuerung"
  ],
  [
   "table",
   [
    0.4,
    0.6
   ],
   [
    [
     "Merkmal",
     "Ausführung"
    ],
    [
     "Gehäuse",
     "180 × 70 × 70 mm, ABS, zweiteilig"
    ],
    [
     "Wand / Frontplatte",
     "Je 3 mm; Frontplatte verschraubt"
    ],
    [
     "Bedienelemente",
     "Schneider XB5; AUF/AB "
    ],
    [
     "Relais",
     "2 × Panasonic JW2SN-DC12V"
    ],
    [
     "Frontbohrungen",
     "3 × Ø 22,5 mm; Maßkette 35/55/55/35 mm"
    ],
    [
     "Steuerleitung",
     "4 × 1 mm², ca. 2 m; M12-Kabelverschraubung"
    ]
   ]
  ],
  [
   "h",
   "4. Sicherheitsanforderungen"
  ],
  [
   "point",
   "Mechanik",
   "Gegenverriegelung der Fahrtrichtungen durch Relais und Taster"
  ],
  [
   "point",
   "Elektrik",
   "Not-Aus mit Schlüsselentriegelung, eine separate Sicherung ist nicht vorgesehen."
  ],
  [
   "point",
   "Endlagen",
   "Die interne Endabschaltung des Motors wird als Endanschlag verwendet. Separate Endschalter sind nicht vorgesehen."
  ]
 ],
 [
  [
   "h",
   "5. Technische Auslegung"
  ],
  [
   "h",
   "5.1 Erforderlicher Hubweg des Linearantriebs"
  ],
  [
   "p",
   "Der Achsabstand eines Scherenarms beträgt L = 180 mm. Für die Rechnung nehmen wir unten einen senkrechten Abstand der Gelenkachsen von h₁ = 60 mm an. Dieses Maß ist in Inventor zu prüfen. Es beschreibt den Abstand der Achsen, nicht die Gesamthöhe des Tisches."
  ],
  [
   "eq",
   "Gelenkhöhe bei 50 mm Mindesthub und 60 mm Zielhub",
   [
    "h₂ = 60 mm + 50 mm = 110 mm      bzw.      h₃ = 60 mm + 60 mm = 120 mm"
   ]
  ],
  [
   "eq",
   "Waagrechter Abstand x der beiden Gelenke eines Scherenarms",
   [
    [
     "seq",
     "x = ",
     [
      "root",
      "L² − h²"
     ],
     "       →       x₁ = ",
     [
      "root",
      "(180 mm)² − (60 mm)²"
     ],
     " ≈ 169,71 mm"
    ],
    [
     "seq",
     "x₂ = ",
     [
      "root",
      "(180 mm)² − (110 mm)²"
     ],
     " ≈ 142,48 mm"
    ],
    [
     "seq",
     "x₃ = ",
     [
      "root",
      "(180 mm)² − (120 mm)²"
     ],
     " ≈ 134,16 mm"
    ]
   ]
  ],
  [
   "eq",
   "Antriebsweg bei direkter horizontaler Anlenkung (1:1)",
   [
    [
     "seq",
     [
      "sub",
      "s",
      "min"
     ],
     " = x₁ − x₂ ≈ 27,23 mm          ",
     [
      "sub",
      "s",
      "Ziel"
     ],
     " = x₁ − x₃ ≈ 35,54 mm"
    ]
   ]
  ],
  [
   "eq",
   "Tischhub bei vollständigem Antriebsweg von 50 mm",
   [
    [
     "seq",
     "Δh = ",
     [
      "root",
      "L² − (x₁ − 50 mm)²"
     ],
     " − h₁ ≈ 74,43 mm"
    ]
   ]
  ],
  [
   "p",
   "Für 60 mm Tischhub genügen im Modell 35,54 mm Antriebsweg. Der Antrieb schaltet jedoch erst in der Endlage ab. Daher ist in Inventor zu prüfen, ob die Schere über den gesamten Weg von 50 mm frei durch die Schlitze der Motorabdeckung läuft und die Führungen ausreichend lang sind."
  ],
  [
   "h",
   "5.2 Erforderliche Antriebskraft beim Anheben"
  ],
  [
   "p",
   "Die größte Kraft wird beim Anfahren aus der unteren Stellung benötigt. Die Rechnung gilt für die gesamte mittig aufliegende Nutzlast von 1 kg und einen gemeinsamen Antrieb beider Scherenpaare."
  ],
  [
   "eq",
   "Gewichtskraft der Nutzlast",
   [
    [
     "seq",
     [
      "sub",
      "F",
      "G"
     ],
     " = m · g = 1 kg · 9,81 m/s² = 9,81 N"
    ]
   ]
  ],
  [
   "eq",
   "Ideale horizontale Antriebskraft in der unteren Stellung",
   [
    [
     "seq",
     [
      "sub",
      "F",
      "A"
     ],
     " = ",
     [
      "sub",
      "F",
      "G"
     ],
     " · ",
     [
      "frac",
      "x₁",
      "h₁"
     ],
     " = 9,81 N · ",
     [
      "frac",
      "169,71 mm",
      "60 mm"
     ],
     " ≈ 27,75 N"
    ]
   ]
  ],
  [
   "p",
   "Die 27,75 N gelten nur für die Nutzlast. Eine kleinere Anfangshöhe erhöht den Kraftbedarf. Für den Vergleich mit der vorläufigen Antriebsangabe von 188 N sind die tatsächliche Anlenkung, das Gewicht der bewegten Teile und die Reibung zu berücksichtigen."
  ]
 ],
 [
  [
   "h",
   "5.3 Verfahrzeit"
  ],
  [
   "eq",
   "Zeit für den vollständigen Zylinderhub",
   [
    [
     "seq",
     "t = ",
     [
      "frac",
      "s",
      "v"
     ],
     " = ",
     [
      "frac",
      "50 mm",
      "5mm/s"
     ],
     " = 10 s"
    ]
   ]
  ],
  [
   "h",
   "5.4 Auswahl der Spannungsversorgung"
  ],
  [
   "p",
   "Verwendet wird das vorhandene Frecom F18W-120150SPKV mit 12 V DC, 1,5 A und 18 W. Laut Hersteller besitzt der Linearantrieb eine Leistung von 5 W und einen Blockierstrom von 0,5 A. Beim eigenen Versuch am 09.12.2026 wurden beim Ausfahren gegen manuellen Gegendruck maximal 0,2 A gemessen. Eine Relaisspule benötigt 0,044 A."
  ],
  [
   "eq",
   "Nennleistung des Netzteils",
   [
    "P = U · I = 12 V · 1,5 A = 18 W"
   ]
  ],
  [
   "eq",
   "Maximaler rechnerischer Strombedarf",
   [
    [
     "seq",
     [
      "sub",
      "I",
      "ges"
     ],
     " = 0,5 A + 0,044 A = 0,544 A"
    ]
   ]
  ],
  [
   "eq",
   "Rechnerische Leistungsaufnahme",
   [
    [
     "seq",
     "P = U · ",
     [
      "sub",
      "I",
      "ges"
     ],
     " = 12 V · 0,544 A ≈ 6,53 W"
    ]
   ]
  ],
  [
   "eq",
   "Maximale rechnerische Auslastung des Netzteils",
   [
    [
     "seq",
     "a = ",
     [
      "frac",
      "0,544 A",
      "1,5 A"
     ],
     " · 100 % ≈ 36,3 %"
    ]
   ]
  ],
  [
   "eq",
   "Leistungsreserve",
   [
    [
     "seq",
     [
      "sub",
      "P",
      "R"
     ],
     "=18 W-6,53 W=11,47 W"
    ]
   ]
  ],
  [
   "p",
   "Das vorhandene Netzteil ist mit einer Leistungsreserve von rund 63,7 % ausreichend dimensioniert. Dies wurde zusätzlich vom Hersteller des Linearantriebs bestätigt."
  ]
 ],
 [
  [
   "h",
   "6. Materialbedarf und Kosten"
  ],
  [
   "table",
   [
    0.45,
    0.55
   ],
   [
    [
     "Bauteil",
     "Beschaffungsstand"
    ],
    [
     "Linearantrieb Jvnvlki",
     "Vorhanden "
    ],
    [
     "Kugellager MR105ZZ (10 Stück)",
     "Vorhanden"
    ],
    [
     "Filament schwarz/orange/gelb",
     "Vorhanden"
    ],
    [
     "Gewindeeinsätze",
     "Vorhanden"
    ],
    [
     "Netzteil Frecom",
     "Privat vorhanden"
    ],
    [
     "Schneider XB5: AUF, AB, Not-Aus",
     "Firmenbeschaffung "
    ],
    [
     "2 × Schneider ZBE102",
     "Firmenbeschaffung "
    ],
    [
     "Goobay DC-Einbaubuchse",
     "Firmenbeschaffung"
    ],
    [
     "Relais, Leitung, Verschraubung",
     "Vorhanden"
    ],
    [
     "Diverse Kleinteile",
     "Vorhanden / Firmenbeschaffung"
    ]
   ]
  ],
  [
   "h",
   "7. Projektablauf und Dokumentation"
  ],
  [
   "table",
   [
    0.29,
    0.71
   ],
   [
    [
     "Zeitraum",
     "Arbeitsschritt"
    ],
    [
     "25.11.–04.12.2026",
     "Projektplanung und Konzeptentwicklung"
    ],
    [
     "07.–15.12.2026",
     "Technische Berechnungen, CAD-Konstruktion, Schaltplanerstellung und Bauteilbeschaffung"
    ],
    [
     "16.–23.12.2026",
     "Letzte konstruktive Anpassungen und Beginn der Fertigung mittels 3D-Druck"
    ],
    [
     "07.–15.01.2027",
     "Abschluss der Fertigung und mechanische Montage"
    ],
    [
     "18.–22.01.2027",
     "Aufbau und Verdrahtung der elektrischen Steuerung"
    ],
    [
     "25.–29.01.2027",
     "Inbetriebnahme, Funktionsprüfung und gegebenenfalls Nachbesserungen"
    ],
    [
     "01.–05.02.2027",
     "Fertigstellung der Projektdokumentation und Abnahme "
    ]
   ]
  ]
 ]
];
function tableData(block){if(block[0]==='table')return {widths:block[1],rows:block[2],gantt:false};return {widths:[.4,...Array(9).fill(.6/9)],rows:[['Tätigkeit',...Array.from({length:9},(_,i)=>String(i+1))],...block[1].map(([n,s,e])=>[n,...Array.from({length:9},(_,i)=>i+1>=s&&i+1<=e?'■':'')])],gantt:true}}
function node(tag,cls,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e}
function mathNode(v){const ns='http://www.w3.org/1998/Math/MathML',make=k=>document.createElementNS(ns,k);if(typeof v==='string'){const e=make('mtext');e.textContent=v;return e}const [k,...a]=v,e=make(({seq:'mrow',sub:'msub',sup:'msup',frac:'mfrac',root:'msqrt'})[k]);a.forEach(x=>e.append(mathNode(x)));return e}
function mathBlock(b){const box=node('div','pf-equation');box.append(node('div','pf-equation-label',b[1]));for(const e of b[2]){const m=document.createElementNS('http://www.w3.org/1998/Math/MathML','math');m.setAttribute('display','block');m.append(mathNode(e));const line=node('div','pf-formula-line');line.append(m);box.append(line)}return box}
function renderDocument(){const parent=document.getElementById('pf-document');parent.replaceChildren(...pages.map((blocks,i)=>{const a=node('article','pf-page');a.append(node('p','pf-header','FBS Villach 1 | Mechatronik'));for(const b of blocks){const type=b[0];if(type==='table'||type==='gantt'){const d=tableData(b),t=node('table','pf-table'+(d.gantt?' pf-gantt':'')),col=node('colgroup');for(const w of d.widths){const c=node('col');c.style.width=(w*100)+'%';col.append(c)}t.append(col);const head=node('thead'),body=node('tbody');d.rows.forEach((row,k)=>{const tr=node('tr');row.forEach((s,j)=>{const bar=d.gantt&&k>0&&j>0&&s==='■';const c=node(k?'td':'th',bar?'pf-bar':'',bar?'':s);if(!k)c.scope='col';if(bar)c.setAttribute('aria-label','Geplant');tr.append(c)});(k?body:head).append(tr)});t.append(head,body);a.append(t)}else if(type==='eq'){a.append(mathBlock(b))}else if(type==='point'){const p=node('p','pf-point');p.append(node('strong','',b[1]+' – '),document.createTextNode(b[2]));a.append(p)}else a.append(node(type==='title'?'h2':type==='h'?'h3':'p',type==='sub'?'pf-sub':type==='meta'?'pf-meta':'',b[1]))}a.append(node('p','pf-footer','Scherenhubtisch | Seite '+(i+1)));return a}))}
function fitFormulaLines(){
 for(const line of document.querySelectorAll('#pf-document .pf-formula-line')){
  const m=line.firstElementChild;if(!m||!line.clientWidth)continue;
  m.style.transform='none';line.style.height='auto';
  const w=Math.max(m.scrollWidth,m.getBoundingClientRect().width),height=m.getBoundingClientRect().height,scale=Math.min(1,line.clientWidth/Math.max(1,w));
  m.style.transform=scale<1?'scale('+scale+')':'none';line.style.height=Math.ceil(height*scale)+2+'px';
 }
}
function init(){renderDocument();const doc=document.getElementById('pf-document');if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>fitFormulaLines());observer.observe(doc)}window.addEventListener('resize',fitFormulaLines);window.addEventListener('beforeprint',fitFormulaLines);window.addEventListener('afterprint',fitFormulaLines);if(document.fonts?.ready)document.fonts.ready.then(fitFormulaLines);requestAnimationFrame(fitFormulaLines);
 const base='dokumente/Pflichtenheft_Scherenhubtisch_V29.';
 for(const [id,extension] of [['pf-pdf','pdf'],['pf-word','docx']]){
  document.getElementById(id).onclick=()=>{
   const a=document.createElement('a');
   a.href=base+extension;
   a.download='Pflichtenheft_Scherenhubtisch_V29.'+extension;
   document.body.append(a);a.click();a.remove();
  }
 }
 document.getElementById('pf-print').onclick=()=>window.print()
}
init();
})();
