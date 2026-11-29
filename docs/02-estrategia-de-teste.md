# Estratégia de teste — Loja virtual

Como não existe documento de requisitos, esta estratégia define o que eu considero
comportamento esperado, em que ordem ataco cada risco, o que vale a pena automatizar
por API, por tela ou deixar manual, e o que eu perguntaria ao PO antes de bater o
martelo. As premissas que assumi estão no fim.

---

## 1. Riscos por frente, em ordem de prioridade

Ordenei pela combinação **impacto no negócio × probabilidade de estar quebrado**.
Comecei pela API porque a tela e a API compartilham o mesmo back-end: um problema
de contrato aparece em tudo que consome a API, e é mais barato de achar ali.

### 1º — Conta e dado pessoal (prioridade máxima)

O maior risco não é a loja deixar de vender; é ela vazar dado de cliente. Para o
Comitê, um incidente de privacidade é pior que uma indisponibilidade. Por isso
essa frente vem primeiro, mesmo não sendo a mais "visível".

- Exposição de dado pessoal sem autenticação.
- Enumeração de contas (descobrir quem é cliente).
- Validação de cadastro (e-mail e senha).
- Ciclo de vida da conta: criar, logar, consultar, apagar.

_(Confirmado e com evidência: dado pessoal exposto sem login (DEF-003), login e
dados sem HTTPS (DEF-008), enumeração de contas (DEF-004) e cadastro sem validação
de e-mail/senha (DEF-005).)_

### 2º — Pedido e fatura

É o que gera receita. Se a compra falha ou a fatura sai errada, a loja não cumpre
o propósito e ainda gera disputa com o cliente.

- Compra de ponta a ponta (conta pela API, compra pela tela).
- Conferência de total e de fatura (bate com o que foi comprado?).
- Pedido criado com o item e o valor certos.
- Validação de regra de negócio no valor (quantidade/total).

_(Confirmado: o carrinho aceita quantidade negativa e fecha o pedido com total
negativo — DEF-010.)_

### 3º — Contrato da API

A "parte de trás". Não é visível ao cliente, mas é o que quebra integrações e
monitoramento.

- Status HTTP condizente com o resultado.
- Formato e estrutura das respostas (schema).
- Métodos que não deveriam ser aceitos.

_(Confirmado: status HTTP e content-type fora do padrão (DEF-001, DEF-002), com a
agravante de dois formatos diferentes de 405; e `DEBUG=True` em produção expondo as
rotas internas (DEF-009). As 14 APIs da lista estão cobertas na suíte.)_

### 4º — Carrinho entre visitante e conta

Importante, mas o impacto de um erro aqui é menor e mais recuperável (o cliente
refaz o carrinho).

- Quantidade, total e remoção.
- O que acontece com o carrinho do visitante quando ele entra e sai da conta.

---

## 2. O que testo por API, por tela e o que fica manual

A regra que sigo: **monto estado pela API (rápido e estável) e valido pela tela só
o que é de tela.** Testar tudo pela interface é lento e quebra à toa; testar tudo
por API deixa passar o que o cliente realmente vê.

| Testo por…                | O quê                                                                                                                          | Por quê                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API**                   | Contrato (status, schema, métodos), ciclo de vida da conta, segurança de dado pessoal, validação de cadastro, busca de produto | É onde o risco mora e onde o teste é barato, determinístico e rápido. Segurança e contrato não têm "tela" para testar.                                                                                  |
| **Tela**                  | Compra de ponta a ponta, login e mensagens de erro, carrinho (total, remoção), cadastro duplicado                              | É o que o cliente vê e faz. Aqui o valor está em confirmar que a jornada funciona de verdade no navegador.                                                                                              |
| **Manual / exploratório** | Primeira passada em cada frente antes de automatizar, acessibilidade, layout, usabilidade do checkout, comportamento sob 503   | Coisas que dependem de julgamento humano ou que ainda não valem o custo de automação. Eu exploro a frente na mão primeiro, entendo o comportamento, e só depois automatizo o que é estável e repetível. |

**Por que a compra é por tela e não por API:** a frente 1 do escopo pede
explicitamente a compra _pela tela_, e faz sentido — é a jornada real do cliente.
Então a conta nasce pela API (não quero gastar 30 segundos cadastrando pela tela em
todo teste), mas a compra em si é clicada, porque é isso que o cliente faz.

---

## 3. Perguntas que eu levaria ao PO

Para cada uma, digo como a resposta muda o meu teste. Enquanto não tenho a resposta,
sigo pela premissa (seção 4).

1. **A consulta de dados do cliente deveria ser pública ou autenticada?**
   Minha premissa é que é autenticada. Se o PO disser que por algum motivo é pública,
   o DEF-003 deixa de ser bug e vira uma decisão de produto que eu questionaria por
   escrito (LGPD) — mas aí o teste de segurança muda de "deve negar" para "deve
   limitar quais campos retorna".

2. **Qual a política de senha?** Hoje aceita 1 caractere. Se o PO definir mínimo de
   tamanho e complexidade, eu transformo isso em casos de teste de borda. Se disser
   que não há política, registro como risco aceito e removo o DEF-005 do bloqueio.

3. **Preço: a loja vai operar em mais de uma moeda?** Se sim, o DEF-006 (preço só
   como texto) sobe de prioridade, porque multimoeda fica inviável. Se é só INR para
   sempre, continua sendo melhoria de baixa prioridade.

4. **O status HTTP "errado" é intencional por compatibilidade com algum cliente
   legado?** Se algum sistema já depende de receber 200 sempre, a correção do DEF-001
   precisa de versionamento da API, e meu plano de reteste inclui os dois formatos.

5. **O carrinho do visitante deve se juntar ao da conta no login, ou ser substituído?**
   Isso define o resultado esperado da frente 4. Hoje testo a premissa de que ele se
   mantém; a resposta decide se o esperado é "mantém", "mescla" ou "zera".

6. **Qual o volume esperado em produção?** Define se o 503 que vi no ambiente
   compartilhado é um problema de capacidade real a endereçar ou só característica do
   ambiente de teste.

---

## 4. Premissas que adotei onde faltou regra

Sem requisitos, assumi o seguinte. Está tudo aqui para o PO contestar.

- **Dado pessoal exige autenticação**, e cada um só vê os próprios dados.
- **Todo o tráfego é por HTTPS** (HTTP redireciona), credencial e dado nunca em texto puro.
- **Páginas de erro não vazam detalhe interno** (produção roda com debug desligado).
- **Quantidade de item é inteiro ≥ 1**; o pedido nunca tem total negativo.
- **Status HTTP deve refletir o resultado** (200/201 sucesso, 4xx erro de cliente,
  5xx erro de servidor); o código no corpo é detalhe adicional, não substituto.
- **Respostas JSON usam `Content-Type: application/json`.**
- **Cadastro valida formato de e-mail e uma política mínima de senha.**
- **Total do carrinho = soma de (preço unitário × quantidade).**
- **Moeda única (INR)** até que se diga o contrário.
- **O carrinho do visitante se mantém** ao entrar na conta.
- **O ambiente é compartilhado e instável**, então todo teste cria o próprio dado,
  limpa o que criou e não depende de dado pré-existente.

---

## 5. Como a estratégia vira automação

A tradução dessas prioridades para a suíte está em três camadas:

- **Smoke** — caminhos críticos mínimos, roda antes de tudo.
- **Regressão** — uma pasta por frente, na ordem de prioridade acima.
- **Defeitos conhecidos** — um teste por defeito aberto, que falha de propósito até
  a correção chegar.

O detalhe de arquitetura e das decisões técnicas está em
[`DECISOES.md`](../DECISOES.md).
