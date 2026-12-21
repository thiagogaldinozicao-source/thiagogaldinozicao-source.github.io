(function(root){'use strict';
const C=[
['iPhone','Premium','Qual iPhone vale a diferença?','Compare duas unidades verificadas pelo uso real.',0],['iPhone','Troca','Trocar agora ou esperar?','Mostre o ganho percebido; só fale de troca se confirmada.',0],['iPhone','Condição','Lacrado ou seminovo?','Mostre a condição e garantia comprovadas.',1],
['Xiaomi','Escolha','Qual Xiaomi combina com sua rotina?','Compare tarefas do dia em dois modelos conferidos.',0],['Xiaomi','Conforto','Mais tela ou mais conforto na mão?','Compare pegada e leitura.',1],['Xiaomi','Foto','Câmera pra trabalho ou família?','Fotografe a mesma cena, sem promessas técnicas.',0],
['Redmi','Compra','Qual Redmi pro uso diário?','Compare digitação e organização da tela.',1],['Redmi','Memória','Quanto espaço você realmente usa?','Anote só memória conferida.',0],['POCO','Uso','Para jogar ou usar no trabalho?','Faça um teste igual nos dois, sem inventar FPS.',0],['POCO','Escolha','Tamanho na mão importa?','Compare alcance com o polegar.',1],
['Realme','Primeiro celular','Dois Realme, dois perfis','Compare leitura e mensagens em unidades reais.',0],['Realme','Compra','O que você leva e o que vai usar?','Compare o conteúdo verificado da caixa e o uso principal.',1]];
const R=[
['iPhone','Objeção','Seminovo é tudo igual?','Mostre a condição real e pra quem faz sentido.',1],['iPhone','Objeção','Vale trocar só pela câmera?','Mostre uma foto real e quando manter o atual.',0],['iPhone','Objeção','Bateria decide a compra sozinha?','Compare condição, uso e garantia confirmada.',1],
['Xiaomi','Objeção','Preciso do mais caro?','Demonstre a tarefa que resolve o uso da pessoa.',0],['Xiaomi','Objeção','Dá pra ler com conforto?','Filme uma mensagem fictícia, sem dados reais.',0],['Xiaomi','Objeção','Se eu quase não uso câmera, o que importa?','Mostre uma rotina sem câmera e um critério de decisão.',1],
['Redmi','Objeção','Só uso WhatsApp: preciso trocar?','Use conversa fictícia e diga quando não compensa.',0],['Redmi','Objeção','Mais espaço é sempre necessário?','Faça uma demonstração sem mostrar identificadores.',0],['POCO','Objeção','É só pra quem joga?','Mostre duas tarefas comuns e pra quem não vale.',1],['POCO','Objeção','Dá pra decidir pela ficha técnica?','Mostre um teste que dê pra repetir, sem prometer desempenho.',0],
['Realme','Objeção','É complicado começar a usar?','Mostre contatos fictícios e o acesso à câmera.',1],['Realme','Objeção','Serve pra presente?','Dê dois critérios a confirmar antes de comprar.',0]];
const items=[...C.map(x=>[...x,'Carrossel']),...R.map(x=>[...x,'Reel'])].map(([brand,goal,title,direction,giro,format])=>({brand,goal,title,direction,giro:!!giro,format}));
root.StudioBancoCelulares=items;if(typeof module==='object')module.exports=items;
})(globalThis);
