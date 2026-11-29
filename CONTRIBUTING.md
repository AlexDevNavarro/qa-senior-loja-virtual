# Como contribuir com a base de automação

Este guia é para os QAs do time. A ideia é que qualquer pessoa consiga adicionar um
teste e abrir um PR sem precisar perguntar "como é que faz aqui". Se algo não estiver
coberto, pergunta e a gente atualiza este arquivo.

---

## Como nomear e organizar um teste novo

### Onde o arquivo vai

A pasta diz a intenção do teste:

```
cypress/e2e/
  smoke/          -> caminho crítico mínimo, roda antes de tudo
  regression/
    <frente>/     -> cobertura da frente (pedido-fatura, conta, carrinho, api-contract)
  known-defects/  -> um teste por defeito aberto; falha de propósito
```

- Teste de uma frente de negócio → `regression/<frente>/`.
- Caminho crítico curto que, se quebrar, invalida o resto → `smoke/`.
- Teste que prova que um defeito ainda existe → `known-defects/` (ver seção própria).

### Nome do arquivo

- `kebab-case`, descrevendo o assunto: `compra-ponta-a-ponta.cy.js`, `login-e-validacao.cy.js`.
- Um assunto por arquivo. Se o arquivo está virando um "faz tudo", quebra em dois.

### Nome do `describe` e do `it`

- `describe`: a frente e o contexto — `describe('Carrinho - visitante', ...)`.
- `it`: o comportamento esperado, em frase, do ponto de vista de quem usa —
  `it('adiciona um produto e o carrinho reflete produto, preço e total')`.
- Evite nome genérico (`it('testa carrinho')`) e nome que descreve o passo em vez do
  resultado (`it('clica no botão')`).

### Tags (obrigatórias)

Todo teste leva pelo menos uma tag de nível, e as de frente ajudam a filtrar:

```js
describe('Pedido - compra de ponta a ponta', { tags: ['@regression', '@checkout'] }, () => { ... })
```

- Nível: `@smoke`, `@regression` ou `@known-defect`.
- Frente (opcional, mas recomendado): `@api`, `@account`, `@cart`, `@checkout`.

### Como o teste deve ser escrito (as regras inegociáveis)

1. **Independente.** Monta o próprio estado; roda sozinho, em qualquer ordem.
2. **Sem espera fixa.** Nada de `cy.wait(ms)`. Espera por elemento/estado.
3. **Dado dinâmico.** Nada de ID de produto ou preço chumbado — vem da API
   (`getFirstProduct()` e afins). Dado de usuário vem da fábrica (`buildUser()`).
4. **Limpa o que cria**, inclusive quando falha (`registerForCleanup` + `afterEach`).
5. **Sem URL absoluta.** `baseUrl` + caminho relativo, para rodar em qualquer ambiente.
6. **Sem credencial no código.** Conta criada na hora pela API; segredo (se houver)
   vem de `.env`/CI.
7. **Seletor estável e centralizado** no mapa de `support/selectors`. Nada de `.eq(0)`
   ou seletor por posição.
8. **Ação na linguagem do usuário.** Use/escreva App Actions
   (`addProductToCart`, `registerAndLogin`) em vez de repetir cliques no teste.

---

## O que um PR precisa para ser aprovado

Um PR só é aprovado quando:

- [ ] **Roda verde** localmente e no CI (`npm test`, ou o spec da pasta afetada durante o desenvolvimento).
- [ ] **Lint limpo** (`npm run lint`) — sem desabilitar regra sem justificar.
- [ ] **Segue as 8 regras** da seção acima (as 6 primeiras bloqueiam; as 2 últimas
      são fortemente recomendadas).
- [ ] **Não tem `cy.wait` fixo, URL absoluta, dado chumbado nem credencial.**
- [ ] **Limpa os dados** que cria.
- [ ] **Descrição do PR preenchida** (ver template), dizendo o que cobre e como rodou.
- [ ] **Um teste = um comportamento claro.** Nada de teste que "faz login e por
      acaso também testa o menu".
- [ ] **Se for `known-defect`**, aponta no cabeçalho para o item do relatório e
      realmente falha hoje.
- [ ] **Uma aprovação** de outro QA. Mudança na base compartilhada (`support/`,
      `cypress.config.js`, CI) pede a minha aprovação também.

Revisão é conversa, não carimbo. Quem revisa deixa um comentário por problema, com o
motivo e a sugestão, e diz se bloqueia ou não (exemplo real em
[`docs/05-code-review.md`](docs/05-code-review.md)).

---

## Quando um cenário vira automação e quando fica manual

Nem todo teste merece ser automatizado. A régua que usamos:

**Automatiza quando o cenário é:**

- **Repetível e estável** — o comportamento esperado não muda a cada release.
- **De regressão** — a gente vai querer rodar de novo a cada entrega.
- **Determinístico** — dá para afirmar o resultado sem julgamento humano.
- **De risco alto** — compra, conta, dado pessoal, contrato de API.
- **Chato de fazer na mão** — ciclo de vida de conta, conferência de total.

**Fica manual (ou exploratório) quando é:**

- **Julgamento humano** — usabilidade, layout, "isso está confuso?", acessibilidade
  na parte que precisa de olho e leitor de tela de verdade.
- **Exploratório** — primeira passada numa frente nova, antes de saber o que vale
  automatizar. A gente explora na mão, entende o comportamento, e **só então**
  automatiza o que ficou estável.
- **Uso único** — vai rodar uma vez só; o custo de automatizar não paga.
- **Instável por natureza** — depende de integração externa que vive fora do ar, ou
  de dado que não controlamos. Nesses casos, ou isola a dependência, ou deixa manual
  com o porquê registrado.

Regra prática: **exploratório primeiro, automação depois.** Automatizar um cenário que
a gente ainda não entende só gera teste frágil. E um teste automatizado que fica
instável e ninguém conserta é pior que não ter teste — ele some na média de falhas e
a gente para de confiar na suíte.
