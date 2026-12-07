const fs=require('fs'),path=require('path');
const r=(f)=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
let html=r('index.template.html').replace('{{CSS}}',()=>r('style.css')).replace('{{ENGINE}}',()=>r('engine.js')).replace('{{CATALOG}}',()=>r('catalog.js')).replace('{{SHOWERS}}',()=>r('showers.js')).replace('{{APP}}',()=>r('app1.js')+'\n'+r('app2.js'));
let cfg={}; try{cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'));}catch(e){}
html=html.replace('{{DATA_URL}}',()=>cfg.dataUrl||'{{DATA_URL}}');
const seedF=path.join(__dirname,'docs','dati','corpi-minori.json');
if(fs.existsSync(seedF)){ const seed=fs.readFileSync(seedF,'utf8').trim(); JSON.parse(seed); html=html.replace('const SMALL_SEED = null;',()=>'const SMALL_SEED = '+seed+';'); }
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
['sw.js','manifest.webmanifest'].forEach(f=>fs.copyFileSync('src/'+f,'dist/'+f));
fs.mkdirSync('docs',{recursive:true}); fs.copyFileSync('dist/index.html','docs/index.html'); fs.readdirSync('dist').filter(f=>f!=='index.html').forEach(f=>fs.copyFileSync('dist/'+f,'docs/'+f)); fs.writeFileSync('docs/.nojekyll','');
console.log('dist/index.html',(html.length/1024).toFixed(0)+' KB');
