# QA Sênior — Base de automação da loja virtual

[![CI](https://github.com/AlexDevNavarro/qa-senior-loja-virtual/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexDevNavarro/qa-senior-loja-virtual/actions/workflows/ci.yml)

Base de automação de testes para a loja virtual usada no desafio
([automationexercise.com](https://www.automationexercise.com)). A suíte cobre o
caminho de compra, conta e dados pessoais, carrinho e o contrato da API, e é
pensada para **outro QA do time manter** depois.

> **Entregas do desafio (parecer, estratégia, defeitos, code review, plano, decisões,
> uso de IA):** mapa completo em [`docs/README.md`](docs/README.md). Decisões técnicas
> em [`DECISOES.md`](DECISOES.md).

**Estado da suíte (última execução contra o site real):** 29 testes verdes
(3 smoke + 26 regressão, cobrindo as 14 APIs da lista) e 9 specs de defeito
conhecido (14 testes) vermelhos de propósito — um por defeito ainda aberto no
[relatório](docs/03-relatorio-de-defeitos.md).

---

## O que tem aqui

```
cypress/
  e2e/
    smoke/            # caminhos críticos mínimos (roda antes de tudo)
    regression/       # cobertura por frente
      api-contract/   # contrato das APIs + validação por schema
      carrinho/
      conta/
      pedido-fatura/  # compra de ponta a ponta
    known-defects/    # 1 teste por defeito; falham HOJE e apontam o item do relatório
  support/
    actions/          # App Actions (intenção do usuário: "crie conta", "compre")
    api/              # cliente da API + validador de schema
    factories/        # fábrica de dados fictícios, únicos por execução
    selectors/        # mapa central de seletores
  config/             # 1 arquivo por ambiente (production, staging...)
  fixtures/schemas/   # JSON Schemas do contrato
```

A decisão de arquitetura (App Actions + seletores centralizados, estado montado
pela API) está justificada em [`DECISOES.md`](DECISOES.md).

---

## Rodando do zero

Pré-requisitos: **Node 18+** e npm.

```bash
# 1. instalar dependências
npm install

# 2. (opcional) variáveis locais — este site público não exige credenciais
cp .env.example .env

# 3. rodar o portão verde (smoke + regressão, headless)
npm test

# modo interativo (abre o Cypress)
npm run cy:open
```

Não há credencial nenhuma no repositório. Qualquer segredo (em outro ambiente)
viria de `.env` ou do cofre do CI, nunca commitado.

---

## Scripts

| Script                       | O que faz                                                  |
| ---------------------------- | ---------------------------------------------------------- |
| `npm test`                   | portão verde: smoke + regressão (deve passar)              |
| `npm run test:all`           | tudo, inclusive known-defects (então "falha" de propósito) |
| `npm run test:smoke`         | só o smoke                                                 |
| `npm run test:regression`    | só regressão                                               |
| `npm run test:api`           | só o contrato de API                                       |
| `npm run test:known-defects` | reproduz os defeitos conhecidos (devem **falhar**)         |
| `npm run cy:open`            | modo interativo                                            |
| `npm run lint`               | ESLint                                                     |
| `npm run format`             | Prettier                                                   |

> Filtro por tag ad-hoc (recorte que cruza pastas) continua disponível via
> `@cypress/grep`, por exemplo `npx cypress run --env grepTags=@api`.

### Trocando de ambiente

A mesma suíte roda em outra URL só mudando a variável — nada de editar teste:

```bash
npx cypress run --env configFile=staging
# ou sobrescrevendo direto a URL:
CYPRESS_BASE_URL=https://outra-url npx cypress run
```

Cada ambiente é um arquivo em [`cypress/config/`](cypress/config/).

---

## Os testes de "defeito conhecido"

Cada arquivo em [`cypress/e2e/known-defects/`](cypress/e2e/known-defects/) afirma
o comportamento **correto** e, por isso, **falha hoje** — apontando no cabeçalho
para o item correspondente em
[`docs/03-relatorio-de-defeitos.md`](docs/03-relatorio-de-defeitos.md). Quando a
empresa contratada corrigir o defeito, o teste passa a verde e vira regressão.
É assim que a suíte "prova" que cada defeito ainda existe:

```bash
npm run test:known-defects   # esperado: falhas (uma por defeito aberto)
```

---

## Regras do ambiente (respeitadas pela suíte)

- Todo dado é fictício; e-mail único por execução em domínio de exemplo.
- Nome de conta sempre começa com `QA_`.
- Toda conta criada é **apagada ao fim de cada teste**, mesmo quando o teste falha.
- Nada de teste de carga/estresse — a suíte roda em volume normal.
