(function(root){'use strict';
const valid=v=>typeof v==='string'&&/^\d{8}\.\d{2}$/.test(v);
const newer=(latest,current)=>valid(latest)&&valid(current)&&latest>current;
const blocked=({online,visible,ready,pending,dirty,review},manual=false)=>{
 if(!online)return 'Sem internet. Tente de novo quando conectar.';
 if(!visible&&!manual)return 'Aguardando voltar ao Studio.';
 if(!ready||!Number.isSafeInteger(pending))return 'Aguarde a conexão com a equipe.';
 if(pending>0)return 'Aguarde os registros sincronizarem.';
 if(dirty)return 'Conclua o formulário antes de atualizar.';
 if(review&&!manual)return 'Finalize a conferência ou toque em Atualizar Studio.';
 return '';
};
if(typeof module==='object')module.exports={valid,newer,blocked};
if(!root.document)return;
const doc=root.document,current=doc.querySelector('meta[name=studio-release]')?.content;
if(!valid(current))return;
const anchor=doc.getElementById('cloud-status');if(!anchor)return;
const bar=doc.createElement('div');bar.id='studio-update-strip';
bar.innerHTML='<span role="status" aria-live="polite">Conferindo versão…</span><button type="button" id="studio-update-button">↻ Atualizar Studio</button>';
anchor.after(bar);
const status=bar.querySelector('[role=status]'),button=bar.querySelector('button');
const edited=new Set(),field=e=>e instanceof HTMLElement&&e.matches('input:not([type=button]):not([type=submit]), textarea, select, [contenteditable=true]');
for(const event of ['input','change'])doc.addEventListener(event,e=>{if(field(e.target))edited.add(e.target)},true);
function hasDraft(){for(const el of edited)if(!el.isConnected)edited.delete(el);return edited.size>0||field(doc.activeElement)}
function state(){const cloud=root.StudioCloud;return {online:navigator.onLine!==false,visible:doc.visibilityState==='visible',ready:cloud?.ready===true,pending:cloud?.pendingCount,dirty:hasDraft(),review:!!doc.querySelector('#studio-operacao [data-form=publish]')}}
let latest=null,checking=false,leaving=false,lastCheck=0;
const say=t=>{if(status.textContent!==t)status.textContent=t};
function tryReload(manual=false){
 if(leaving)return;
 const needs=newer(latest,current);
 if(!needs&&!manual)return;
 const why=blocked(state(),manual);
 if(why){say((needs?'Nova versão disponível. ':'')+why);return}
 const target=needs?latest:current,key='studio-update-attempt:'+target;
 if(needs&&!manual){
  try{const last=Number(sessionStorage.getItem(key));if(Date.now()-last<90000){say('Nova versão em distribuição. Toque em Atualizar Studio ou aguarde.');return}}catch(e){/* sem armazenamento, não forçar ciclo */}
 }
 try{sessionStorage.setItem(key,String(Date.now()))}catch(e){if(needs&&!manual){say('Nova versão disponível. Toque em Atualizar Studio.');return}}
 leaving=true;say('Atualizando Studio…');button.disabled=true;
 const url=new URL(location.href);url.searchParams.set('v',target);url.searchParams.set('refresh',String(Date.now()));location.replace(url.href);
}
async function check(manual=false,force=false){
 if(leaving||checking)return;
 if(doc.visibilityState!=='visible'&&!manual)return;
 if(!force&&!manual&&Date.now()-lastCheck<15000){tryReload(false);return}
 if(navigator.onLine===false){say('Sem internet. A atualização acontece quando voltar.');return}
 checking=true;lastCheck=Date.now();button.disabled=true;
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8000);
 try{
  const url=new URL('./versao.json',location.href);url.searchParams.set('ts',String(Date.now()));
  const res=await fetch(url.href,{cache:'no-store',credentials:'same-origin',signal:abort.signal});
  if(!res.ok)throw Error('versão indisponível');const body=await res.json();if(!valid(body.release))throw Error('versão inválida');
  if(!latest||body.release>latest)latest=body.release;
  if(newer(latest,current)){say('Nova versão disponível.');tryReload(manual)}
  else if(manual){tryReload(true)}
  else say('Studio atualizado');
 }catch(e){say('Não foi possível conferir a versão. Tente Atualizar Studio.');if(manual)tryReload(true)}
 finally{clearTimeout(timer);checking=false;if(!leaving)button.disabled=false}
}
button.addEventListener('click',()=>check(true,true));
for(const event of ['focus','pageshow','online'])root.addEventListener(event,()=>check(false,true));
doc.addEventListener('visibilitychange',()=>{if(doc.visibilityState==='visible')check(false,true)});
root.setInterval(()=>{if(newer(latest,current))tryReload(false);check(false)},60000);
root.StudioCloud?.subscribe?.(()=>{if(root.StudioCloud.ready){if(newer(latest,current))tryReload(false);else check(false)}});
check(false,true);
})(globalThis);
