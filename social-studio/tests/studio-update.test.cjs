const A=require('node:assert/strict'),U=require('../shared-20261113/studio-update.js');
const good={online:true,visible:true,ready:true,pending:0,dirty:false,review:false};
A(U.newer('20261222.06','20261222.05')); A(!U.newer('20261222.04','20261222.05')); A(U.newer('20261223.01','20261222.99')); A(!U.newer('bogus','20261222.05'));
A.equal(U.blocked(good),''); A.match(U.blocked({...good,online:false}),/Sem internet/); A.match(U.blocked({...good,visible:false}),/Aguardando/); A.match(U.blocked({...good,pending:1}),/sincronizarem/); A.match(U.blocked({...good,ready:false}),/conexão/); A.match(U.blocked({...good,dirty:true}),/formulário/); A.match(U.blocked({...good,review:true}),/conferência/); A.equal(U.blocked({...good,review:true},true),''); A.match(U.blocked({...good,pending:1},true),/sincronizarem/);
console.log('13 verificações de política de atualização OK');
