# Code review — PR `cypress/e2e/carrinho.cy.js`

**Autor do PR:** QA pleno do time
**Revisor:** eu (QA líder)
**Veredito:** 🔴 **Solicito alterações — não aprovo para merge.**

Abri a revisão no próprio GitHub (um comentário por problema, inline) no
[PR #1 deste repositório](https://github.com/AlexDevNavarro/qa-senior-loja-virtual/pull/1).
Reproduzo aqui o conteúdo, porque nem todo mundo do time vai abrir o PR, e porque
faz parte da entrega do desafio.

> Observação: como autor e revisor são a mesma conta (é o meu repositório do
> desafio), o GitHub não permite marcar formalmente "Request changes"; o veredito
> de bloqueio está registrado no corpo da revisão e em cada comentário.

Antes de tudo, o importante: o teste **tem valor** — cobre adicionar, conferir e
remover do carrinho, que é cenário real. O problema é que, do jeito que está, ele
fere várias regras da nossa base (ambiente, isolamento, dados, espera fixa) e vai
ser instável e difícil de manter. Então a direção é boa; a execução precisa voltar.

Legenda: 🔴 bloqueia aprovação · 🟡 não bloqueia, mas quero resolvido antes do
próximo PR.

---

## Comentários

### 🔴 1. URLs absolutas chumbadas em todo `cy.visit`

```js
cy.visit('https://www.automationexercise.com/products');
```

**Motivo:** amarra o teste a um único ambiente. Não roda em staging nem em outra
URL, e a nossa regra é "a mesma suíte roda em outra URL só com variável de ambiente".
**Sugestão:** configurar `baseUrl` e usar caminho relativo: `cy.visit('/products')`.
**Bloqueia:** sim.

### 🔴 2. Espera fixa (`cy.wait(5000)`)

```js
cy.wait(5000)
...
cy.wait(2000)
...
cy.wait(3000)
```

**Motivo:** `sleep` fixo é proibido na nossa base. Ou é tempo demais (teste lento à
toa) ou de menos (flaky quando o ambiente está lento, e esse ambiente dá 503). Além
disso o lint vai barrar (`cypress/no-unnecessary-waiting`).
**Sugestão:** esperar o elemento/estado, não o relógio. O Cypress já faz retry em
`cy.get(...).should(...)`. Para a navegação pós-ação, assertar o elemento da página
seguinte.
**Bloqueia:** sim.

### 🔴 3. Credenciais reais no código

```js
cy.get('[data-qa="login-email"]').type('teste.qa@gmail.com');
cy.get('[data-qa="login-password"]').type('Senha@123');
```

**Motivo:** três regras feridas de uma vez: credencial no repositório, dado que não
é fictício (`@gmail.com` real) e dependência de uma conta que já exista no ambiente.
Se essa conta mudar de senha ou for apagada, o teste quebra para todo mundo.
**Sugestão:** criar a conta pela API na hora, com a fábrica de dados
(`createAccountViaApi()`), e-mail único em `example.com`, prefixo `QA_`. Nunca
credencial literal.
**Bloqueia:** sim.

### 🔴 4. ID e valor de produto chumbados

```js
cy.get('#product-1').should('exist');
cy.get('.cart_total_price').should('contain', 'Rs. 500');
```

**Motivo:** nossa regra é "nenhum ID de produto ou valor escrito fixo no teste:
obtenha da API". `#product-1` e `Rs. 500` quebram quando o catálogo muda, e o
"Rs. 500" é um palpite sobre o preço, não uma conferência.
**Sugestão:** pegar o produto da API (`getFirstProduct()`), usar `produto.id` no
seletor e conferir **total = preço unitário × quantidade**, com o preço vindo da
própria API.
**Bloqueia:** sim.

### 🔴 5. Testes dependentes entre si

**Motivo:** o `it('remove produto')` só funciona se o `it('adiciona produto')` tiver
rodado antes (depende do carrinho já ter item), e o `it('faz login...')` depende de
um carrinho de visitante pré-existente. Se um roda sozinho, ou a ordem muda, quebra.
Nossa regra é teste independente, cada um com o próprio estado.
**Sugestão:** cada `it` monta o que precisa (adiciona o produto antes de remover).
**Bloqueia:** sim.

### 🔴 6. Sem limpeza de dados

**Motivo:** o teste faz login e deixa a conta e o carrinho sujos no ambiente
compartilhado. A regra é limpar o que criou, inclusive quando o teste falha.
**Sugestão:** usar o `afterEach` de limpeza da base (`registerForCleanup` + a conta
criada pela API some automaticamente ao fim).
**Bloqueia:** sim.

### 🟡 7. Seletores por posição e por estrutura

```js
cy.get('.productinfo > .btn').eq(0).click();
cy.get('.modal-footer > .btn').click();
```

**Motivo:** `.eq(0)` e `>` dependem de ordem e de estrutura do HTML; quebram quando
o layout muda. Frágil.
**Sugestão:** seletor estável e intencional, tipo `a.add-to-cart[data-product-id="<id>"]`,
centralizado no mapa de seletores.
**Bloqueia:** não, mas quero no padrão.

### 🟡 8. `click({ force: true })` escondendo problema

```js
cy.get('.cart_quantity_delete').click({ force: true });
```

**Motivo:** `force: true` pula as checagens de visibilidade/actionability do Cypress.
Às vezes é legítimo, mas aqui parece estar mascarando o fato de o seletor pegar algo
que não está pronto. O lint marca isso (`cypress/no-force`).
**Sugestão:** selecionar o botão de remover da linha certa (pelo id do produto) e
clicar sem `force`.
**Bloqueia:** não.

### 🟡 9. Senha aparece no log/vídeo

**Motivo:** `type('Senha@123')` sem `{ log: false }` deixa a senha visível no command
log e no vídeo da execução.
**Sugestão:** `cy.get(...).type(senha, { log: false })`.
**Bloqueia:** não.

### 🟡 10. Nomenclatura

**Motivo:** `describe('Carrinho')` e `it('adiciona produto')` são genéricos. Nosso
padrão ([`CONTRIBUTING.md`](../CONTRIBUTING.md)) pede nome que descreva o
comportamento e a frente, e a tag (`@regression`).
**Sugestão:** `describe('Carrinho - visitante', { tags: ['@regression', '@cart'] })`
e `it('adiciona um produto e o carrinho reflete produto, preço e total')`.
**Bloqueia:** não.

---

## Resumo do veredito

Seis itens bloqueiam (ambiente, espera fixa, credenciais, dado fixo, dependência
entre testes, limpeza). São exatamente os pontos que separam um teste que "passou na
minha máquina" de um teste que o time mantém. Seguro para conversar com o autor: o
cenário está certo, vamos só colocar no padrão juntos — bom momento para ele aprender
a base.

---

## Teste reescrito no nosso padrão

A versão reescrita vive em
[`cypress/e2e/regression/carrinho/carrinho.cy.js`](../cypress/e2e/regression/carrinho/carrinho.cy.js).
O que mudou, ponto a ponto:

- `baseUrl` + caminhos relativos (roda em qualquer ambiente).
- Zero `cy.wait` fixo — espera por elemento/estado.
- Conta e produto vindos da API; nada de credencial nem de id/valor chumbado.
- Cada `it` monta o próprio estado (independentes).
- Limpeza automática no `afterEach`.
- Seletores estáveis e centralizados.
- Asserção que confere o cálculo: **total = preço × quantidade**.

```js
import { addProductToCart, openCart, removeProduct } from '../../../support/actions/cartActions';
import { getFirstProduct, priceToNumber } from '../../../support/actions/catalogActions';
import { selectors } from '../../../support/selectors';

describe('Carrinho - visitante', { tags: ['@regression', '@cart'] }, () => {
  it('adiciona um produto e o carrinho reflete produto, preco e total', () => {
    getFirstProduct().then((produto) => {
      addProductToCart(produto.id);
      openCart();

      cy.get(selectors.cart.rowById(produto.id)).should('exist');

      cy.get(selectors.cart.quantityByRow(produto.id))
        .invoke('text')
        .then((qtdText) => {
          const qtd = Number(qtdText.trim());
          const precoUnit = priceToNumber(produto.price);
          cy.get(selectors.cart.totalByRow(produto.id))
            .invoke('text')
            .then((totalText) => {
              expect(priceToNumber(totalText)).to.eq(precoUnit * qtd);
            });
        });
    });
  });

  it('remove o produto e o carrinho fica vazio', () => {
    getFirstProduct().then((produto) => {
      addProductToCart(produto.id);
      openCart();
      removeProduct(produto.id);
      cy.get(selectors.cart.emptyCart).should('be.visible');
    });
  });
});
```
