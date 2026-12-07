import fs from "node:fs";
const base = process.env.BASE_URL || "http://127.0.0.1:13600";
const locales = ["en","fr","ar","it","zh-cn"];
const problems=[];
const bad=(m)=>{problems.push(m); console.log("BAD",m);};
const ok=(m)=>console.log("OK",m);

async function get(path){
  const r = await fetch(base+path, {redirect:"manual"});
  const t = await r.text();
  return {status:r.status, text:t, headers:r.headers};
}
for(const l of locales){
  const r = await get(`/${l}`);
  if(r.status!==200) bad(`${l} status ${r.status}`);
  if(!r.text.includes(`lang="${l==="zh-cn"?"zh-CN":l}`) && !r.text.toLowerCase().includes(`lang=\"${l}\"`)) bad(`${l} missing lang attr`);
  if(l==="ar" && !r.text.includes('dir="rtl"')) bad(`ar missing dir=rtl`);
  if(l!=="ar" && !r.text.includes('dir="ltr"')) bad(`${l} missing dir=ltr`);
  const hreflangOk = r.text.includes('hreflang="en"') || r.text.includes('hrefLang="en"');
  const hreflangAr = r.text.includes('hreflang="ar"') || r.text.includes('hrefLang="ar"');
  if(!hreflangOk) bad(`${l} missing hreflang en`);
  if(!hreflangAr) bad(`${l} missing hreflang ar`);
  if(!r.text.includes('rel="canonical"')) bad(`${l} missing canonical`);
  const hasComingSoon = /coming soon|bientôt|قريب|disponibile presto|disponibile a breve|presto disponibile|in arrivo|即将/i.test(r.text);
  if(!hasComingSoon) bad(`${l} missing coming soon marker`);
}
ok('locale routes html checks');
const root = await get('/');
if(root.status<300 || root.status>399) bad(`root redirect status ${root.status}`);
ok('root redirect present');
console.log(`web-i18n-check: ${problems.length} problem(s)`);
process.exit(problems.length?1:0);
