(()=>{
'use strict';
// Work on the actual original OOXML packages; only selected XML parts change.
const U=s=>new TextEncoder().encode(s),D=b=>new TextDecoder().decode(b);
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function concat(p){const a=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){a.set(x,i);i+=x.length}return a}
function w16(...n){return Uint8Array.from(n.flatMap(v=>[v&255,v>>>8&255]))}
function w32(...n){return Uint8Array.from(n.flatMap(v=>[v&255,v>>>8&255,v>>>16&255,v>>>24&255]))}
function crc(a){let c=0xffffffff;for(const x of a){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function inflate(a){let bit=0,o=[];function read(n){let v=0;for(let i=0;i<n;i++,bit++){if(bit>=a.length*8)throw Error('ZIP-Daten unvollständig');v|=((a[bit>>3]>>(bit&7))&1)<<i}return v}function tree(l){let c=Array(16).fill(0),next=Array(16).fill(0),m=new Map();for(const n of l)if(n)c[n]++;for(let n=1;n<16;n++)next[n]=(next[n-1]+c[n-1])*2;for(let i=0;i<l.length;i++)if(l[i])m.set(l[i]+':'+next[l[i]]++,i);return m}function sym(t){let x=0;for(let n=1;n<=15;n++){x=x*2+read(1);const v=t.get(n+':'+x);if(v!==undefined)return v}throw Error('ZIP-Huffmanfehler')}
const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];let last;
do{last=read(1);const type=read(2);if(type===0){bit=(bit+7)&~7;const n=read(16);if((read(16)^65535)!==n)throw Error('ZIP-Block');for(let i=0;i<n;i++)o.push(read(8));continue}let l,d;if(type===1){l=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));d=tree(Array(32).fill(5))}else if(type===2){const nl=read(5)+257,nd=read(5)+1,nc=read(4)+4,order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],cl=Array(19).fill(0);for(let i=0;i<nc;i++)cl[order[i]]=read(3);const ct=tree(cl),ls=[];while(ls.length<nl+nd){const v=sym(ct);if(v<16)ls.push(v);else{const n=v===16?read(2)+3:v===17?read(3)+3:read(7)+11;for(let j=0;j<n;j++)ls.push(v===16?ls[ls.length-1]:0)}}l=tree(ls.slice(0,nl));d=tree(ls.slice(nl))}else throw Error('ZIP-Blocktyp');for(;;){const v=sym(l);if(v===256)break;if(v<256)o.push(v);else{const i=v-257,len=lb[i]+read(le[i]),di=sym(d),dist=db[di]+read(di<4?0:(di>>1)-1);if(!dist||dist>o.length)throw Error('ZIP-Abstand');for(let j=0;j<len;j++)o.push(o[o.length-dist])}if(o.length>10000000)throw Error('ZIP-Datei zu groß')}}while(!last);return Uint8Array.from(o)}
function unzip(a){const v=new DataView(a.buffer,a.byteOffset,a.byteLength),out={};let e=a.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('ZIP-Verzeichnis fehlt');let i=v.getUint32(e+16,true);while(v.getUint32(i,true)===0x02014b50){const method=v.getUint16(i+10,true),len=v.getUint32(i+20,true),n=v.getUint16(i+28,true),x=v.getUint16(i+30,true),c=v.getUint16(i+32,true),p=v.getUint32(i+42,true),name=D(a.slice(i+46,i+46+n)),st=p+30+v.getUint16(p+26,true)+v.getUint16(p+28,true);if(![0,8].includes(method))throw Error('ZIP-Kompression');const data=method===8?inflate(a.slice(st,st+len)):a.slice(st,st+len);if(data.length!==v.getUint32(i+24,true)||crc(data)!==v.getUint32(i+16,true))throw Error('ZIP-Prüfsumme');out[name]=data;i+=46+n+x+c}return out}
function zip(files){let offset=0;const local=[],central=[];for(const [name,data] of Object.entries(files)){const n=U(name),c=crc(data),a=concat([w32(0x04034b50),w16(20,0x0800,0,0,0x5d82),w32(c,data.length,data.length),w16(n.length,0),n,data]),b=concat([w32(0x02014b50),w16(20,20,0x0800,0,0,0x5d82),w32(c,data.length,data.length),w16(n.length,0,0,0,0),w32(0,offset),n]);local.push(a);central.push(b);offset+=a.length}const dir=concat(central);return concat([...local,dir,w32(0x06054b50),w16(0,0,central.length,central.length),w32(dir.length,offset),w16(0)])}
const hashes={word:'3a228557c0cbf010e20ef9a03f52663d2a7b81a62bce0d41cad02f4d162af368',excel:'81e353006435ed7f06de237268dc020473f35f677eb91a1ff2b08512664afefb'};
let packPromise;
function loadPack(){if(!packPromise)packPromise=(async()=>{const r=await fetch('./originalvorlagen-v3.json',{cache:'no-cache'});if(!r.ok)throw Error('Originalvorlagen nicht erreichbar');const p=await r.json();if(p.version!==3)throw Error('Vorlagenversion');const out={};for(const k of ['excel']){const a=bytes(p[k].base64),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==hashes[k])throw Error('Vorlage stimmt nicht mit Original überein');out[k]=unzip(a)}return out})().catch(e=>{packPromise=null;throw e});return packPromise}
const money=n=>new Intl.NumberFormat('de-AT',{style:'currency',currency:'EUR'}).format(n);
const num=n=>new Intl.NumberFormat('de-AT',{maximumFractionDigits:2}).format(n);
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
// Approved 12-page template. Only the amounts and hours on pages 9 and 10
// change at runtime. Personal project data stays in the user's browser.
const folder='dokumente/mappe-v184/';
let bundle;
async function templatePart(file){
 const r=await fetch(folder+file+'?v=185');
 if(!r.ok)throw Error('Projektmappe konnte nicht geladen werden ('+file+')');
 return new Uint8Array(await r.arrayBuffer())
}
function loadProject(){
 if(!bundle)bundle=Promise.all(['word.zip','print.bin','layout.json'].map(templatePart)).then(([word,print,layout])=>{
  const files=unzip(word);
  return {files,source:D(files['word/document.xml']),print,layout:JSON.parse(D(layout))}
 }).catch(err=>{bundle=null;throw err});
 return bundle
}
function projectValues(a){
 const c=calcValues(a),s=a.s,minutes=Math.round(a.hours*60),hr=Math.floor(minutes/60),mins=minutes%60;
 const dec=n=>n.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
 const amount=n=>dec(n)+' €';
 const subtotal=(n,key)=>a.unpriced?.includes(key)&&!n?'Offen':amount(n);
 return {raw:subtotal(c.F5,'raw'),assembly:subtotal(c.F7+c.F8,'assembly'),other:subtotal(c.F6,'other'),total:amount(s.material),
  material:dec(s.material),balance:dec(120-s.material),open:String(a.open),hours:dec(a.hours)+' h',duration:hr+' h '+mins+' min',
  hr:String(hr),mins:String(mins),wage:dec(s.lohn),direct:dec(s.material+s.lohn),
  ms:amount(s.ms),fert:amount(s.fert),hk:amount(s.hk),sk:amount(s.sk),net:dec(s.net),ziel:dec(s.ziel),brutto:dec(s.brutto)}
}
function projectOffice(p,values){
 const doc=p.source.replace(/\{\{([a-z]+)\}\}/g,(_,name)=>{
  if(!Object.hasOwn(values,name))throw Error('Unbekanntes Feld '+name);
  return xml(values[name])
 });
 return zip({...p.files,'word/document.xml':U(doc)})
}
// The PDF has two uncompressed 4096-byte content streams reserved for live values.
// Use hex strings with WinAnsi Helvetica, keeping offsets, links and text intact.
function projectPDF(p,values){
 const out=p.print.slice();
 for(const [page,start] of Object.entries(p.layout.offsets)){
  let ops='q\n0.09 0.18 0.29 rg\n';
  for(const f of p.layout.fields.filter(v=>v.page===Number(page))){
   const chars=Array.from(values[f.name]);
   const width=chars.reduce((n,c)=>n+('., '.includes(c)?278:c==='-'?333:c==='m'?833:c==='i'?222:556),0)/1000;
   const size=Math.min(f.size,f.w/width);
   const left=f.x-size*width*(f.right?1:.5);
   const hex=chars.map(c=>(c==='€'?128:c.charCodeAt(0)).toString(16).padStart(2,'0')).join('');
   ops+='BT /helv '+size.toFixed(3)+' Tf '+left.toFixed(3)+' '+(PH-f.y).toFixed(3)+' Td <'+hex+'> Tj ET\n';
  }
  const bytes=U(ops+'Q\n');
  if(bytes.length>4096||!out.subarray(start,start+4096).every(b=>b===32))throw Error('PDF-Vorlage und Felder passen nicht zusammen');
  out.set(bytes,start)
 }
 return out
}
async function livePage(page,p,values){
 const img=new Image();img.src=folder+page+'.jpg?v=185';await img.decode();
 const {c,g}=canvas();g.drawImage(img,0,0,PW,PH);g.fillStyle='#182F47';
 for(const f of p.layout.fields.filter(v=>v.page===page)){
  g.textAlign=f.right?'right':'center';font(g,f.size,false);g.fillText(values[f.name],f.x,f.y,f.w)
 }
 const url=jpeg(c);c.width=c.height=1;return url
}
async function projectBuild(a){
 const p=await loadProject(),values=projectValues(a);
 const images=Array.from({length:12},(_,i)=>folder+(i+1)+'.jpg?v=185');
 for(const page of [9,10])images[page-1]=await livePage(page,p,values);
 return {images,office:projectOffice(p,values),pdf:projectPDF(p,values),name:'Projektmappe_Scherenhubtisch_Arbeitsfassung',ext:'docx',mime:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
}
function calcValues(a){
 const s=a.s,t=s.totals;return {F5:t.Rohmaterial||0,F6:(t['Sonstiges Material']||0)+(t.Werkzeug||0),F7:t.Montagematerial||0,F8:t.Lieferkosten||0,F9:s.material,C10:.1,F10:s.mg,F11:s.ms,C12:a.hours,E12:14.72,F12:s.lohn,C13:0,E13:0,F13:s.maschine,F14:s.fert,C15:.05,F15:s.fg,F16:s.hk,C17:.08,F17:s.vg,F18:s.sk,C19:.2,F19:s.gew,F20:s.net,C21:.025,F21:s.skonto,F22:s.ziel,C23:.2,F23:s.ust,F24:s.brutto}
}
function excelPackage(original,values,a){
 const files={...original};let sheet=D(files['xl/worksheets/sheet1.xml']);
 for(const [ref,v] of Object.entries(values)){const pattern=new RegExp('(<c r="'+ref+'"[^>]*>)([\\s\\S]*?)(</c>)');if(!pattern.test(sheet))throw Error('Vorlagenzelle fehlt: '+ref);sheet=sheet.replace(pattern,(all,start,inside,end)=>start+inside.replace(/<v>[^<]*<\/v>/,'<v>'+v+'</v>')+end)}
 sheet=sheet.replace('<c r="A14" s="7" t="s"><v>27</v></c>','<c r="A14" s="7" t="s"><v>4</v></c>').replace('<c r="F4" s="9"/>','<c r="F4" s="8" t="inlineStr"><is><t>Gesamtpreis</t></is></c>');
 files['xl/sharedStrings.xml']=U(D(files['xl/sharedStrings.xml']).replace('Maschienenkosten','Maschinenkosten').replace('Netto Zielverkaufspreis','Nettozielverkaufspreis'));
 // Keep original formulas, cell styles and yellow input fields; widen numeric columns for the current amounts.
 sheet=sheet.replace(/<cols>[\s\S]*?<\/cols>/,'<cols><col min="1" max="1" width="5.285" style="1" customWidth="1"/><col min="2" max="2" width="57" customWidth="1"/><col min="3" max="3" width="10" customWidth="1"/><col min="4" max="4" width="7" customWidth="1"/><col min="5" max="5" width="13" customWidth="1"/><col min="6" max="6" width="16" style="3" customWidth="1"/></cols>');
 sheet=sheet.replace('ref="A4:F25"','ref="A4:F28"').replace(/topLeftCell="A7" /,'').replace(/zoomScale="175" zoomScaleNormal="175"/,'zoomScale="100" zoomScaleNormal="100"');
 sheet=sheet.replace('<c r="C5" s="16"/>','<c r="C5" s="21"/>').replace('<c r="D5" s="16"/>','<c r="D5" s="16" t="inlineStr"><is><t>g</t></is></c>');
 sheet=sheet.replace(/(<c r="(?:C13|E13)"[^>]*>)<v>0<\/v>/g,'$1');
 const notes=calcNotes(a);const rows=notes.map((n,i)=>'<row r="'+(26+i)+'" ht="22" customHeight="1"><c r="A'+(26+i)+'" t="inlineStr"><is><t>'+xml(n)+'</t></is></c></row>').join('');
 sheet=sheet.replace('</sheetData>',rows+'</sheetData><mergeCells count="3"><mergeCell ref="A26:F26"/><mergeCell ref="A27:F27"/><mergeCell ref="A28:F28"/></mergeCells>');
 sheet=sheet.replace(/<pageSetup /,'<pageSetup fitToWidth="1" fitToHeight="1" ').replace(/<dimension /,'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ');
 files['xl/worksheets/sheet1.xml']=U(sheet);
 let book=D(files['xl/workbook.xml']).replace(/<calcPr([^>]*)\/>/,'<definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Tabelle1!$A$4:$F$28</definedName></definedNames><calcPr$1 fullCalcOnLoad="1"/>');
 files['xl/workbook.xml']=U(book);return zip(files)
}
function calcNotes(a){return ['Arbeitsstand: '+a.open+' Materialposition(en) ohne Preis; offene Beträge als 0 gerechnet.','Druckzeiten und Filament (g) für X2D und A1 getrennt erfassen.','Personenzeit aus Arbeitszeitkalender; Materialbudget getrennt von Lohnkosten.']}
const PW=595.28,PH=841.89,LEFT=99.2,RIGHT=70.9,TOP=57,WIDTH=PW-LEFT-RIGHT;
function canvas(){const c=document.createElement('canvas');c.width=Math.round(PW*2.5);c.height=Math.round(PH*2.5);const g=c.getContext('2d',{alpha:false});g.scale(c.width/PW,c.height/PH);g.fillStyle='white';g.fillRect(0,0,PW,PH);g.fillStyle='#000';g.textBaseline='alphabetic';return {c,g}}
function font(g,size,bold=false){g.font=(bold?'bold ':'')+size+'px Arial, sans-serif'}
function wrap(g,text,max){const out=[];let line='';for(const word of String(text).split(/\s+/)){const n=line?line+' '+word:word;if(line&&g.measureText(n).width>max){out.push(line);line=word}else line=n}if(line)out.push(line);return out}
function jpeg(c){return c.toDataURL('image/jpeg',.97)}
const labels=['Kostenkalkulation (Preis je Stück)','Rohmaterialkosten (Halbzeug)','Sonstiges Material','Montagematerial','Lieferkosten','Materialkosten','Materialgemeinkosten','Summe Materialkosten','Lohnkosten Mitarbeiter (Lehrling im letzten Lehrjahr)','Maschinenkosten (Mischkalkulation Stundensatz)','Fertigungskosten','Fertigungsgemeinkosten','Herstellungskosten','Verwaltungs- und Betriebsgemeinkosten','Selbstkosten','Gewinn','Nettoverkaufspreis','Kundenskonto','Nettozielverkaufspreis','Umsatzsteuer','Bruttoverkaufspreis (Stückpreis)'];
function calcImage(values,a){
 const {c,g}=canvas(),x=40,top=74,w=PW-80,ratio=[5.285,57,10,7,13,16],sum=ratio.reduce((a,b)=>a+b,0),widths=ratio.map(n=>n/sum*w),xs=[x];for(const k of widths)xs.push(xs[xs.length-1]+k);
 const totals=new Set([9,11,14,16,18,20,22,24]),bottom=new Set([8,10,13,24]),topLines=new Set([5,16,18,20,22,24]);let y=top;
 const cell=(text,j,bold=false,size=10.4)=>{font(g,size,bold);g.textAlign=j===0||j===3?'center':j>=2?'right':'left';const tx=j===0||j===3?(xs[j]+xs[j+1])/2:j>=2?xs[j+1]-3:xs[j]+3;g.fillStyle='#000';g.fillText(text,tx,y+13,Math.max(1,widths[j]-6));g.textAlign='left'};
 for(let row=4;row<=24;row++){const bold=row===4||totals.has(row),ht=19;for(let j=0;j<6;j++){const ref=String.fromCharCode(65+j)+row;if((row===5&&j===2)||(row>=5&&row<=8&&j===5)||[10,12,13,15,17,19,21].includes(row)&&j===2||[12,13].includes(row)&&j===4){g.fillStyle='#ffff00';g.fillRect(xs[j],y,widths[j],ht)}}
  if(topLines.has(row)){g.strokeStyle='#000';g.lineWidth=.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke()}
  if(row===4){font(g,10.5,true);g.fillStyle='#000';g.fillText(labels[0],x+3,y+13,widths[0]+widths[1]-6);cell('Menge',2,true);cell('Einheit',3,true,9.5);cell('Einzelpreis',4,true,9.5);cell('Gesamtpreis',5,true,9.5)}
  else{cell(row===5?'':totals.has(row)?'=':'+',0,bold);cell(labels[row-4],1,bold);for(const j of [2,3,4,5]){const k=String.fromCharCode(65+j)+row,v=values[k];if(row===5&&j===3){cell("g",3);continue}if(row===13&&[2,4,5].includes(j))continue;if(j===3&&[12,13].includes(row))cell('Std.',j);else if(v!==undefined)cell(j===2?([10,15,17,19,21,23].includes(row)?num(v*100)+' %':num(v)):money(v),j,bold)}}
  y+=ht;if(bottom.has(row)){g.strokeStyle='#000';g.lineWidth=.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke();if(row===24){g.beginPath();g.moveTo(x,y+2);g.lineTo(x+w,y+2);g.stroke()}}
 }
 y+=23;font(g,9.2);for(const n of calcNotes(a)){for(const l of wrap(g,n,w)){g.fillText(l,x,y);y+=13}y+=4}return jpeg(c)
}
function pdf(images){const objects=[],kids=images.map((_,i)=>(3+3*i)+' 0 R');objects.push(U('<< /Type /Catalog /Pages 2 0 R >>'),U('<< /Type /Pages /Count '+images.length+' /Kids ['+kids.join(' ')+'] >>'));
 for(const [i,img] of images.entries()){const n=3+i*3,raw=bytes(img.split(',')[1]);const wh=jpegDimensions(raw),content='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';objects.push(U('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>'),concat([U('<< /Type /XObject /Subtype /Image /Width '+wh[0]+' /Height '+wh[1]+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+raw.length+' >>\nstream\n'),raw,U('\nendstream')]),U('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream'))}
 let pieces=[U('%PDF-1.4\n')],off=pieces[0].length,offsets=[0];for(const [i,o] of objects.entries()){offsets.push(off);const p=concat([U((i+1)+' 0 obj\n'),o,U('\nendobj\n')]);pieces.push(p);off+=p.length}pieces.push(U('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+off+'\n%%EOF\n'));return concat(pieces)
}
function jpegDimensions(a){let i=2;while(i<a.length-9){if(a[i++]!==255)throw Error('JPEG');let m=a[i++];while(m===255)m=a[i++];if(m===0xd8||m===0xd9)continue;const n=a[i]*256+a[i+1];if([0xc0,0xc1,0xc2].includes(m))return [a[i+5]*256+a[i+6],a[i+3]*256+a[i+4]];if(n<2)break;i+=n}throw Error('JPEG-Größe')}
async function build(kind,a){if(kind==='project')return projectBuild(a);const p=await loadPack();const values=calcValues(a),images=[calcImage(values,a)];return {images,office:excelPackage(p.excel,values,a),pdf:pdf(images),name:'Kalkulation_Scherenhubtisch',ext:'xlsx',mime:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}}
window.schoolTemplateDocs={build};
})();