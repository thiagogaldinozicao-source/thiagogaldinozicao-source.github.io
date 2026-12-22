/* Extensões comerciais: memória transitória das fontes já autorizadas; nenhuma nova chamada externa. */
(function(root){'use strict';
const plugins=new Map(),sources=new Map();
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const labels={csv:'Histórico de publicações importado',instagram:'Instagram direto (coleta autorizada)',metricool:'Metricool (última coleta importada)'};
const types=['Post','Carrossel','Reel'];
function typeIG(r){const p=String(r.productType||'').toUpperCase(),t=String(r.type||'').toUpperCase();return p.includes('STOR')||t.includes('STOR')?'Story':p.includes('REEL')||t.includes('REEL')?'Reel':t.includes('CAROUSEL')||p.includes('CAROUSEL')?'Carrossel':'Post'}
function normalize(rows){
 const by=new Map();
 for(const r of rows||[]){if(!r||!types.includes(r.type)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date)))continue;
  const id=String(r.id||r.url||'').slice(0,500);if(!id)continue;
  const rec={id,url:typeof r.url==='string'?r.url:String(r.id||'').startsWith('https://')?String(r.id):'',date:r.date,type:r.type,hour:Number.isInteger(r.hour)?r.hour:null,minute:Number.isInteger(r.minute)?r.minute:null,text:typeof r.text==='string'?r.text.slice(0,1000):'',source:r.source||'',
   ...Object.fromEntries(['views','reach','replies','clicks','comments','shares','saves','nonFollowerReach'].map(k=>[k,num(r[k])]))};
  by.set(id,rec);
 }
 return [...by.values()].sort((a,b)=>b.date.localeCompare(a.date)||(b.hour??-1)-(a.hour??-1)||(b.minute??-1)-(a.minute??-1));
}
function setSource(name,rows,collectedAt){if(!(name in labels))return;sources.set(name,{name,label:labels[name],collectedAt:collectedAt||null,rows:normalize(rows)})}
function snapshot(name,s){
 if(!s||!Array.isArray(s.publications))return;
 if(name==='instagram'){
   const get=(r,key)=>{const m=(r.insights||[]).find(x=>x.name===key);return num(m?.total??(m?.values?.length===1?m.values[0].value:null))};
   const rows=s.publications.flatMap(r=>{const dt=new Date(r.timestamp);if(!Number.isFinite(+dt))return [];const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(dt).map(x=>[x.type,x.value]));const p={date:parts.year+"-"+parts.month+"-"+parts.day,time:parts.hour+":"+parts.minute};
    return [{id:String(r.id||r.url||''),url:r.url,date:p.date,hour:Number(p.time.slice(0,2)),minute:Number(p.time.slice(3)),type:typeIG(r),text:r.text,views:get(r,'views'),reach:get(r,'reach'),replies:get(r,'replies'),comments:get(r,'comments'),shares:get(r,'shares'),saves:get(r,'saved')}];
   });setSource(name,rows,s.collectedAt);
 }else if(name==='metricool')setSource(name,s.publications.map(r=>({...r,id:r.id||r.url})),s.collectedAt);
 if(typeof root.dispatchEvent==='function'&&typeof root.Event==='function')root.dispatchEvent(new root.Event('studio-novidades-fonte'));
}
function chosen(){return [...sources.values()].filter(s=>s.rows.length).sort((a,b)=>b.rows[0].date.localeCompare(a.rows[0].date)||b.rows.length-a.rows.length||String(b.collectedAt||'').localeCompare(String(a.collectedAt||'')))[0]||null}
root.StudioNovidades={
 register(p){if(!p||!p.id||typeof p.render!=='function'||typeof p.bind!=='function')throw Error('Extensão comercial inválida');plugins.set(p.id,p)},
 list:()=>[...plugins.values()],get:id=>plugins.get(id),setSource,snapshot,
 clear(name){if(name)sources.delete(name);else sources.clear()},
 publications:()=>chosen()?.rows.slice()||[],publicationSource:()=>{const c=chosen();return c?{label:c.label,collectedAt:c.collectedAt,count:c.rows.length,latest:c.rows[0].date}:null}
};
})(globalThis);
