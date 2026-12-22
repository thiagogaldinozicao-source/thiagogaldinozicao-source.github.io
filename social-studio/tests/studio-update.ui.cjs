// Testa o ponto de entrada real do Studio, com cloud em memória e rede externa bloqueada.
// Com PLAYWRIGHT_MODULE e CHROME apontados para dependências instaladas localmente.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=path.resolve(__dirname,'..');
const analytics={schema:2,timezone:'America/Sao_Paulo',lastImport:'2026-12-22T11:00:00Z',records:Array.from({length:30},(_,i)=>({id:'https://www.instagram.com/p/FIXTURE_'+i+'/',date:'2026-12-'+String(21-Math.floor(i/3)).padStart(2,'0'),hour:10+i%3,minute:0,type:i%3?'Reel':'Carrossel',text:'Escolher um celular pelo uso '+(i%2?'em Itaú de Minas, mande uma mensagem no WhatsApp.':'compare uma tarefa.'),views:100+i,reach:80,impressions:null,likes:0,comments:0,shares:0,saves:1,replies:null,clicks:null,interactions:1,source:'fixture.csv'}))};
const mock=`
 window.__qaRole='owner';window.__qaPerson='Thiago';window.STUDIO_HORIZON_RELEASE=true; window.__qaReady=true;window.__qaWrites=0;
 state=StudioShared.emptyState();state.notes['2026-12-22']='Nota legada fictícia';
 const callbacks=[];const sample=${JSON.stringify(analytics)};
 save=function(){StudioShared.flatten(state);window.__qaWrites++};
 window.StudioCloud={get ready(){return window.__qaReady},get role(){return window.__qaRole},get person(){return window.__qaPerson},authReady:true,get pendingCount(){return window.__qaPending||0},records:new Map(),subscribe(fn){callbacks.push(fn);fn(sample);return()=>{}},plan(){return {add:[],same:[],conflicts:[]}},snapshot(){return {state,analytics:sample}},migrateLegacy(){return Promise.resolve({})}};
 document.body.dataset.cloudLocked='false';window.__qaNotify=()=>callbacks.forEach(f=>f(sample));`;

(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-background-networking']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});page.setDefaultTimeout(10000);let remote='20261222.05',serve='20261222.05',versions=0,errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());if(url.hostname!=='studio.test'||!url.pathname.startsWith('/social-studio/'))return route.abort();
  const r=url.pathname.slice('/social-studio/'.length)||'index.html';
  if(r==='versao.json'){versions++;return route.fulfill({contentType:'application/json',body:JSON.stringify({release:remote})})}
  if(r==='shared-20261113/cloud-runtime.js')return route.fulfill({contentType:'application/javascript',body:mock});
  if(['shared-20261113/store-login.js','shared-20261113/auto-migration.js','shared-20261113/metricool-insights.js','shared-20261113/instagram-insights.js'].includes(r))return route.fulfill({contentType:'application/javascript',body:'/* isolated fixture */'});
  const f=path.resolve(root,r);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.abort();
  const ext=path.extname(f);return route.fulfill({body:r==='index.html'?fs.readFileSync(f,'utf8').replace('name="studio-release" content="20261222.05"','name="studio-release" content="'+serve+'"'):fs.readFileSync(f),contentType:{'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'}[ext]||'text/plain'});
 });
 await page.goto('http://studio.test/social-studio/');await page.getByRole('button',{name:'Atualizar Studio'}).waitFor();
 await page.locator('#studio-update-strip [role=status]').getByText('Studio atualizado',{exact:true}).waitFor();assert(versions>0);
 remote='20261222.06';serve='20261222.06';
 await page.evaluate(()=>{window.__qaPending=1;window.dispatchEvent(new Event('focus'))});
 await page.getByText('Nova versão disponível. Aguarde os registros sincronizarem.').waitFor();assert(!page.url().includes('v='));
 await page.getByRole('button',{name:'Atualizar Studio'}).click();await page.getByText('Nova versão disponível. Aguarde os registros sincronizarem.').waitFor();assert(!page.url().includes('v='));
 // When data is synchronized, a focus event applies the newer build exactly once.
 await page.evaluate(()=>{window.__qaPending=0;window.dispatchEvent(new Event('focus'))});
 await page.waitForURL(/v=20261222\.06/);await page.getByText('Studio atualizado',{exact:true}).waitFor();assert.equal(await page.locator('meta[name=studio-release]').getAttribute('content'),'20261222.06');
 // Dirty entry prevents an automatic or manual reload.
 await page.locator('.so-tabs [data-so=gestao]').click();await page.locator('[data-so=gestao-dados]').click();
 await page.locator('[data-form=gestao-aggregate] textarea').fill('rascunho');
 remote='20261222.07';serve='20261222.07';await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await page.getByText('Nova versão disponível. Conclua o formulário antes de atualizar.').waitFor();assert(page.url().includes('v=20261222.06'));
 await page.getByRole('button',{name:'Atualizar Studio'}).click();await page.getByText('Nova versão disponível. Conclua o formulário antes de atualizar.').waitFor();assert(page.url().includes('v=20261222.06'));
 await page.locator('.so-tabs [data-so=agora]').click();await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await page.waitForURL(/v=20261222\.07/);await page.getByText('Studio atualizado',{exact:true}).waitFor();
 assert(!errors.length,errors.join(','));console.log('Atualização real: versão nova, pendência, rascunho, botão manual e recarga segura OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
