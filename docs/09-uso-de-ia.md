# Uso de IA no desafio

Usei IA, sim, e vou ser direto sobre como. A forma curta: **o pensamento foi meu, a
parte braçal foi acelerada por IA.** A leitura do desafio, a análise de risco, a
estratégia, o teste exploratório antes de automatizar, a decisão de aceite e as
escolhas de arquitetura são minhas. A IA entrou onde o trabalho é repetitivo e de
baixo julgamento: transformar decisão em código boilerplate, formatar, repetir
estrutura.

É assim que eu já trabalho e é como eu levaria para o time: IA como alavanca de
produtividade, com o QA no comando e assinando o resultado.

---

## Qual ferramenta e em quais etapas

Usei um assistente de IA com acesso ao terminal e ao repositório, nestas etapas:

| Etapa                                  | O que foi meu                                                         | Onde a IA acelerou                                              |
| -------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| Entender o desafio e o sistema         | Leitura, interpretação do escopo, definição do que importa            | —                                                               |
| Análise de risco e estratégia          | Priorização das frentes, premissas, perguntas ao PO                   | Organizar o texto depois de eu definir o conteúdo               |
| Teste exploratório / caça aos defeitos | Decidir o que sondar na API e na tela, interpretar cada resposta      | Rodar os `curl` e tabular as respostas                          |
| Framework                              | Decisão de arquitetura (App Actions, isolamento, config por ambiente) | Escrever o boilerplate de cada camada a partir da minha decisão |
| Specs                                  | Definir o que cada teste prova                                        | Escrever a repetição de estrutura dos specs                     |
| Documentos                             | A tese de cada documento, o veredito, a defesa das decisões           | Rascunho e formatação                                           |

A fronteira que respeitei: **IA não decide aceite, não decide severidade e não escolhe
arquitetura.** Isso é julgamento, e julgamento é meu.

---

## Instrução própria (está no repositório)

Criei uma instrução reutilizável do time em
[`docs/ia/instrucao-de-automacao.md`](ia/instrucao-de-automacao.md). É a régua que
codifica as regras da base (sem `cy.wait`, dado dinâmico, limpeza, App Actions,
seletores centralizados) em um formato que a pessoa cola como contexto antes de pedir
um teste para a IA.

**Como funciona:** o QA descreve o comportamento em linguagem de negócio, cola a
instrução, e a IA devolve um rascunho já no nosso padrão — em vez de um teste genérico
cheio de `cy.wait` e URL absoluta que teria que ser refeito. No fim da instrução tem um
**checklist de revisão humana obrigatório**, porque a saída é rascunho, não entrega.

---

## Como o time usaria no dia a dia (e como eu garanto a qualidade)

- **Uso:** gerar o primeiro rascunho de um spec, de uma App Action ou de um schema;
  revisar o próprio PR antes de pedir revisão humana; explicar um erro de teste.
- **Garantia de qualidade, em três camadas:**
  1. **A instrução** já restringe o que a IA produz (menos chance de sair fora do
     padrão).
  2. **O checklist humano** no fim da instrução é obrigatório antes de abrir PR.
  3. **Os portões que já existem** não mudam: lint, CI e revisão de outro QA valem
     igual, tenha o teste sido escrito por pessoa ou por IA. A régua de aprovação é a
     mesma.
- **O limite que eu deixo claro para o time:** IA escreve rascunho; QA decide, roda,
  entende e assina. Ninguém faz merge de código que não entende só porque "a IA fez".

---

## O que a IA errou e como eu percebi

Dois exemplos reais deste próprio trabalho:

1. **O cliente de API quebrou no primeiro corte.** A primeira versão assumiu que
   `res.body.responseCode` viria como JSON já convertido. Ao **rodar**, os testes de
   contrato falharam com "expected undefined to equal 200". Peguei o erro porque executo
   o que é gerado, não porque li e achei bonito. A causa era real e virou achado: a API
   manda `Content-Type: text/html`, então o Cypress não converte o JSON sozinho (isso é
   o próprio DEF-002). Corrigi fazendo o parsing manual no cliente, com um comentário
   explicando o porquê. A IA tinha "assumido" o caminho feliz; quem fechou o buraco foi
   rodar e investigar.

2. **A tendência de "aprovar" o comportamento atual.** O rascunho inicial de testes de
   API afirmava o que a API faz hoje (200 para tudo) como se fosse o certo. Essa é a
   decisão que **eu** tomei diferente: separei regressão (o que é) de defeitos
   conhecidos (o que deveria ser), para não legitimar o bug. Isso está defendido no
   [`DECISOES.md`](../DECISOES.md). IA não tem o contexto de risco e de LGPD para fazer
   essa separação; eu tenho.

Também corrigi, ao longo do caminho, seletores que a IA chutou (confirmei os reais
contra o site) e simplifiquei texto que saiu prolixo.

---

## O que revisei ou reescrevi antes de entregar

- **Rodei a suíte inteira** contra o site real e confirmei o resultado esperado de cada
  camada: smoke e regressão verdes, defeitos conhecidos vermelhos pelo motivo certo.
  Nada aqui é código que "deveria funcionar" — funciona, e eu vi funcionar.
- **Fiz uma segunda passada de auditoria, mais funda**, depois da primeira entrega. Eu
  decidi o que valia sondar (tráfego sem HTTPS, páginas de erro, quantidade fora de
  faixa, as 14 APIs da lista) e interpretei cada resposta; a IA só executou as sondagens
  e tabulou. Essa passada achou três defeitos que faltavam — login/PII sem HTTPS,
  `DEBUG=True` em produção e o pedido com total negativo — e completou a cobertura das
  APIs. É o tipo de profundidade que não sai de um prompt genérico: sai de saber onde
  procurar.
- **Validei cada defeito com evidência real** (`curl`), e descartei o que eu não
  conseguia provar. Preferi menos defeitos, todos sólidos.
- **Reescrevi os documentos na minha voz** e cortei o que estava genérico. O veredito de
  aceite, a priorização de risco e a defesa das decisões são o que eu realmente penso,
  não um texto de template.
- **Confirmei as regras do ambiente** em tudo: dado fictício, prefixo `QA_`, e-mail
  único, e apaguei todas as contas que criei (inclusive as de evidência manual).

Resumindo a minha postura, que é a que eu quero no time: a IA me fez andar mais rápido,
mas cada decisão, cada severidade e cada linha que entrou aqui passou por mim.
