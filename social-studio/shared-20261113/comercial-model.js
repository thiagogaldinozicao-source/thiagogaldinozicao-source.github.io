(function(root){'use strict';
const brands=['iPhone','Xiaomi','Redmi','POCO','Realme'];
const blocked=/\b(?:iptv|tv(?:\s*box)?|televis(?:ão|ao)|fire\s*stick|smart\s*tv|tablet|ipad|acess[oó]rios?|carregador|cabo|fone|capinha|pel[ií]cula|relogio|watch|roteador|monitor|imei|serial|cpf|rg|cnpj|documento|senh[aá])\b/i;
const dirty=/[\r\n]|\b(?:observa[cç][aã]o interna|nota interna|conferir|a confirmar|validar|pendente|rascunho|intern[ao])\b|\b\d{11,}\b/i;
const models={iPhone:/^iphone\s+\d{1,2}[a-z]?(?:\s+(?:pro|max|plus|mini|air|se))*$/i,Xiaomi:/^(?:xiaomi\s+)?(?:mi\s+)?(?:\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|lite|t|5g|4g))*|mix\s+(?:fold|flip)\s*\d{0,2})$/i,Redmi:/^(?:xiaomi\s+)?redmi\s+(?:(?:note|k|a)\s*)?\d{1,2}[a-z]?(?:\s+(?:pro\+?|plus|max|turbo|5g|4g))*$/i,POCO:/^(?:xiaomi\s+)?poco\s+[cfmx]\s*\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|plus|5g|4g))*$/i,Realme:/^realme\s+(?:(?:note|narzo|gt|c)\s*)?\d{1,2}[a-z]?(?:\s+(?:ultra|pro\+?|plus|max|lite|5g|4g|turbo))*$/i};
const campaigns={iPhone:['Quanto vale seu usado na troca pelo iPhone 18 Pro Max?','Compare uma tarefa do dia com o aparelho atual.'],Xiaomi:['Qual Xiaomi combina com seu uso?','Demonstre leitura, digitação ou câmera nas mesmas condições.'],Redmi:['Qual Redmi resolve o básico pra você?','Mostre leitura e mensagens usando dados fictícios.'],POCO:['POCO é só pra quem joga?','Compare duas tarefas reais, sem prometer desempenho.'],Realme:['Qual Realme faz sentido como presente?','Demonstre o uso com as mesmas tarefas, sem prometer recursos.']};
const formats={'Carrossel':'Capa com pergunta → dor → comparação lado a lado → condição e garantia ou troca só se confirmadas → convite para conversar.',
'Reel':'7–15 s · gancho → uma prova ou dica visual → convite para conversar. Reaproveite nos Stories.',
'Stories':'6 frames · enquete → aparelho conferido → demonstração → objeção → CTA único → lembrete do convite.',
'Vídeo':'Gancho curto → cena humana → agradecimento, sem prometer expediente.',
'Reel reaproveitado':'Reveja o Reel escolhido → retire valores e condições antigas → reaproveite a prova visual → convite do plantão.',
'Natal':'Mensagem opcional de agradecimento. Sem oferta, sem cobrança, sem CTA comercial.'};
const fixed={
'2026-12-22':['Carrossel','Decisão premium','PREMIUM22','iPhone'],
'2026-12-23':['Reel','Presente sem adivinhar','PRESENTE23','Xiaomi'],
'2026-12-24':['Vídeo','Véspera humana','VESPERA24','Redmi'],
'2026-12-25':['Natal','Natal: agradecimento sem oferta','','iPhone'],
'2026-12-26':['Reel','Estoque parado: prova visual','PARADO26','POCO'],
'2026-12-27':['Reel reaproveitado','Plantão: reaproveitar o melhor Reel seguro','JANEIRO27','Realme'],
'2026-12-28':['Carrossel','Troca: como decidir se vale','TROCA28','iPhone']};
const prefix='\n[[STUDIO_OPERACAO_V1 ',suffix=' ]]';
const clean=x=>String(x??'').trim();
const nowParts=(date=new Date())=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]));
function local(date=new Date()){const p=nowParts(date);return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute}}
function unpack(value,legacy) {const a=legacy.split(value);const i=a.text.lastIndexOf(prefix);if(i<0||!a.text.endsWith(suffix))return {...a,data:{}};try{const d=JSON.parse(a.text.slice(i+prefix.length,-suffix.length));if(d.v===1)return {pin:a.pin,text:a.text.slice(0,i),data:d};}catch{}return {...a,data:{}}}
function pack(value,patch,legacy){const a=unpack(value,legacy);return legacy.join(a.text+prefix+JSON.stringify({...a.data,...patch,v:1})+suffix,a.pin)}
function validModel(brand,model){const s=clean(model);return brands.includes(brand)&&!!s&&!blocked.test(s)&&!dirty.test(s)&&models[brand].test(s)}
function noInternal(text){return !blocked.test(clean(text))&&!dirty.test(clean(text))}
function code(label,date){return label+date.slice(-2)}
const editorial={
 '2026-12-22':{theme:'Carrossel premium: decidir pelo uso', prompts:['Quanto vale seu usado no 18 Pro Max?','Compare a mesma tarefa em duas opções premium, sem prometer vantagem.','Responda quando faz sentido pagar a diferença.','Recapitule a comparação premium.']},
 '2026-12-23':{prompts:['Enquete de presente: pra quem é o celular?','Mostre uma tarefa que a pessoa presenteada usa de verdade.','Responda se precisa comprar o mais caro para acertar.','Lembre a dica para escolher o presente.']},
 '2026-12-24':{theme:'Bastidor de véspera com a equipe',human:true,prompts:['Bastidor da véspera: enquete com a equipe','Grave a equipe preparando a loja e agradecendo, sem mostrar clientes ou documentos.','Corte curto: um cuidado da equipe na hora de demonstrar um celular.','Feche a véspera com um agradecimento da equipe.']},
 '2026-12-26':{theme:'Reel de giro: 3 aparelhos parados',count:3,prompts:['Enquete do giro: qual uso você quer comparar em 3 celulares?','Mostre três aparelhos distintos, com a mesma tarefa em cada um, só se os três foram conferidos.','Responda uma objeção sobre a escolha entre três celulares.','Recapitule a prova dos três usos, sem inventar disponibilidade.']},
 '2026-12-28':{prompts:['Enquete da troca: o que faria você trocar seu celular?','Compare manter o celular atual com mudar de aparelho, sem prometer avaliação.','Responda o que pesa numa avaliação de troca.','Lembre os critérios antes de pedir uma avaliação.']}
};
const oldFrameSets=[['1','enquete'],['2–3','demonstração e prova'],['4–5','objeção e CTA'],['6','lembrete da conversa']];
const frameSets=[['1–2','fala + enquete'],['3–4','prova real + foto'],['5','bastidor ou votação'],['6','lembrete da conversa']];
const topics=['iPhone 18 Pro Max pelo uso','Comparar com seminovo','Condição e garantia','Bateria e uso diário','Bastidor da loja','Troca e orçamento'];
function daysISO(a,b){if(!a||!b)return [];const out=[];for(let t=Date.parse(a+'T12:00:00Z'),end=Date.parse(b+'T12:00:00Z');t<=end;t+=86400000)out.push(new Date(t).toISOString().slice(0,10));return out}
function weekDates(date){const dt=new Date(date+'T12:00:00Z'),dow=(dt.getUTCDay()+6)%7;dt.setUTCDate(dt.getUTCDate()-dow);const start=dt.toISOString().slice(0,10);dt.setUTCDate(dt.getUTCDate()+6);return daysISO(start,dt.toISOString().slice(0,10))}
function batchDays(date,historyStart='2026-12-22'){
 const w=weekDates(date),i=w.indexOf(date),from=i<3?0:3,to=i<3?2:5;
 return w.slice(from,to+1).filter(x=>x>=historyStart);
}
function schedule(date,strong=true,slot,plan){
 const dow=new Date(date+'T12:00:00Z').getUTCDay(), f=fixed[date], e=editorial[date],modern=date>='2026-12-22',future=date>='2027-01-01';
 const codeFuture='MAX'+date.slice(2).replace(/-/g,'');
 const base=f||[dow===0?'Reel reaproveitado':dow===1||dow===4?'Carrossel':strong&&(dow===2||dow===6)?'Reel':'Stories',future?topics[Number(date.slice(-2))%topics.length]:'Escolha pelo uso',future?codeFuture:code('CELULAR',date),modern?'iPhone':brands[(Number(date.slice(-2))-1)%5]];
 const [plannedFormat,baseTheme,key,brand]=base, theme=modern&&topics.includes(plan?.topic)?plan.topic:e?.theme||baseTheme;
 const off=modern&&(date==='2027-01-01'||plan?.pace==='pausa'||(future&&dow===0));
 const carrossel=modern&&!off&&((!!f&&plannedFormat==='Carrossel')||(future&&dow===1));
 const format=off?'Pausa':!modern||plannedFormat==='Natal'||dow===0?plannedFormat:carrossel?'Carrossel':dow===6&&!f?'Stories':'Reel';
 const special=off||format==='Natal'||dow===0;
 const prompts=e?.prompts||['Enquete: '+theme,campaigns[brand][1],'Responda uma objeção sobre '+theme.toLowerCase()+'.','Resuma '+theme.toLowerCase()+' e convide a conversar.'];
 const fs=modern?frameSets:oldFrameSets;
 const story=(id,time,title,person,i)=>({id,time,title,person,format:'Stories',key,frame:fs[i],storyCount:modern?[2,2,1,1][i]:[1,2,2,1][i],prompt:prompts[i]});
 const mainTime=(modern?['10:00','11:00','12:00']:['10:00','11:00','18:00']).includes(slot)?slot:'11:00';
 const ownerDay=date==='2026-12-24'||date==='2026-12-31'||future&&dow===3;
 const blocks=special?[{id:'principal',time:dow===0?'12:00':'11:00',title:off?'Descanso · conteúdo opcional':theme,person:off?'Equipe · sem obrigação':dow===0?'Sabrina · plantão online até 18h':'Publicação pré-programada · opcional',format:off?'Pausa':format,key:off?'':key,storyCount:0}]:[
 story('enquete','09:00',prompts[0],'Isis',0),
 {...story('principal',mainTime,theme,ownerDay?'Isis + Thiago (combine antes); Karina apoia':'Isis (Karina se combinado)',1),format,storyTime:mainTime},
 ...(carrossel?[{id:'reel',time:mainTime,title:'Reel curto do dia · '+theme,person:'Isis',format:'Reel',key,frame:['3–4','reaproveitar o Reel nos Stories'],storyCount:0,prompt:'Use um dos clipes do lote. Faça um convite limpo, sem código na publicação.'}]:[]),
 story('prova','14:00',date==='2026-12-24'?'Bastidor da equipe: cuidado na demonstração':theme+' · prova e objeção','Isis ou Karina',2),
 story('fecho',dow===6&&modern?'14:45':'16:00',date==='2026-12-24'?'Agradecimento da equipe':theme+' · lembrete','Isis',3)];
 return {format,theme,key:off?'':key,brand,dow,special,off,blocks,noOffer:!!e?.human||off||plan?.topic==='Bastidor da loja',unitCount:e?.count||1};
}
function applyMode(day,d){
 if(day.special)return day;
 const original=day.blocks,done=d.done||{},quick=d.quickMode===true,bonus=d.bonus===true;
 if(quick){
  const published=original.filter(b=>done[b.id]),publishedStories=published.reduce((n,b)=>n+(Number.isInteger(done[b.id]?.storyCount)?done[b.id].storyCount:b.storyCount||0),0);
  let remaining=Math.max(0,3-publishedStories);
  const small=original.filter(b=>['enquete','principal','prova','fecho'].includes(b.id)&&!done[b.id]).filter(b=>b.id!=='principal');
  const rest=small.slice(0,remaining).map(b=>({...b,format:'Stories',frame:['1','reaproveite uma foto, enquete ou vídeo'],storyCount:1,storyTime:undefined,quick:true,prompt:'Use o material já pronto e a interação escolhida.'}));
  return {...day,quick:true,blocks:[...published,...rest],storyTarget:3};
 }
 const extra=bonus?[{id:'bonus',time:day.dow===6?'14:50':'16:00',title:'Bônus opcional · interação e lembrete',person:'Isis',format:'Stories',key:day.key,frame:['7–8','foto ou vídeo reaproveitado e votação'],storyCount:2,prompt:'Só se houver tempo. Use material pronto, sem gravar novamente.'}]:[];
 return {...day,blocks:[...original,...extra],storyTarget:bonus?8:6};
}
const checkStart='08:00',checkEnd='08:45';
function inWindow(time){return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)&&time>=checkStart&&time<=checkEnd}
function physical(unit,date){return !!unit&&validModel(unit.brand,unit.model)&&unit.qty>0&&unit.checkedDate===date&&inWindow(unit.checkedTime)}
function publicPrice(unit,date){return physical(unit,date)&&Number.isFinite(unit.price)&&unit.price>0&&unit.valid>=date&&unit.priceChecked?unit.price:null}
function inventory(data,date){const latest=new Map();for(const d of data||[])for(const x of (Array.isArray(d?.stock)?d.stock:[]))if(x&&typeof x.id==='string'&&x.added<=date&&validModel(x.brand,x.model))latest.set(x.id,x);return [...latest.values()].filter(x=>x.qty>0).sort((a,b)=>Number(physical(b,date))-Number(physical(a,date))||(Number(b.priority)||0)-(Number(a.priority)||0)||String(a.since||'').localeCompare(String(b.since||''))||String(a.model).localeCompare(String(b.model)))}
function days(since,date){return Math.max(0,Math.floor((Date.parse(date)-Date.parse(since))/86400000))}
// Ranking de giro: só unidades do dia com preço fisicamente confirmado e válido.
function rank(stock,date,today=local().date){
 if(date!==today)return [];
 const groups=new Map(), seen=new Set();
 const norm=x=>String(x).trim().toLowerCase().replace(/\s+/g,' ').replace(/^xiaomi (redmi|poco) /,'$1 ');
 for(const u of stock||[]){
  if(!u?.id||seen.has(u.id)||!physical(u,date)||publicPrice(u,date)===null||u.priceChecked!==true||!/^\d{4}-\d{2}-\d{2}$/.test(u.valid||'')||!Number.isFinite(Date.parse(u.valid))||!Number.isSafeInteger(u.qty)||u.qty<1||!/^\d{4}-\d{2}-\d{2}$/.test(u.since||'')||!Number.isFinite(Date.parse(u.since))||u.since>date)continue;
  seen.add(u.id);const key=norm(u.model),g=groups.get(key)||{key,units:[],qty:0};
  g.units.push(u);g.qty+=u.qty;groups.set(key,g);
 }
 const family=u=>['Xiaomi','Redmi','POCO'].includes(u.brand);
 const unitScore=u=>Math.min(days(u.since,date),180)*2+Math.min(u.qty,50)*4+(u.condition==='Novo lacrado'?45:0)+(family(u)?22:0);
 return [...groups.values()].map(g=>{
  g.units.sort((a,b)=>unitScore(b)-unitScore(a)||String(a.id).localeCompare(String(b.id)));
  const unit=g.units[0],age=days(unit.since,date);
  return {...g,unit,age,score:Math.min(age,180)*2+Math.min(g.qty,80)*5+(unit.condition==='Novo lacrado'?55:0)+(family(unit)?25:0)+Math.min(3,Number(unit.priority)||0),
   reason:g.qty+' un. · '+age+' dias · '+(unit.condition==='Novo lacrado'?'lacrado':String(unit.condition||'condição não informada').toLowerCase())};
 }).sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key));
}
function signature(p,block){const src=JSON.stringify([block?.id,block?.format,block?.frame,block?.storyCount,!!block?.quick,p?.mode,p?.caption,p?.speech,p?.units?.map(u=>[u.id,u.qty,u.price,u.valid,u.checkedDate,u.checkedTime,u.condition])]);let h=2166136261;for(let i=0;i<src.length;i++)h=Math.imul(h^src.charCodeAt(i),16777619);return (h>>>0).toString(36)}
function batchPlan(date,day,ranked){
 if(day.special||day.noOffer||!day.key)return null;
 const u=ranked[0]?.unit||null,n=u?.model||'um celular',code=day.key,cta='Me chama no WhatsApp.'
 const base=u?'Mesma unidade conferida, na bancada, vídeo vertical.':'Sem mostrar estoque ou preço: bancada e celular de demonstração, sem dados pessoais.';
 return {key:signature({mode:u?'produto':'educativo',caption:code,units:u?[u]:[]},{id:'lote'}),unit:u,base,code,clips:[
  {title:'Gancho de uso',interaction:'Enquete: Quero avaliar / Só curiosidade',scene:'Mostre a mão segurando o celular; corte para o rosto.',speech:'Quanto vale seu usado no 18 Pro Max? Quer uma avaliação? '+cta},
  {title:'Demonstração',interaction:'Votação: Trocar meu usado / Comprar direto',scene:u?'Mostre frente e laterais deste '+n+' sem dados pessoais; bateria só se medida.':'Explique os critérios da avaliação sem citar modelo disponível.',speech:'Na avaliação do usado, conferimos conservação e funcionamento. Cada aparelho é avaliado. '+cta},
  {title:'Objeção + convite',interaction:'Caixinha: o que falta saber antes de trocar?',scene:'Mesmo cenário, rosto em close e celular desfocado.',speech:'Quer descobrir quanto falta para trocar? A gente avalia com você. '+cta}
 ]};
}
function tier(u){
 const m=String(u.model||'').trim().toLowerCase().replace(/\s+/g,' ');
 if(u.brand==='iPhone'&&m==='iphone 18 pro max')return 0;
 if(u.brand==='iPhone'&&u.condition==='Seminovo'&&/^iphone (?:14 pro max|15 pro(?: max)?)$/.test(m))return 1;
 if(u.brand==='iPhone'&&u.condition==='Seminovo'&&/^iphone (?:11|12|13|14|15)(?:\s|$)/.test(m))return 2;
 return 3;
}
function editorialRank(ranked){
 // A prioridade comercial do dono vem primeiro; quantidade, idade e lacrado decidem dentro dela.
 return ranked.map(g=>{const best=g.units.slice().sort((a,b)=>tier(a)-tier(b))[0];return best===g.unit?g:{...g,unit:best,age:days(best.since,best.checkedDate),reason:g.qty+' un. · '+days(best.since,best.checkedDate)+' dias · '+(best.condition==='Novo lacrado'?'lacrado':best.condition.toLowerCase())}}).sort((a,b)=>tier(a.unit)-tier(b.unit)||b.score-a.score||a.key.localeCompare(b.key));
}
const interactions=[
 {id:'trade',label:'Enquete da troca',prompt:'Quanto vale seu usado no 18 Pro Max?',scene:'Enquete: Quero avaliar / Só curiosidade. Convide a equipe a avaliar; não prometa valor.'},
 {id:'poll',label:'Enquete',prompt:'Você prefere dar seu usado na troca ou comprar direto?',scene:'Enquete: Quero trocar / Comprar direto.'},
 {id:'question',label:'Caixinha',prompt:'Quanto falta para você conseguir trocar pelo 18 Pro Max?',scene:'Use uma caixinha; responda em privado para avaliar o usado.'},
 {id:'choice',label:'Qual você escolheria?',prompt:'Você prefere começar avaliando seu usado ou comparando um seminovo?',scene:'Votação: Avaliar meu usado / Ver seminovo.'},
 {id:'quiz',label:'Quiz',prompt:'O que a gente precisa conferir antes de avaliar seu usado?',scene:'Quiz: condição real / só a cor. Resposta: condição real.'},
 {id:'behind',label:'Bastidor + votação',prompt:'Quer ver como preparamos o celular? Caixa ou demonstração?',scene:'Mostre a bancada e faça a votação, sem dados pessoais.'}
];
function interactionChoices(date,day,block,now=local()){
 if(day.off||day.special&&day.format==='Natal')return [];
 if(day.noOffer)return [interactions.at(-1),interactions[2]];
 const offset=(Number(date.slice(-2))+['enquete','principal','reel','prova','fecho'].indexOf(block.id)+5)%4;
 const opts=[interactions[0],interactions[1+offset],interactions[1+(offset+1)%4]];
 const principal=day.blocks.find(b=>b.id==='principal');
 if(block.id==='enquete'&&now.date===date&&principal?.time>now.time)opts[2]={id:'countdown',label:'Contagem regressiva',prompt:'Quer receber um lembrete do nosso próximo vídeo?',scene:'Confirme com a equipe o horário '+principal.time+' e só então use o adesivo de contagem regressiva. Se mudar, escolha enquete.'};
 return opts;
}
function winningFormat(rows){
 return rows.filter(x=>x?.format&&reportStatus(x.report)==='registrado'&&x.report.whatsapp>0)
  .sort((a,b)=>b.report.vendas-a.report.vendas||b.report.orcamentos-a.report.orcamentos||b.report.whatsapp-a.report.whatsapp||b.date.localeCompare(a.date))[0]||null;
}
const catalogBase='https://thiagogaldinozicao-source.github.io/catalogo/';
const normModel=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ').replace(/^xiaomi (redmi|poco) /,'$1 ');
function safePhoto(v){return typeof v==='string'&&/^p\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,110}\.(?:jpg|jpeg|png|webp)$/i.test(v)&&!v.includes('..')?catalogBase+v:null}
function catalogCandidates(items){
 const rows=[];
 for(const x of Array.isArray(items)?items:[]){
  if(!x||x.enc||!['iPhone','Android'].includes(x.tipo)||x.q!==undefined&&x.q!==null&&(!Number.isSafeInteger(x.q)||x.q<=0))continue;
  const m=String(x.modelo||'').trim(), n=normModel(m),brand=x.tipo==='iPhone'?'iPhone':n.startsWith('redmi ')?'Redmi':n.startsWith('poco ')?'POCO':n.startsWith('realme ')?'Realme':n.startsWith('xiaomi ')?'Xiaomi':'';
  if(!validModel(brand,m))continue;
  const cap=String(x.cap||'').trim().match(/^(\d+)\s*(GB|TB)$/i),mem=cap?Number(cap[1])*(cap[2].toUpperCase()==='TB'?1024:1):null;
  const color=String(x.cor||'').trim();
  rows.push({brand,model:m,mem:Number.isInteger(mem)&&mem>=8&&mem<=4096?mem:null,color:/^[\p{L} -]{2,18}$/u.test(color)&&noInternal(color)?color:'',conditionHint:x.cond==='semi'?'Seminovo':x.cond==='novo'?'Novo (lacre a conferir)':'Condição a conferir',photo:safePhoto(x.f)});
 }
 return rows.sort((a,b)=>tier({...a,condition:a.conditionHint})-tier({...b,condition:b.conditionHint})||Number(!!b.photo)-Number(!!a.photo)||a.model.localeCompare(b.model));
}
function catalogPhoto(unit,rows){
 if(!unit)return null;
 const match=rows.filter(x=>normModel(x.model)===normModel(unit.model)&&x.brand===unit.brand&&x.mem===Number(unit.mem)&&normModel(x.color)===normModel(unit.color)&&((unit.condition==='Seminovo')===(x.conditionHint==='Seminovo'))&&!!x.photo);
 const unique=[...new Set(match.map(x=>x.photo))];return unique.length===1?unique[0]:null;
}
// Ideias editoriais não são estoque confirmado nem podem alimentar publicPrice().
const editorialFallback=['iPhone 18 Pro Max','iPhone 14 Pro Max','iPhone 15 Pro','iPhone 15 Pro Max','iPhone 11','iPhone 12','iPhone 13'];
function ideaModel(model){
 const name=clean(model).replace(/\s+/g,' '),brand=brands.find(b=>validModel(b,name));
 return brand?{model:name,brand}:null;
}
function ideaTier(model){
 const n=normModel(model);
 return n==='iphone 18 pro max'?0:/^iphone (14 pro max|15 pro(?: max)?)$/.test(n)?1:/^iphone (11|12|13)(?:\s|$)/.test(n)?2:3;
}
function suggestions({date,stock=[],catalog=[],catalogDate='',confirmed=[],insights=null}){
 const map=new Map(),get=model=>{const v=ideaModel(model);if(!v)return null;const key=normModel(v.model);if(!map.has(key))map.set(key,{...v,key,tier:ideaTier(v.model),catalogQty:0,registeredQty:0,registeredDate:'',age:null,lacrado:false,checked:false});return map.get(key)};
 for(const raw of catalog||[]){
  const rows=catalogCandidates([raw]);if(!rows.length)continue;
  const x=get(rows[0].model);if(!x)continue;
  const q=Number.isSafeInteger(raw.q)&&raw.q>0?raw.q:1;
  x.catalogQty+=q;
 }
 const seen=new Set();
 for(const u of stock||[]){
  if(!u?.id||seen.has(u.id)||!validModel(u.brand,u.model)||!Number.isSafeInteger(u.qty)||u.qty<1)continue;
  seen.add(u.id);const x=get(u.model);if(!x)continue;x.registeredQty+=u.qty;x.registeredDate=[x.registeredDate,String(u.added||u.checkedDate||'')].sort().at(-1);
  if(/^\d{4}-\d{2}-\d{2}$/.test(u.since||'')&&u.since<=date&&Number.isFinite(Date.parse(u.since)))x.age=Math.max(x.age??0,days(u.since,date));
  x.lacrado ||= u.condition==='Novo lacrado';
 }
 if(Array.isArray(insights?.rows)&&insights.asof<=date)for(const r of insights.rows){
  if(!Array.isArray(r)||r.length!==5||![r[1],r[3],r[4]].every(v=>((insights.partial===true&&v===null)||(Number.isSafeInteger(v)&&v>=0)))||r[2]!==null&&(!Number.isSafeInteger(r[2])||r[2]<0))continue;
  const x=get(r[0]);if(!x)continue;
  x.gestaoQty=r[1];x.gestaoAge=r[2];x.gestaoLacrado=r[3];x.sold=r[4];x.asof=insights.asof;x.partial=insights.partial===true;
 }
 for(const g of confirmed||[]){const x=get(g.unit?.model);if(x)x.checked=true}
 for(const n of editorialFallback)get(n);
 const day=Number(date.slice(-2))||0;
 const a=[...map.values()].map(x=>{
  // Snapshot mais recente ganha; quantidade ausente não vira zero confirmado.
  const sources=[];
  if(x.registeredQty)sources.push({date:x.registeredDate,qty:x.registeredQty,origin:'cadastro interno',age:x.age,lacrado:x.lacrado});
  if(x.catalogQty)sources.push({date:catalogDate,qty:x.catalogQty,origin:'catálogo',age:null,lacrado:false});
  if(x.asof&&x.gestaoQty!==null)sources.push({date:x.asof,qty:x.gestaoQty,origin:x.partial?'Gestão · parados >45 dias':'Gestão',age:x.gestaoAge,lacrado:x.gestaoLacrado>0});
  sources.sort((a,b)=>b.date.localeCompare(a.date));
  const newest=sources[0],dated=sources.find(v=>v.age!==null&&v.age!==undefined);
  const reason=[newest?newest.qty+' un. no '+newest.origin+(newest.date?' ('+newest.date+')':''):'Sugestão editorial',dated?dated.age+' dias no registro'+(dated.date?' de '+dated.date:''):'',x.sold!==undefined&&x.sold!==null?(x.partial?'≥ ':'')+x.sold+' vendidos'+(x.partial?' entre os líderes mensais':' no período'):'',x.checked?'conferido hoje':'sem confirmação de hoje'].filter(Boolean).join(' · ');
  return {...x,reason,score:Math.min(dated?.age??0,180)*2+Math.min(newest?.qty||0,80)*5+(newest?.lacrado||dated?.lacrado?55:0)+Math.min(x.sold||0,20)};
 });
 const hash=x=>[...x.key].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),day)>>>0;
 const compare=(x,y)=>y.score-x.score||hash(x)-hash(y)||x.key.localeCompare(y.key);
 const top=[0,1,2].map(t=>a.filter(x=>x.tier===t).sort(compare)[0]).filter(Boolean);
 return {top,all:[...top,...a.filter(x=>!top.some(y=>y.key===x.key)).sort((x,y)=>x.tier-y.tier||compare(x,y))]};
}
// Importa somente estatísticas por modelo. O backup integral nunca é armazenado no Studio.
function summarizeGestao(backup){
 const stamp=clean(backup?.geradoEm).slice(0,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(stamp)||!Number.isFinite(Date.parse(stamp))||!Array.isArray(backup?.produtos)||!Array.isArray(backup?.vendas))throw Error('Selecione um backup JSON do Zicão Gestão.');
 const products=new Map(),rows=new Map(),soldIds=new Set();
 const get=n=>{const x=ideaModel(n);if(!x)return null;const key=normModel(n);if(!rows.has(key))rows.set(key,[x.model,0,null,0,0]);return rows.get(key)};
 for(const p of backup.produtos)if(p&&typeof p.id==='string'&&['iPhone','Android'].includes(p.tipo)&&ideaModel(p.modelo))products.set(p.id,p);
 const from=new Date(Date.parse(stamp+'T12:00:00Z')-89*86400000).toISOString().slice(0,10);
 let observed=null,total=0,unmatched=0;
 for(const v of backup.vendas){
  if(!v||v.status==='cancelada'||!Array.isArray(v.itens))continue;
  for(const it of v.itens){if(it?.pid)soldIds.add(it.pid)}
  if(typeof v.dia!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.dia)||!Number.isFinite(Date.parse(v.dia))||v.dia<from||v.dia>stamp)continue;
  if(observed===null||v.dia<observed)observed=v.dia;
  for(const it of v.itens){
   if(!['iPhone','Android'].includes(it?.tipo))continue;
   const p=products.get(it.pid),r=p&&get(p.modelo),n=Number(it.qtd);
   if(!r||!Number.isSafeInteger(n)||n<=0||n>999){unmatched++;continue}
   r[4]+=n;total+=n;
  }
 }
 for(const p of products.values()){
  if(p.status!=='estoque'||p.origem==='avulso'||soldIds.has(p.id))continue;
  const q=Number(p.qtd??1);if(!Number.isSafeInteger(q)||q<1||q>999)continue;
  const r=get(p.modelo);r[1]+=q;
  if(/^\d{4}-\d{2}-\d{2}$/.test(p.entrada||'')&&p.entrada<=stamp&&Number.isFinite(Date.parse(p.entrada)))r[2]=Math.max(r[2]??0,days(p.entrada,stamp));
  if(p.condicao==='Novo lacrado')r[3]+=q;
 }
 const list=[...rows.values()].sort((a,b)=>ideaTier(a[0])-ideaTier(b[0])||((b[1]*5+(b[2]??0)*2+b[4])-(a[1]*5+(a[2]??0)*2+a[4]))||a[0].localeCompare(b[0]));
 return {asof:stamp,from:observed,total,unmatched,rows:list.slice(0,35),omitted:Math.max(0,list.length-35)};
}
// Formato sem registros individuais, extraído de relatórios visíveis do Gestão.
function summarizeGestaoAggregate(input){
 const stamp=clean(input?.asof),iso=/^\d{4}-\d{2}-\d{2}$/;
 const count=(v)=>Number.isSafeInteger(v)&&v>=0&&v<=100000;
 if(input?.tipo!=='studio-gestao-agregado-v1'||!iso.test(stamp)||!Number.isFinite(Date.parse(stamp))||!Array.isArray(input.stock)||input.stock.length>80||!Array.isArray(input.monthly)||input.monthly.length<1||input.monthly.length>3)throw Error('Resumo inválido. Use o formato agregado do Gestão.');
 const map=new Map(),get=n=>{const x=ideaModel(n);if(!x)throw Error('O resumo deve conter somente modelos de celular.');const k=normModel(n);if(!map.has(k))map.set(k,[x.model,null,null,null,null]);return map.get(k)};
 for(const row of input.stock){
  if(!Array.isArray(row)||row.length!==4||!count(row[1])||row[1]===0||!count(row[2])||row[2]<=45||!count(row[3])||row[3]>row[1])throw Error('Confira quantidade, maior idade e lacrados na lista >45 dias.');
  const r=get(row[0]);r[1]=(r[1]??0)+row[1];r[2]=Math.max(r[2]??0,row[2]);r[3]=(r[3]??0)+row[3];
 }
 const months=[],seen=new Set();let total=0,orders=0;
 for(const m of input.monthly){
  if(!m||!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(m.month)||m.month>stamp.slice(0,7)||seen.has(m.month)||!count(m.orders)||!Array.isArray(m.rows)||m.rows.length>12)throw Error('Confira mês, vendas e líderes do mês.');
  seen.add(m.month);months.push([m.month,m.orders]);orders+=m.orders;
  const modelSeen=new Set();for(const row of m.rows){
   if(!Array.isArray(row)||row.length!==2||!count(row[1]))throw Error('Informe o modelo e a quantidade vendida entre os líderes.');
   const key=normModel(row[0]);if(modelSeen.has(key))throw Error('Modelo repetido em um mês.');modelSeen.add(key);
   const r=get(row[0]);r[4]=(r[4]??0)+row[1];total+=row[1];
  }
 }
 months.sort((a,b)=>a[0].localeCompare(b[0]));
 const list=[...map.values()].sort((a,b)=>ideaTier(a[0])-ideaTier(b[0])||((b[1]??0)*5+(b[2]??0)*2+(b[4]??0))-((a[1]??0)*5+(a[2]??0)*2+(a[4]??0))||a[0].localeCompare(b[0]));
 return {asof:stamp,partial:true,from:months[0][0]+'-01',months,orders,total,unmatched:null,rows:list.slice(0,35),omitted:Math.max(0,list.length-35)};
}
function ideaFor(block,top,chosen){
 const pick=ideaModel(chosen);
 if(pick)return pick;
 const i=block?.id==='prova'?1:block?.id==='fecho'?2:0;
 return top[i]||top[0]||null;
}
function namedInteractions(choices,idea,block,date){
 if(!idea)return choices;
 const n=idea.model,t=ideaTier(n),christmas=date==='2026-12-23',q=christmas?'Você daria o '+n+' de presente neste Natal?':t===0?'Quanto vale seu usado no '+n+'?':t===1?'Você trocaria seu celular pelo '+n+'?':t===2?'Você consideraria o '+n+' como seu próximo iPhone?':'O '+n+' entra na sua lista de próximos celulares?';
 return choices.map(c=>{
  if(c.id==='trade')return {...c,label:t===0&&!christmas?'Enquete da troca':'Enquete do modelo',prompt:q,scene:christmas?'Enquete: Sim / Quero comparar.':t===0?'Enquete: Quero avaliar / Só curiosidade. Convide para avaliar, sem prometer valor.':'Enquete: Quero saber mais / Só pesquisando.'};
  if(c.id==='question')return {...c,prompt:'O que você quer saber antes de escolher o '+n+'?',scene:'Caixinha de perguntas. Responda em privado sem anunciar preço ou estoque não confirmado.'};
  if(c.id==='choice')return {...c,prompt:'Na hora de escolher o '+n+', o que pesa mais pra você?',scene:'Votação: Orçamento / Uso no dia a dia.'};
  if(c.id==='poll')return {...c,prompt:'Pensando no '+n+': você prefere avaliar seu usado ou comprar direto?',scene:'Enquete: Quero avaliar / Comprar direto.'};
  if(c.id==='quiz')return {...c,prompt:'Antes de escolher o '+n+', qual vale conferir primeiro: seu uso ou só a cor?',scene:'Quiz: Meu uso / Só a cor. Resposta: meu uso.'};
  if(c.id==='behind')return {...c,prompt:'Quer que a gente explique o que observar no '+n+'?',scene:'Votação: Quero ver / Já conheço.'};
  return c;
 });
}
function namedEducation(p,idea,day,block){
 if(!idea||p.mode!=='educativo'||day.special||day.noOffer)return p;
 const n=idea.model,t=ideaTier(n), welcome='Chame a Zicão Store no WhatsApp para conversar.';
 const speech=block.id==='enquete'?(t===0?'Quanto vale seu usado no '+n+'?':'O '+n+' está na sua lista?'):block.id==='prova'?'Pensando no '+n+'? O que você quer saber antes de escolher?':block.id==='fecho'?'Quer comparar o '+n+' com o celular que você usa hoje?':t===0?'Quer descobrir quanto falta para sair do seu celular e ir para o '+n+'?':t===1?'Quer trocar sem ir direto para a geração mais nova? Vamos comparar o '+n+' com seu celular.':t===2?'Pensando no seu primeiro iPhone? Coloque o '+n+' na comparação.':'Quer escolher um celular pelo seu uso? Vamos conversar sobre o '+n+'.';
 return {...p,idea:n,speech:speech+' '+welcome,overlay:n,caption:[speech,'Pra quem está pesquisando o '+n+'.','Compare suas necessidades antes de decidir.','Da Zicão Store, em Itaú de Minas.',welcome].join('\n'),guidance:'Fale sobre '+n+'. Se tiver uma unidade em mãos, mostre sem identificadores; se não, grave seu rosto e use enquete. Não afirme disponibilidade, condição, preço ou garantia sem confirmação.'};
}
function build(date,day,block,units){
 const list=(Array.isArray(units)?units:[units]).filter(u=>physical(u,date));
 const products=['principal','reel'].includes(block.id)&&!day.quick&&!day.special&&!day.noOffer&&list.length>=day.unitCount?list.slice(0,day.unitCount):[];
 const one=products.length===1?products[0]:null, price=publicPrice(one,date), mode=products.length?'produto':'educativo', topic=block.title;
 const cta=day.key?'Quer avaliar seu usado? Chame a equipe da Zicão Store no WhatsApp.':'Feliz Natal da equipe Zicão Store!';
 const campaign=campaigns[day.brand], name=products.map(u=>u.model).join(' / ');
 const intro=day.format==='Natal'?'Obrigado por fazer parte do nosso ano.':day.noOffer?'Um pedacinho da nossa véspera na Zicão Store.':block.id==='fecho'?'O que ainda ficou de dúvida sobre '+day.theme.toLowerCase()+'?':block.id==='prova'?'Uma dúvida que vale responder antes de decidir.':block.id==='enquete'?topic:day.unitCount===3?'Três critérios pra escolher seu próximo celular.':day.dow===0?'Qual dúvida sobre celular você quer levar resolvida pro próximo ano?':(campaign?.[0]||topic+'?');
 const caption=day.format==='Natal'?['Feliz Natal!','Obrigado por acompanhar a Zicão Store.','Que seja um dia especial do jeito de vocês.','Um carinho da nossa equipe, aqui de Itaú de Minas.','Boas festas!'].join('\n'):[intro,day.noOffer?'Pra quem acompanhou nossa rotina este ano.':name?'Pra quem está comparando: '+name+'.':'Pra quem quer escolher um celular sem adivinhar.',
 day.noOffer?'Obrigada por cada conversa com a nossa equipe.':one?'Condição: '+one.condition+(one.warranty?' · garantia: '+one.warranty:'')+(price?' · '+price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' até '+one.valid.split('-').reverse().join('/'):'')+'.':products.length?'Compare a mesma tarefa nos três celulares.':'Dica: '+(day.unitCount===3?'compare leitura, câmera e conforto de uso antes de decidir.':(campaign?.[1]||'compare o que você usa no dia a dia.')),
 one?.pickup?'Retirada confirmada em Itaú de Minas.':one?.trade?'Avaliação de troca confirmada na Zicão Store.':'Da Zicão Store, em Itaú de Minas.',
 cta].join('\n');
 const speech=day.format==='Natal'?'Feliz Natal! Obrigada por acompanhar a Zicão Store.':day.noOffer?'Hoje a equipe veio mostrar um pedaço da nossa véspera. Obrigada por fazer parte dela! '+cta:name?'Olha como a mesma tarefa fica '+(products.length===1?'nesse celular: ':'nessas opções: ')+name+'. '+cta:intro+' '+(day.unitCount===3?'Compara leitura, câmera e conforto de uso. ':'')+cta;
 const how=day.special?(formats[block.format]||''):
 'Stories '+(block.storyTime?'às '+block.storyTime+' · ':'')+'frames '+block.frame[0]+': '+block.frame[1]+'. '+(block.prompt||'')+
 (['principal','reel'].includes(block.id)&&block.format!=='Stories'?' Peça principal: '+formats[block.format]:'')+
 (day.unitCount===3&&block.id==='principal'&&!products.length?' Sem três celulares conferidos: faça o Reel educativo de três critérios, sem citar estoque ou preço.':'');
 return {mode,caption,speech,overlay:name||topic,code:day.key,guidance:how,units:products};
}
function canRecord(p,flags){return !!p&&['checked','price','phones','noData','copyReady'].every(k=>flags[k]===true)&&p.caption.split('\n').length===5&&p.caption.split('\n').every(noInternal)&&(!p.code||![p.caption,p.speech,p.overlay].some(x=>String(x||'').toUpperCase().includes(p.code.toUpperCase())))}
function reportStatus(r){const keys=['respostas','whatsapp','orcamentos','vendas'];if(!r||!keys.every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||typeof r.loss!=='string'||!r.loss.trim())return 'pendente';return keys.every(k=>r[k]===0)?'zerado':'registrado'}
const api={brands,local,validModel,noInternal,unpack,pack,schedule,physical,publicPrice,inventory,days,build,canRecord,reportStatus,topics,daysISO,weekDates,batchDays,applyMode,catalogCandidates,catalogPhoto,safePhoto,rank,editorialRank,tier,ideaModel,ideasFor: suggestions,summarizeGestao,summarizeGestaoAggregate,ideaFor,namedEducation,namedInteractions,interactionChoices,winningFormat,signature,batchPlan,inWindow,checkStart,checkEnd,formats,campaigns};
root.StudioComercial=api;if(typeof module==='object')module.exports=api;
})(globalThis);
