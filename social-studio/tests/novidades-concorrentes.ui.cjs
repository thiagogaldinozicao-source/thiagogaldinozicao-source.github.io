const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const dir=path.resolve(__dirname,'../shared-20261113');
const base=path.resolve(__dirname,'../shared-20261113');
const scripts=['comercial-model.js','novidades-concorrentes.js'].map(x=>fs.readFileSync(path.join(dir,x),'utf8'));
const css=fs.readFileSync(path.join(base,'comercial.css'),'utf8');
const browserPath=process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const setup=`let plugin,ready=true,date='2026-12-22',writes=0,blocked=false;
const data={'2026-12-21':{competitors:[{vendor:'Loja Fictícia',brand:'iPhone',model:'iPhone 17',gb:256,color:'Azul',condition:'Novo lacrado',payment:'Pix',installments:1,cents:600000,source:'',at:1}]},'2026-12-22':{stock:[{model:'Realme C71',qty:2}],done:{principal:{at:1}},report:{vendas:1}}};
window.StudioNovidades={register(x){plugin=x}};
const api={dates:()=>Object.keys(data),entry:d=>data[d]??{},local:()=>({date:'2026-12-22',time:'09:00'}),ready:()=>ready,role:()=> 'editor',update(d,f){if(blocked)throw Error('Anotação inválida ou maior que 4.000 caracteres');writes++;data[d]={...data[d],...f}},redraw:draw,toast(s){document.querySelector('#toast').textContent=s}};
function draw(){const el=document.querySelector('#plugin');const ctx={date,d:api.entry(date)};el.innerHTML=plugin.render(ctx,api);plugin.bind(el,ctx,api)};
`;
(async()=>{let n=0;const ok=(label,test)=>{assert.ok(test,label);console.log('OK '+label);n++};const browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--no-sandbox','--disable-background-networking']});
try {
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
 const p=await browser.newPage({viewport});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.abort());
 await p.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+' body{margin:0;padding:8px} input,select{max-width:100%;box-sizing:border-box} </style><main id="plugin"></main><p id="toast"></p>');
 await p.addScriptTag({content:setup});for(const script of scripts)await p.addScriptTag({content:script});await p.evaluate(()=>draw());
 const loc=n=>p.locator('[name="'+n+'"]');
 const fill=async(price='5800',payment='Pix')=>{await loc('vendor').fill('Loja Fictícia');await loc('brand').selectOption('iPhone');await loc('model').fill('iPhone 17');await loc('gb').fill('256');await loc('color').fill('Azul');await loc('condition').selectOption('Novo lacrado');await loc('payment').selectOption(payment);await loc('price').fill(price)};
 await fill();await p.getByText('Registrar preço observado',{exact:true}).click();ok(viewport.width+' confirmação obrigatória',await p.evaluate(()=>writes===0));
 await loc('observed').check();await p.getByText('Registrar preço observado',{exact:true}).click();
 ok(viewport.width+' grava somente concorrentes e preserva estoque/report/done',await p.evaluate(()=>writes===1&&data[date].stock[0].qty===2&&data[date].report.vendas===1&&data[date].done.principal.at===1));
 ok(viewport.width+' queda visível com preço anterior',await p.locator('#plugin').textContent().then(x=>x.includes('Preço observado caiu')&&x.includes('mudança(s)')));
 await fill('5900','Cartão parcelado');ok(viewport.width+' campo parcelas aparece',await loc('installments').isVisible()&&await loc('installments').isEnabled());
 await loc('installments').fill('10');await loc('observed').check();await p.getByText('Registrar preço observado',{exact:true}).click();ok(viewport.width+' não compara Pix com parcelado',await p.getByText('Primeira observação comparável.').count()>=1);
 await fill('5700');await loc('observed').check();await p.evaluate(()=>blocked=true);await p.getByText('Registrar preço observado',{exact:true}).click();
 ok(viewport.width+' limite 4k conserva dados e exibe mensagem',await p.evaluate(()=>writes===2&&data[date].competitors.length===2)&&await p.locator('[data-comp-message]').textContent().then(s=>s.includes('4.000')));
 await p.evaluate(()=>blocked=false);await p.getByText('Registrar preço observado',{exact:true}).click();ok(viewport.width+' três registros e formulário bloqueado',await p.evaluate(()=>writes===3&&data[date].competitors.length===3)&&await p.getByText('Registrar preço observado',{exact:true}).isDisabled());
 ok(viewport.width+' sem rolagem horizontal',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>{date='2026-12-23';draw()});ok(viewport.width+' data futura bloqueada',await p.getByText('Registrar preço observado',{exact:true}).isDisabled());
 await p.evaluate(()=>{date='2026-12-20';ready=false;draw()});ok(viewport.width+' conexão ausente bloqueia envio',await p.getByText('Registrar preço observado',{exact:true}).isDisabled());
 ok(viewport.width+' zero erros JS',errors.length===0);await p.close();
 }
 console.log(n+' verificações UI');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
