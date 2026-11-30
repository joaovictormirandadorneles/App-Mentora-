const fs=require('fs');
const css=fs.readFileSync('assets/css/dm.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
const srcFiles=['dm.html','assets/js/dm.js','assets/js/duvidas.js','assets/js/monitoria-edicao.js','assets/js/monitorias.js','assets/js/notificacoes.js','assets/js/navbar.js'];
const src=srcFiles.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const toks=new Set();
for(const m of css.matchAll(/\.([A-Za-z_][\w-]*)/g))toks.add(m[1]);
for(const m of css.matchAll(/#([A-Za-z_][\w-]*)/g))if(!/^[0-9a-f]{3,8}$/i.test(m[1]))toks.add('#'+m[1]);
for(const t of [...toks].sort()){const n=t.replace('#','');const c=src.split(n).length-1;console.log(c,t)}
