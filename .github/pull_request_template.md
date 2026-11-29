<!--
Preencha o template. Ele existe para a revisão ser rápida e justa.
PR sem descrição volta sem revisão.
-->

## O que este PR faz

<!-- Em uma ou duas frases: que cenário/frente este PR cobre ou corrige? -->

## Tipo

- [ ] Novo teste (smoke / regressão)
- [ ] Teste de defeito conhecido (`known-defect`)
- [ ] Mudança na base compartilhada (`support/`, config, CI)
- [ ] Correção de teste instável (flaky)
- [ ] Documentação

## Frente

- [ ] Pedido e fatura
- [ ] Conta e dado pessoal
- [ ] Carrinho
- [ ] Contrato de API

## Como rodou

<!-- Comando usado e resultado. Cole o resumo do run. -->

```
npm run test:... ->  X passing
```

## Checklist (as regras da base)

- [ ] Teste independente, roda sozinho e em qualquer ordem
- [ ] Sem `cy.wait(ms)` fixo — espera por elemento/estado
- [ ] Dado dinâmico (produto/preço da API; usuário da fábrica) — nada chumbado
- [ ] Limpa os dados que cria, inclusive quando falha
- [ ] `baseUrl` + caminho relativo — sem URL absoluta
- [ ] Sem credencial no código
- [ ] Seletores estáveis e centralizados em `support/selectors`
- [ ] `npm run lint` limpo
- [ ] `describe`/`it` com nome claro + tags

## Se for `known-defect`

- [ ] Cabeçalho aponta para o item do relatório (`DEF-xxx`)
- [ ] O teste **falha hoje** (é essa a intenção)

## Observações para quem revisa

<!-- Algo que ajude a revisão: decisão que você tomou, dúvida, trade-off. -->
