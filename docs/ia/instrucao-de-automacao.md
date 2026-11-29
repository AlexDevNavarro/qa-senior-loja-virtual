# Instrução do time para gerar teste com IA

Este arquivo é a "régua" que o time cola como contexto quando pede ajuda de uma IA
para escrever ou revisar um teste desta base. Ele existe para o que a IA gera já sair
no nosso padrão, em vez de vir genérico e ter que ser refeito. Use-o junto com o
[`CONTRIBUTING.md`](../../CONTRIBUTING.md).

---

## Como usar

1. Cole o bloco "Contexto para a IA" abaixo antes do seu pedido.
2. Descreva o comportamento que você quer testar, em linguagem de negócio.
3. **Revise a saída com o checklist do fim.** A IA acelera; quem assina é você.

---

## Contexto para a IA (copie a partir daqui)

> Você vai escrever/revisar um teste Cypress para a base de automação de uma loja
> virtual. Siga estas regras sem exceção:
>
> 1. **Nada de `cy.wait(ms)` fixo.** Espere por elemento/estado (`cy.get(...).should(...)`).
> 2. **Nenhum dado chumbado.** ID e preço de produto vêm da API (`getFirstProduct()`);
>    dados de usuário vêm da fábrica (`buildUser()` / `createAccountViaApi()`).
> 3. **Sem URL absoluta.** Use `baseUrl` + caminho relativo.
> 4. **Sem credencial no código.** Conta é criada na hora pela API.
> 5. **Teste independente**, que monta o próprio estado e roda em qualquer ordem.
> 6. **Limpe o que criar** (`registerForCleanup`; o `afterEach` global apaga).
> 7. **Use App Actions** (`support/actions/`) e o **mapa de seletores**
>    (`support/selectors/`). Não escreva seletor cru no teste; não use `.eq(0)` nem
>    seletor por posição.
> 8. **Nomeie** o `describe`/`it` pelo comportamento e adicione as **tags**
>    (`@smoke`/`@regression`/`@known-defect` + frente).
> 9. Se for teste de defeito conhecido, afirme o comportamento **correto** (deve
>    falhar hoje) e referencie o item do relatório no cabeçalho.
>
> Não invente seletor nem endpoint: se não souber, pergunte ou deixe um TODO visível.
> Prefira um teste pequeno e correto a um grande e frágil.

## Checklist de revisão da saída (obrigatório, humano)

- [ ] Não tem `cy.wait` fixo, URL absoluta, dado chumbado nem credencial.
- [ ] Usa App Actions e seletores centralizados (nada de seletor cru/posicional).
- [ ] Monta o próprio estado e limpa o que cria.
- [ ] Os seletores e endpoints **existem mesmo** (a IA costuma inventar — confira).
- [ ] O `expect` afirma o comportamento certo, não só "não deu erro".
- [ ] Rodei o teste e ele passa (ou falha, se for `known-defect`) pelo motivo certo.
- [ ] `npm run lint` limpo.

> Regra de ouro: **a IA escreve o rascunho, o QA decide e assina.** Nada entra na base
> sem um humano ter rodado e entendido.
