// Run from the repository root: node tools/release.cjs 1.75 "Kurze Beschreibung der Änderung."
const fs=require('node:fs');
const [version,...words]=process.argv.slice(2);
const note=words.join(' ').trim();
if(!/^\d+(?:\.\d+)+$/.test(version)||!note||note.includes('<'))throw Error('Versionsnummer und kurze Beschreibung als Klartext angeben.');
const original=fs.readFileSync('index.html','utf8');
const current=original.match(/const PORTAL_VERSION='([0-9.]+)';/)?.[1];
const marker='  [PORTAL_VERSION, ';
if(!current||original.split(marker).length!==2)throw Error('Versionsblock fehlt oder ist nicht eindeutig.');
if(version.localeCompare(current,'en',{numeric:true})<=0)throw Error('Die Version muss neuer sein als '+current);
const updated=original.replace("const PORTAL_VERSION='"+current+"';","const PORTAL_VERSION='"+version+"';")
 .replace(marker,()=>marker+JSON.stringify(note)+'],\n  ['+JSON.stringify(current)+', ');
fs.writeFileSync('index.html',updated);
console.log('Version '+version+' und Änderungsprotokoll in index.html aktualisiert.');
