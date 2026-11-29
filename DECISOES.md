# Decisões

Onde eu explico as escolhas do desafio: o que priorizei, o que deixei de fora, como
lidei com o ambiente compartilhado, como a suíte entra no dia a dia do time, e uma
decisão minha que dá pano para manga.

---

## O que priorizei e por quê

Priorizei pela pergunta que o gestor realmente tem: **dá para liberar a loja sem
colocar o cliente ou o Comitê em risco?** Isso me levou a esta ordem:

1. **Segurança e dado pessoal primeiro.** O pior desfecho para o CPB não é a loja
   ficar fora do ar; é vazar dado de cliente. Fui atrás disso antes de tudo e achei o
   grosso dos bloqueantes: dado pessoal sem login (DEF-003), login e dados sem HTTPS
   (DEF-008), enumeração de contas (DEF-004) e `DEBUG=True` em produção (DEF-009) —
   todos com reteste automático.
2. **Contrato de API em seguida.** Tela e API dividem o mesmo back-end, e um problema
   de contrato contamina tudo que consome a API. Era barato achar e de alto alcance.
   Cobri as 14 APIs da lista, inclusive os métodos que não deveriam ser aceitos.
3. **Compra de ponta a ponta.** É a razão de a loja existir; garanti que funciona com
   um teste real, do carrinho à confirmação.
4. **Fundação da automação bem feita.** Investi em config por ambiente, App Actions,
   fábrica de dados e limpeza, porque o enunciado diz que **outro QA vai manter isso**.
   Uma base boa rende mais que dez testes frágeis.

## O que ficou de fora e por quê

- **Cobertura larga de UI** (filtros, categorias, newsletter, contato). Baixo risco,
  alto custo de automação. Fica para depois do aceite.
- **Teste de carga/estresse.** Proibido pelas regras do ambiente, e não é a pergunta
  do aceite.
- **Automação de acessibilidade a fundo.** Importante para o CPB, mas precisa de olho
  humano e leitor de tela de verdade; entraria como trilha própria, não nesta sprint.
- **Fluxo visual completo de cadastro pela tela.** Cobri o cadastro pela API e o login
  e validação pela tela; o cadastro visual campo a campo tem custo alto e baixo risco
  incremental. Registrado como próximo passo.
- **Mais frentes no relatório de defeitos.** "Item sem evidência não conta", então só
  reportei o que consegui provar com request/response ou captura de tela real. Preferi
  dez defeitos sólidos e reproduzíveis a vinte palpites.

---

## Dados e isolamento num ambiente compartilhado

O ambiente é público, de terceiros e usado por outras pessoas ao mesmo tempo. Tratei
isso como requisito de projeto, não como detalhe:

- **Todo dado é fictício e único por execução.** A fábrica gera e-mail com timestamp +
  sufixo aleatório, em `example.com`, com nome começando em `QA_`. Dois testes rodando
  juntos nunca colidem.
- **Cada teste monta o próprio estado.** Nada depende de dado pré-existente nem da
  ordem de execução. Conta nasce pela API na hora que o teste precisa.
- **Limpeza garantida, mesmo quando o teste falha.** Cada conta criada se registra numa
  fila e um `afterEach` global apaga tudo pela API — passe ou falhe o teste. Não deixo
  lixo no ambiente dos outros.
- **Não mexo em dado que não é meu.** A suíte só apaga o que ela criou.
- **Instabilidade do ambiente tratada como ruído, não como defeito.** O site devolve
  503 "under heavy load" de vez em quando. Configurei 1 retry em modo CI e ignoro
  especificamente a exceção de carga, para não confundir indisponibilidade de infra com
  bug do app. (O fato de o 503 vir como HTML fora do contrato, isso sim, virou o
  DEF-007.)

---

## Como esta suíte entra no processo de entrega

**Quando roda:**

- **Smoke + lint** em todo PR e a cada push — é o gate rápido, corta problema cedo.
- **Regressão completa:** neste repositório ela roda **sob demanda** (`workflow_dispatch`
  no CI), de propósito — o alvo é um site público e instável, e eu não quero travar um
  PR por causa de um 503 de terceiros. Num ambiente controlado (o cenário real do time),
  ela rodaria no merge para a branch principal e antes de cada aceite de entrega.
- **Defeitos conhecidos:** execução à parte (`npm run test:known-defects`), **fora do
  gate** — eles falham de propósito. São lidos ao contrário: aqui "verde" é que chama
  atenção (defeito corrigido → promover o teste para regressão).

**O que bloqueia uma entrega:**

- Qualquer teste de **smoke** vermelho bloqueia na hora.
- **Regressão** vermelha bloqueia o aceite daquela entrega até entender a causa.
- Teste de **defeito conhecido** continuar vermelho **não** bloqueia (é o esperado);
  ele só vira bloqueio depois de corrigido, se regredir.

**Como o time trata teste instável:**

- Teste que falha sem defeito real é tratado como **bug da suíte**, com a mesma
  prioridade de um bug de produto. Flaky que ninguém conserta mina a confiança na
  suíte inteira.
- Primeiro a gente tenta consertar a causa (espera fixa escondida, dependência de
  estado, seletor frágil). Retry existe para o ruído de ambiente, não para mascarar
  teste mal escrito.
- Se não der para estabilizar rápido, o teste é **quarentenado** (marcado e tirado do
  gate) com um card para consertar — nunca simplesmente ignorado e esquecido.

---

## Uma decisão técnica que outro QA sênior poderia contestar

**A decisão:** nos testes de **regressão** de API, eu afirmo o comportamento **atual**
(o `responseCode` no corpo = 200), tratando como "verde", em vez de afirmar o status
HTTP correto. A expectativa correta (HTTP 405/400, etc.) eu coloquei **só** na suíte de
**defeitos conhecidos**, que falha de propósito.

**A contestação legítima:** "Você está legitimando o bug. Seu teste de regressão fica
verde com a API devolvendo 200 para um erro — isso dá um falso senso de que o contrato
está ok, e um QA desatento vai achar que está tudo certo."

**Minha defesa:** são dois papéis diferentes e os dois precisam existir.

- A **regressão** serve para detectar **mudança não intencional**. Ela congela o
  comportamento atual para me avisar se algo mudou sem querer. Se eu colocasse a
  expectativa correta ali, a regressão ficaria permanentemente vermelha e perderia a
  função — vermelho constante vira ruído e some na média.
- A **suíte de defeitos conhecidos** é quem guarda a expectativa correta. Ela está
  vermelha hoje de propósito, aponta para o item do relatório, e é o gatilho de "foi
  corrigido" quando virar verde. Nada fica escondido: o defeito está documentado, com
  evidência, e com um teste que o prova.
- Além disso, deixei explícito no código: o cliente de API tem um comentário dizendo
  que valida o `responseCode` no corpo justamente porque o HTTP está errado (DEF-001),
  e cada teste de regressão referencia isso.

Ou seja, a regressão não "aprova" o bug — ela observa o estado atual, enquanto a suíte
de defeitos conhecidos cobra o estado correto. Separar os dois é o que me deixa ter
uma suíte verde confiável **e** uma lista viva do que falta corrigir, sem misturar as
duas coisas. Um sênior pode preferir marcar esses casos de regressão como "pendentes"
em vez de verdes — é um meio-termo válido, e eu toparia a conversa; mas o princípio de
separar "o que é" de "o que deveria ser" eu defendo.

---

## Decisão de arquitetura (resumo)

Escolhi **App Actions + mapa central de seletores**, com estado montado pela API, em
vez de Page Objects clássicos. O raciocínio e a justificativa completos estão no
[README](README.md) e nos comentários do código em
[`support/selectors/index.js`](cypress/support/selectors/index.js) e
[`support/actions/`](cypress/support/actions/). Em uma frase: POM tende a virar
god-object e herança frágil; App Actions mantêm o teste lendo como intenção do usuário,
e centralizar os seletores me dá o ganho de manutenção do POM sem a cerimônia dele.
