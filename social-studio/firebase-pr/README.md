# Horizonte do Studio, janeiro–fevereiro de 2027
O servidor existente restringe todas as chaves de datas (notes, done, checks, overrides, métricas e publicações) ao fim de 2026. O script `prepare-horizon.cjs` só estende a expressão da data, até 28/02/2027, em cópia NOVA da configuração atual. Nenhuma permissão, conta, acesso anônimo, autenticador, regra de revisão, histórico ou dado é alterado pelo script.

A confirmação da regra implantada, backup e sua alteração em produção precisam de aprovação do Thiago, em publicação coordenada. Não executar `firebase deploy` nesta revisão. Karen só gerencia na aplicação quando já tem conta verificada e perfil owner; não crie conta, senha ou role no PR. Thuane sai da escala/visão de gestão, sem remover sua conta nem seu histórico.

Uso local: `node firebase-pr/prepare-horizon.cjs /caminho/regras-originais /tmp/firestore-candidato.rules`. Comparar a cópia com o original e testar no emulador antes de qualquer deploy.

## Teste isolado reproduzível
1. Prepare um arquivo de regras candidato em diretório novo, conforme acima, a partir da configuração local da publicação anterior.
2. Gere cópia da suíte original: `node firebase-pr/prepare-suite.cjs /caminho/tests/rules.test.cjs /tmp/teste-horizonte/rules.test.cjs`. O único exemplo de data fora do intervalo muda de 01/01/2027 para 01/03/2027. Acrescenta quatro casos de fronteira da nova janela e permissões preservadas.
3. Com Java 21, Node e o Firebase Tools já usado pela equipe: configurar Firestore emulator em 127.0.0.1:8081 com as regras candidatas; executar `firebase emulators:exec --project demo-zicao-social-studio --only firestore "node --test rules.test.cjs"`. Somente projeto demo, nunca credenciais de produção. Nesta revisão: 32 testes, 32 aprovados.
