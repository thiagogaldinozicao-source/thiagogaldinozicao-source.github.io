(function(root){'use strict';
const brands=['iPhone','Xiaomi','Redmi','POCO','Realme'];
const blocked=/\b(?:iptv|tv(?:\s*box)?|televis(?:ão|ao)|fire\s*stick|smart\s*tv|tablet|ipad|acess[oó]rios?|carregador|cabo|fone|capinha|pel[ií]cula|relogio|watch|roteador|monitor|imei|serial|cpf|rg|cnpj|documento|senh[aá])\b/i;
const dirty=/[\r\n]|\b(?:observa[cç][aã]o interna|nota interna|conferir|a confirmar|validar|pendente|rascunho|intern[ao])\b|\b\d{11,}\b/i;
const models={iPhone:/^iphone\s+\d{1,2}[a-z]?(?:\s+(?:pro|max|plus|mini|air|se))*$/i,Xiaomi:/^(?:xiaomi\s+)?(?:mi\s+)?(?:\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|lite|t|5g|4g))*|mix\s+(?:fold|flip)\s*\d{0,2})$/i,Redmi:/^(?:xiaomi\s+)?redmi\s+(?:(?:note|k|a)\s*)?\d{1,2}[a-z]?(?:\s+(?:pro\+?|plus|max|turbo|5g|4g))*$/i,POCO:/^(?:xiaomi\s+)?poco\s+[cfmx]\s*\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|plus|5g|4g))*$/i,Realme:/^realme\s+(?:(?:note|narzo|gt|c)\s*)?\d{1,2}[a-z]?(?:\s+(?:ultra|pro\+?|plus|max|lite|5g|4g|turbo))*$/i};
const campaigns={iPhone:['Qual iPhone vale a diferença?','Compare uma tarefa do dia com o aparelho atual.'],Xiaomi:['Qual Xiaomi combina com seu uso?','Demonstre leitura, digitação ou câmera nas mesmas condições.'],Redmi:['Qual Redmi resolve o básico pra você?','Mostre leitura e mensagens usando dados fictícios.'],POCO:['POCO é só pra quem joga?','Compare duas tarefas reais, sem prometer desempenho.'],Realme:['Qual Realme faz sentido como presente?','Demonstre o uso com as mesmas tarefas, sem prometer recursos.']};
const formats={'Carrossel':'Capa com pergunta → dor → comparação lado a lado → condição e garantia ou troca só se confirmadas → código.',
'Reel':'7–15 s · gancho → uma prova ou dica visual → código do dia. Reaproveite nos Stories.',
'Stories':'6 frames · enquete → aparelho conferido → demonstração → objeção → CTA único → lembrete do mesmo código.',
'Vídeo':'Gancho curto → cena humana → agradecimento → código, sem prometer expediente.',
'Reel reaproveitado':'Reveja o Reel escolhido → retire valores e condições antigas → reaproveite a prova visual → código do plantão.',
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
 '2026-12-22':{theme:'Carrossel premium: decidir pelo uso', prompts:['Enquete premium: câmera ou bateria no seu dia?','Compare a mesma tarefa em duas opções premium, sem prometer vantagem.','Responda quando faz sentido pagar a diferença.','Recapitule a comparação premium.']},
 '2026-12-23':{prompts:['Enquete de presente: pra quem é o celular?','Mostre uma tarefa que a pessoa presenteada usa de verdade.','Responda se precisa comprar o mais caro para acertar.','Lembre a dica para escolher o presente.']},
 '2026-12-24':{theme:'Bastidor de véspera com a equipe',human:true,prompts:['Bastidor da véspera: enquete com a equipe','Grave a equipe preparando a loja e agradecendo, sem mostrar clientes ou documentos.','Corte curto: um cuidado da equipe na hora de demonstrar um celular.','Feche a véspera com um agradecimento da equipe.']},
 '2026-12-26':{theme:'Reel de giro: 3 aparelhos parados',count:3,prompts:['Enquete do giro: qual uso você quer comparar em 3 celulares?','Mostre três aparelhos distintos, com a mesma tarefa em cada um, só se os três foram conferidos.','Responda uma objeção sobre a escolha entre três celulares.','Recapitule a prova dos três usos, sem inventar disponibilidade.']},
 '2026-12-28':{prompts:['Enquete da troca: o que faria você trocar seu celular?','Compare manter o celular atual com mudar de aparelho, sem prometer avaliação.','Responda o que pesa numa avaliação de troca.','Lembre os critérios antes de pedir uma avaliação.']}
};
const frameSets=[['1','enquete'],['2–3','demonstração e prova'],['4–5','objeção e CTA'],['6','lembrete do código']];
function schedule(date,strong=true,slot){
 const dow=new Date(date+'T12:00:00Z').getUTCDay(), f=fixed[date], e=editorial[date];
 const base=f||[dow===0?'Reel reaproveitado':dow===1||dow===4?'Carrossel':strong&&(dow===2||dow===6)?'Reel':'Stories','Escolha pelo uso',code('CELULAR',date),brands[(Number(date.slice(-2))-1)%5]];
 const [plannedFormat,baseTheme,key,brand]=base, theme=e?.theme||baseTheme;
 const format=date<'2026-12-22'||plannedFormat==='Natal'||dow===0||(plannedFormat==='Carrossel'&&!!f)?plannedFormat:'Reel';
 const special=format==='Natal'||dow===0;
 const prompts=e?.prompts||['Enquete: '+theme,campaigns[brand][1],'Responda uma objeção sobre '+theme.toLowerCase()+'.','Resuma '+theme.toLowerCase()+' e repita o código.'];
 const story=(id,time,title,person,i)=>({id,time,title,person,format:'Stories',key,frame:frameSets[i],prompt:prompts[i]});
 const blocks=special?[{id:'principal',time:dow===0?'12:00':'11:00',title:theme,person:dow===0?'Sabrina · plantão online até 18h':'Publicação pré-programada · opcional',format,key}]:[
 story('enquete','09:00',prompts[0],'Isis',0),
 {...story('principal',['10:00','11:00','18:00'].includes(slot)?slot:'11:00',theme,(date==='2026-12-24'||date==='2026-12-31')?'Isis + Thiago (combine antes); Karina apoia':'Isis (Karina se combinado)',1),format,storyTime:'11:00'},
 ...(date>='2026-12-22'&&format==='Carrossel'?[{id:'reel',time:'11:00',title:'Reel curto do dia · '+theme,person:'Isis',format:'Reel',key,frame:['2–3','reaproveitar o Reel nos Stories'],prompt:'Use um dos clipes do lote. Adapte o código do dia.'}]:[]),
 story('prova','14:00',date==='2026-12-24'?'Bastidor da equipe: cuidado na demonstração':theme+' · prova e objeção','Isis ou Karina',2),
 story('fecho','16:00',date==='2026-12-24'?'Agradecimento da equipe':theme+' · lembrete','Isis',3)];
 return {format,theme,key,brand,dow,special,blocks,noOffer:!!e?.human,unitCount:e?.count||1};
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
function signature(p,block){const src=JSON.stringify([block?.id,p?.mode,p?.caption,p?.speech,p?.units?.map(u=>[u.id,u.qty,u.price,u.valid,u.checkedDate,u.checkedTime,u.condition])]);let h=2166136261;for(let i=0;i<src.length;i++)h=Math.imul(h^src.charCodeAt(i),16777619);return (h>>>0).toString(36)}
function batchPlan(date,day,ranked){
 if(day.special||day.noOffer||!day.key)return null;
 const u=ranked[0]?.unit||null,n=u?.model||'um celular',code=day.key,cta='Me chama no WhatsApp.'
 const base=u?'Mesma unidade conferida, na bancada, vídeo vertical.':'Sem mostrar estoque ou preço: bancada e celular de demonstração, sem dados pessoais.';
 return {key:signature({mode:u?'produto':'educativo',caption:code,units:u?[u]:[]},{id:'lote'}),unit:u,base,code,clips:[
  {title:'Gancho de uso',interaction:'Enquete: câmera ou bateria?',scene:'Mostre a mão segurando o celular; corte para o rosto.',speech:'O que você mais usa no celular? Antes de escolher, vem conversar com a gente. '+cta},
  {title:'Demonstração',interaction:'Votação: qual critério você escolheria?',scene:u?'Mostre uma tarefa simples neste '+n+', sem dados pessoais.':'Mostre como comparar leitura ou digitação, sem citar modelo à venda.',speech:'Olha essa tarefa do dia a dia. Quer testar o que combina com você? '+cta},
  {title:'Objeção + convite',interaction:'Caixinha: o que falta saber antes de trocar?',scene:'Mesmo cenário, rosto em close e celular desfocado.',speech:'Não precisa escolher só pelo preço. A gente te ajuda a comparar seu uso. '+cta}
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
 {id:'poll',label:'Enquete',prompt:'Você prefere câmera ou bateria?',scene:'Use enquete com duas opções: câmera / bateria.'},
 {id:'question',label:'Caixinha',prompt:'Qual dúvida você tem antes de trocar de celular?',scene:'Coloque uma caixinha de perguntas e convide a responder.'},
 {id:'choice',label:'Qual você escolheria?',prompt:'Você escolheria pelo conforto ou pelo seu uso?',scene:'Mostre dois critérios, não invente dois aparelhos.'},
 {id:'quiz',label:'Quiz',prompt:'O que vale conferir antes de escolher: seu uso ou só a cor?',scene:'Quiz: seu uso / só a cor. Resposta: seu uso.'},
 {id:'behind',label:'Bastidor + votação',prompt:'Quer ver como preparamos o celular? Caixa ou demonstração?',scene:'Mostre a bancada e faça a votação, sem dados pessoais.'}
];
function interactionChoices(date,day,block,now=local()){
 if(day.special&&day.format==='Natal')return [];
 if(day.noOffer)return [interactions[4],interactions[1]];
 const offset=(Number(date.slice(-2))+['enquete','principal','reel','prova','fecho'].indexOf(block.id)+5)%4;
 const opts=[interactions[offset],interactions[(offset+1)%4],interactions[(offset+2)%4]];
 const principal=day.blocks.find(b=>b.id==='principal');
 if(block.id==='enquete'&&now.date===date&&principal?.time>now.time)opts[2]={id:'countdown',label:'Contagem regressiva',prompt:'Quer receber um lembrete do nosso próximo vídeo?',scene:'Confirme com a equipe o horário '+principal.time+' e só então use o adesivo de contagem regressiva. Se mudar, escolha enquete.'};
 return opts;
}
function winningFormat(rows){
 return rows.filter(x=>x?.format&&reportStatus(x.report)==='registrado'&&x.report.whatsapp>0)
  .sort((a,b)=>b.report.vendas-a.report.vendas||b.report.orcamentos-a.report.orcamentos||b.report.whatsapp-a.report.whatsapp||b.date.localeCompare(a.date))[0]||null;
}
function build(date,day,block,units){
 const list=(Array.isArray(units)?units:[units]).filter(u=>physical(u,date));
 const products=['principal','reel'].includes(block.id)&&!day.special&&!day.noOffer&&list.length>=day.unitCount?list.slice(0,day.unitCount):[];
 const one=products.length===1?products[0]:null, price=publicPrice(one,date), mode=products.length?'produto':'educativo', topic=block.title;
 const cta=day.key?'Mande '+day.key+' no WhatsApp da Zicão Store.':'Feliz Natal da equipe Zicão Store!';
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
function canRecord(p,flags){return !!p&&['checked','price','phones','noData','copyReady'].every(k=>flags[k]===true)&&p.caption.split('\n').length===5&&p.caption.split('\n').every(noInternal)&&(!p.code||p.caption.split(p.code).length===2)}
function reportStatus(r){const keys=['respostas','whatsapp','orcamentos','vendas'];if(!r||!keys.every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||typeof r.loss!=='string'||!r.loss.trim())return 'pendente';return keys.every(k=>r[k]===0)?'zerado':'registrado'}
const api={brands,local,validModel,noInternal,unpack,pack,schedule,physical,publicPrice,inventory,days,build,canRecord,reportStatus,rank,editorialRank,tier,interactionChoices,winningFormat,signature,batchPlan,inWindow,checkStart,checkEnd,formats,campaigns};
root.StudioComercial=api;if(typeof module==='object')module.exports=api;
})(globalThis);
