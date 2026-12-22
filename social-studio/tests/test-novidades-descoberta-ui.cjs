const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.STUDIO_BASE||path.resolve(__dirname,'../..');
const code=path.join(__dirname,'../shared-20261113/novidades-descoberta.js');
const css=fs.readFileSync(path.join(base,'social-studio/shared-20261113/comercial.css'),'utf8');
const rows=Array.from({length:32},(_,i)=>({id:'post-'+i,date:'2026-12-'+String(1+Math.floor(i/2)).padStart(2,'0'),hour:i%2?9:12,minute:15,type:i%2?'Reel':'Carrossel',text:'Dica educativa '+i+'.',reach:i%4?100:null,clicks:i%5?0:null}));
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking']});let count=0;const ok=(b,label)=>{assert(b,label);count++;console.log('ok '+label)};try{
for(const width of [320,390,1280]){
 const page=await browser.newPage({viewport:{width,height:860}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.abort());
 await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:8px;background:#111;color:#fff;font:16px Arial}*{box-sizing:border-box}button{background:#222;color:white;border:1px solid #777;padding:10px;min-height:40px}'+css+'</style><main id="studio-operacao"><div id="mount"></div></main>');
 await page.evaluate(()=>{window.StudioNovidades={register(p){window.plugin=p}}});await page.addScriptTag({path:code});
 await page.evaluate(rows=>{window.rows=rows;window.copied='';window.nav=0;window.notice='';window.ctx={date:'2026-12-22',day:{key:'PREMIUM22'},d:{}};
 window.api={publications:()=>window.rows,publicationSource:()=>({label:'CSV fictício'}),local:()=>({date:'2026-12-22'}),ready:()=>true,role:()=> 'owner',update:(date,patch)=>Object.assign(ctx.d,patch),redraw:()=>window.draw(),toast:t=>window.notice=t,copy:t=>window.copied=t,openResults:()=>window.nav++};window.draw=()=>{const host=document.querySelector('#mount');host.innerHTML=plugin.render(ctx,api);plugin.bind(host,ctx,api)};window.draw()},rows);
 ok((await page.textContent('[data-descoberta]')).includes('30/30'),width+' 30 únicos');
 await page.click('[data-disc=copy]');ok(!(await page.evaluate(()=>window.copied)).includes('PREMIUM22'),width+' copia ideia com código');
 await page.click('[data-disc=save]');ok(await page.locator('[data-disc=save]').isDisabled(),width+' anotação persistida no fixture, não repete');
 ok((await page.evaluate(()=>Object.keys(ctx.d))).join()==='discovery',width+' não modifica roteiro existente');
 await page.click('[data-disc=resultados]');ok(await page.evaluate(()=>nav===1),width+' abre Resultados');
 await page.click('[data-disc=muse]');ok((await page.evaluate(()=>copied)).includes('CSV UTF-8'),width+' copia pedido Muse');
 await page.evaluate(()=>{window.rows=window.rows.slice(0,29);window.draw()});
 ok((await page.textContent('[data-descoberta]')).includes('29/30'),width+' recorte incompleto explícito');
 ok(await page.locator('[data-disc=copy]').count()===0,width+' sem roteiro quando <30');
 ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),width+' sem rolagem horizontal');
 ok(errors.length===0,width+' sem erro JS: '+errors);await page.close();
}
console.log(count+' verificações de interface aprovadas')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
