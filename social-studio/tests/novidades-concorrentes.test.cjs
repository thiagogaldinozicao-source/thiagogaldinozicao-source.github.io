const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const dir=path.resolve(__dirname,'../shared-20261113');
global.StudioComercial=require(path.join(dir,'comercial-model.js'));
let registered;global.StudioNovidades={register(plugin){registered=plugin}};
const C=require(path.join(dir,'novidades-concorrentes.js'));
let n=0;const ok=(label,f)=>{f();n++;console.log('OK '+label)};
const data={vendor:'Loja Fictícia',brand:'iPhone',model:'iPhone 17',gb:256,color:'Azul',condition:'Novo lacrado',payment:'Pix',price:'5700.00',source:'https://loja.example.com/celular?token=nao-guardar#x'};
const rec=(price,add={},at=1)=>C.make({...data,price,...add},at);
ok('Plugin registrado',()=>assert.equal(registered.id,'concorrentes'));
ok('Preço em centavos e link sem parâmetros',()=>{const v=rec('5700.10');assert.equal(v.cents,570010);assert.equal(v.source,'https://loja.example.com/celular')});
for(const x of [{brand:'Samsung',model:'Galaxy S26'},{brand:'Xiaomi',model:'TV'},{model:'iPhone 17 carregador'},{model:'iPad 17'},{model:'imei 123456789012345'},{gb:0},{color:'Azul serial'},{condition:'Não informado'},{vendor:'12345678901'},{payment:'Cartão parcelado',installments:1},{price:'0'},{price:'1.001'},{price:'999999'},{source:'javascript:alert(1)'},{source:'https://user:senha@loja.example.com/p'},{source:'https://127.0.0.1/p'}]){
 ok('Bloqueia '+JSON.stringify(x),()=>assert.throws(()=>C.make({...data,...x},1)));
}
ok('Parcelado compara número de parcelas',()=>assert.notEqual(C.key(rec('6000',{payment:'Cartão parcelado',installments:6})),C.key(rec('6000',{payment:'Cartão parcelado',installments:10}))));
const state={'2026-12-20':{competitors:[rec('6000'),rec('5900',{color:'Verde'},2)]},'2026-12-21':{competitors:[rec('5800',{vendor:'LOJA FICTÍCIA'},3),rec('5000',{payment:'Dinheiro à vista'},4)]},'2026-12-22':{competitors:[rec('5850',{},5),rec('5850',{},6),rec('5850',{condition:'Seminovo'},7)]},'2026-12-23':{competitors:[rec('3000',{},8)]}};
const hist=C.history(Object.keys(state),d=>state[d],'2026-12-22');
ok('Só passado e mesma combinação: primeira = sem comparação',()=>{assert.equal(hist.length,7);assert.equal(hist[0].change,null);assert.equal(hist[1].change,null)});
ok('Preço cai R$200 normalizando loja',()=>assert.equal(hist[2].change,-20000));
ok('Dinheiro não compara com Pix',()=>assert.equal(hist[3].change,null));
ok('Preço sobe R$50 usando última observação anterior',()=>{assert.equal(hist[4].change,5000);assert.equal(hist[4].previous.cents,580000)});
ok('Preço estável não gera mudança',()=>assert.equal(hist[5].change,0));
ok('Condição diferente não compara',()=>assert.equal(hist[6].change,null));
ok('Adiciona sem mutar original e não repete observação',()=>{const before=[rec('5000')];const after=C.append(before,{...data,price:'5200'},2);assert.equal(before.length,1);assert.equal(after.length,2);assert.throws(()=>C.append(after,{...data,price:'5200'},3));});
ok('Limite protege todos registros anteriores',()=>{const before=state['2026-12-22'].competitors;assert.throws(()=>C.append(before,data,9));assert.equal(before.length,3);assert.throws(()=>C.append('legado',data,9))});
ok('HTML não sugere desconto; mostra aumento e registro manual',()=>{const out=C.render({date:'2026-12-22',d:state['2026-12-22']},{dates:()=>Object.keys(state),entry:d=>state[d],local:()=>({date:'2026-12-22'}),ready:()=>true});assert.match(out,/subiu/);assert.match(out,/alerta interno, não uma recomendação de desconto/);assert.match(out,/Limite do dia atingido/);assert.doesNotMatch(out,/token=nao-guardar/)});
ok('Registros inválidos históricos não executam HTML',()=>{const out=C.render({date:'2026-12-22',d:{competitors:[{...rec('5000'),vendor:'<img onerror=alert(1)>'}]}},{dates:()=>[],entry:d=>({}),local:()=>({date:'2026-12-22'}),ready:()=>true});assert.doesNotMatch(out,/<img onerror/)});
console.log(n+' verificações unitárias');
