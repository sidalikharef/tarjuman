import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const locales = ['en','fr','ar','it','zh-CN'];
const problems = [];
const ok = (m)=>console.log(`OK  ${m}`);
const bad = (m)=>{problems.push(m); console.log(`BAD ${m}`);};

function read(p){ return fs.readFileSync(path.join(root,p),'utf8'); }
function walk(dir, exts){
  const out=[]; if(!fs.existsSync(dir)) return out;
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const p=path.join(dir,e.name);
    if(e.isDirectory()) out.push(...walk(p,exts));
    else if(exts.some(x=>p.endsWith(x))) out.push(p);
  }
  return out;
}

const desk = read('packages/i18n/src/messages.ts');
for(const loc of locales){
  const marker = loc==='zh-CN' ? '"zh-CN": {' : `${loc}: {`;
  if(!desk.includes(marker)) bad(`messages.ts missing locale block ${loc}`);
}
ok('desktop/mobile catalogs contain 5 locale blocks');

function extractLocaleBlock(text, locale, after){
  const idx = text.indexOf(after);
  const sub = idx>=0 ? text.slice(idx) : text;
  const marker = locale==='zh-CN' ? '"zh-CN": {' : `${locale}: {`;
  const start = sub.indexOf(marker);
  if(start<0) return '';
  let depth=0, end=start;
  for(let i=start;i<sub.length;i++){
    if(sub[i]=='{') depth++;
    if(sub[i]=='}'){ depth--; if(depth===0){ end=i+1; break; } }
  }
  return sub.slice(start,end);
}

const deskEn = extractLocaleBlock(desk,'en','export const desktopMessages');
const mobileEn = extractLocaleBlock(desk,'en','export const mobileMessages');
function keys(block){
  const ks=[]; const re = /"([^"]+)":/g; let m; while((m=re.exec(block))) ks.push(m[1]); return new Set(ks);
}
const deskKeys = keys(deskEn);
const mobileKeys = keys(mobileEn);
for(const loc of locales){
  const d = keys(extractLocaleBlock(desk,loc,'export const desktopMessages'));
  const m = keys(extractLocaleBlock(desk,loc,'export const mobileMessages'));
  for(const k of deskKeys) if(!d.has(k)) bad(`desktop missing key ${loc}:${k}`);
  for(const k of mobileKeys) if(!m.has(k)) bad(`mobile missing key ${loc}:${k}`);
  const allow = new Set(['Tarjuman','Email','Home','Models','Audio','Contact','API','SDK','FAQ','Roadmap','Community','Changelog','API URL','Documentation','Pause','Local','Cloud','Hybrid','System audio','Audio','Min','min','OK','—','Date','Description','Microphone','Interface','Mode','Offline','Desktop','Runtime','Total','Version','Python','Session']);
  function vals(block){
    const map=new Map(); const re=/"([^"]+)":"((?:\\.|[^"])*)"/g; let m; while((m=re.exec(block))) map.set(m[1],m[2]); return map;
  }
  if(loc!=='en'){
    const dv = vals(extractLocaleBlock(desk,loc,'export const desktopMessages'));
    const ev = vals(deskEn);
    for(const [k,v] of dv){ if(ev.get(k)===v && !allow.has(v) && !k.startsWith('lang.')) bad(`desktop untranslated? ${loc}:${k}=${v}`); }
    const mv = vals(extractLocaleBlock(desk,loc,'export const mobileMessages'));
    const mev = vals(mobileEn);
    for(const [k,v] of mv){ if(mev.get(k)===v && !allow.has(v)) bad(`mobile untranslated? ${loc}:${k}=${v}`); }
  }
}
ok('desktop/mobile key parity checked');

function scanFile(p, patterns){
  const t=read(p).split(/\n/);
  t.forEach((line,i)=>{
    for(const [name,re] of patterns){
      if(re.test(line)) bad(`${name} ${p}:${i+1}:${line.trim().slice(0,160)}`);
    }
  });
}
for(const f of ['apps/desktop/src/App.tsx','apps/desktop/src/components/NotesEditor.tsx','apps/mobile/app/language.tsx','apps/mobile/app/(tabs)/settings.tsx']){
  const patterns=[
    ['hardcoded-toast',/toast\.(success|error)\("([^"]*[A-Za-z][^"]*)"\)/],
    ['hardcoded-placeholder',/placeholder="(?!\.{3}|you@example\.com|••••••••|mobile|https?:|[\d:./-]+$)([A-Z][^"]*[A-Za-z][^"]*)"/],
    ['hardcoded-title',/>((?:No |Loading |Failed |Save |Delete |Create |Sign |Start |Stop |Upload |Recording |Meeting ).{2,})</],
  ];
  scanFile(f,patterns);
}
ok('targeted hardcoded-string scan completed');

const web = read('apps/web/app/content.ts');
for(const key of ['home:', 'downloads:', 'pages:']){
  if(!web.includes(key)) bad(`web content missing section ${key}`);
}
for(const loc of ['en: {','fr: {','ar: {','it: {','"zh-CN": {']){
  if(!web.includes(loc)) bad(`web content missing locale ${loc}`);
}
ok('web content locale sections present');

console.log(`\ntranslation-check: ${problems.length} problem(s)`);
process.exit(problems.length?1:0);
