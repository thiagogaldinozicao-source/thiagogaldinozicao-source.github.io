const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const css=fs.readFileSync(__dirname+'/../shared-20261113/comercial.css','utf8');
const base=fs.readFileSync(__dirname+'/../index.html','utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
const js=fs.readFileSync(__dirname+'/../shared-20261113/novidades-radar.js','utf8');
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;console.log('OK '+m)};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
 for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.abort());
 await page.setContent('<style>'+base+css+'</style><div id="studio-operacao"><div class="so-layout" id="parent"></div></div>');
 await page.evaluate(()=>{
  window.StudioComercial={local:()=>({date:'2026-12-22',time:'09:05'})};window.StudioNovidades={register(p){window.radarPlugin=p}};window.data={stock:[{id:'fixture'}],done:{test:true}};window.events={parentSubmit:0,parentClick:0,toast:'',copy:'',writes:0};
  document.querySelector('#parent').addEventListener('submit',()=>events.parentSubmit++);document.querySelector('#parent').addEventListener('click',()=>events.parentClick++);
  window.day='2026-12-22';window.isReady=true;
  window.draw=()=>{const parent=document.querySelector('#parent');parent.replaceChildren();const ctx={date:day,d:data,day:{key:'PREMIUM22'}};const el=document.createElement('section');el.innerHTML=radarPlugin.render(ctx);parent.append(el);radarPlugin.bind(el,ctx,{entry:()=>data,local:()=>StudioComercial.local(),ready:()=>isReady,role:()=> 'editor',update:(date,fields)=>{if(date!=='2026-12-22')throw Error('wrong day');data={...data,...fields};events.writes++},redraw:draw,toast:v=>events.toast=v,copy:v=>events.copy=v})};
 });
 await page.addScriptTag({content:js});await page.evaluate(()=>draw());
 ok(await page.getByText('Nenhuma referência registrada.').isVisible(),width+' começa sem inventar trends');
 await page.getByText('Adicionar referência manual',{exact:true}).click();
 const mf=page.locator('[data-radar-form=manual]');
 await mf.locator('[name=url]').fill('https://www.instagram.com/reel/FICTICIO1/?igsh=tracking');
 await mf.locator('[name=brand]').selectOption('iPhone');
 await mf.locator('[name=format]').selectOption('Demonstração');
 await mf.locator('[name=hook]').fill('Pergunta sobre a câmera');
 await mf.locator('[name=views]').fill('120');
 await mf.locator('[name=checked]').check();
 await mf.getByText('Salvar referência',{exact:true}).click();
 await page.waitForFunction(()=>data.radar?.items.length===1);
 ok(await page.evaluate(()=>data.stock[0].id==='fixture'&&data.done.test&&data.radar.items[0].views===120),width+' salva apenas radar preservando demais dados');
 ok(await page.locator('a[target=_blank]').getAttribute('href')==='https://www.instagram.com/reel/FICTICIO1/',width+' link original seguro');
 await page.getByText('Importar ideias do Muse',{exact:true}).click();
 await page.getByText('Copiar prompt para o Muse',{exact:true}).click();
 ok(await page.evaluate(()=>events.copy.includes('não invente fontes')),width+' prompt copiado');
 await page.locator('[data-radar-form=import] textarea').fill(JSON.stringify([{url:'https://www.tiktok.com/@ficticio/video/123456',date:'2026-12-22',brand:'POCO',format:'Comparação',hook:'Teste de leitura',views:2000}]));
 await page.getByText('Importar como sugestões',{exact:true}).click();
 await page.waitForFunction(()=>data.radar?.items.length===2);
 ok(await page.locator('[data-radar-action=choose][data-i="1"]').isDisabled(),width+' Muse não libera escolha antes de conferir');
 ok(await page.locator('.so-days li').first().getByText('iPhone · Demonstração').isVisible(),width+' sugestão não conferida fica abaixo da observada');
 const verify=page.locator('[data-radar-form=verify][data-i="1"]');
 await verify.locator('[name=views]').fill('300');
 await verify.locator('[name=checked]').check();
 await verify.getByText('Confirmar observação',{exact:true}).click();
 await page.waitForFunction(()=>data.radar.items[1].verified);
 ok(await page.locator('.so-days li').first().getByText('POCO · Comparação').isVisible(),width+' ranking usa visualizações conferidas');
 await page.locator('[data-radar-action=choose][data-i="1"]').click();
 ok(await page.getByText('Roteiro adaptado · POCO',{exact:true}).isVisible(),width+' roteiro após escolha');
 await page.getByText('Copiar roteiro',{exact:true}).click();
 ok(await page.evaluate(()=>!events.copy.includes('PREMIUM22')&&events.copy.includes('Teste de leitura')),width+' roteiro adaptado usa contexto e referência');
 ok(await page.evaluate(()=>events.parentSubmit===0),width+' não intercepta formulário comercial anterior');
 ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' sem overflow horizontal');
 await page.evaluate(()=>window.day='2026-12-21');await page.evaluate(()=>draw());
 ok(await page.getByText('Registro de outra data:',{exact:false}).isVisible()&&await page.locator('[data-radar-form]').count()===0,width+' consulta histórica sem edição');
 ok(errors.length===0,width+' nenhum erro JavaScript');
 await page.close();
 }
 }finally{await browser.close()}
 console.log(checks+' verificações UI OK');
})().catch(e=>{console.error(e);process.exitCode=1})
