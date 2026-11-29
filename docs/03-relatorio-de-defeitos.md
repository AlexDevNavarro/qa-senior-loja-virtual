# Relatório de defeitos — Loja virtual

**Para:** time de desenvolvimento da empresa contratada
**De:** QA — squad de sistemas esportivos
**Ambiente avaliado:** loja virtual pública (produção compartilhada), API e tela no mesmo sistema
**Período da análise:** 29/11/2026

Este documento volta para vocês com o que encontrei. Como vocês não conhecem o
nosso contexto, cada item está escrito para ser entendido sozinho: o que fiz, o
que eu esperava, o que aconteceu, o quanto pesa e o que eu precisaria ver
corrigido. Toda a evidência está em [`evidencias/`](evidencias/), e quase todo
defeito tem um teste automatizado que o reproduz (pasta
[`cypress/e2e/known-defects/`](../cypress/e2e/known-defects/)). A única exceção é o
DEF-007, que depende de carga do ambiente e por isso fica documentado por evidência,
sem um teste automatizado instável.

Como não existe documento de requisitos, o "resultado esperado" de cada item vem
das premissas que registrei na [estratégia de teste](02-estrategia-de-teste.md).
Onde a premissa é discutível, eu digo.

---

## Resumo

| ID                  | Título                                                             | Tipo                   | Severidade  | Frente               | Bloqueia produção? |
| ------------------- | ------------------------------------------------------------------ | ---------------------- | ----------- | -------------------- | ------------------ |
| [DEF-003](#def-003) | Dado pessoal exposto sem autenticação                              | Bug de segurança       | **Crítica** | Conta / dado pessoal | **Sim**            |
| [DEF-008](#def-008) | Login e dado pessoal trafegam sem HTTPS obrigatório                | Bug de segurança       | **Crítica** | Conta / infra        | **Sim**            |
| [DEF-004](#def-004) | Enumeração de contas pelo e-mail                                   | Bug de segurança       | Alta        | Conta / dado pessoal | **Sim**            |
| [DEF-009](#def-009) | `DEBUG=True` em produção expõe stacktrace e rotas internas         | Bug de segurança       | Alta        | Infra / API          | **Sim**            |
| [DEF-001](#def-001) | API responde sempre HTTP 200; código real fica no corpo            | Bug / contrato         | Alta        | API                  | Sim                |
| [DEF-010](#def-010) | Carrinho aceita quantidade negativa (total negativo, pedido fecha) | Bug / regra de negócio | Alta        | Carrinho / pedido    | Sim                |
| [DEF-002](#def-002) | Respostas JSON com `Content-Type: text/html`                       | Bug / contrato         | Média       | API                  | Não*               |
| [DEF-005](#def-005) | Cadastro aceita e-mail inválido e senha de 1 caractere             | Bug / regra faltando   | Média       | Conta                | Não                |
| [DEF-006](#def-006) | Preço só como texto (`"Rs. 500"`), sem valor e moeda estruturados  | Melhoria / risco       | Baixa       | Pedido / API         | Não                |
| [DEF-007](#def-007) | Erros de carga voltam como página HTML (503), fora do contrato     | Risco                  | Baixa       | API                  | Não                |

\* DEF-002 não bloquearia sozinho, mas na prática anda junto com o DEF-001 e com
a mesma correção.

**Cinco defeitos bloqueiam produção; quatro deles são de segurança/dado pessoal
(DEF-003, DEF-008, DEF-004, DEF-009) e um é de regra de negócio no valor do pedido
(DEF-010).** O resto é qualidade de contrato e de validação, importante mas
endereçável depois. Priorizei a tabela por severidade, não por ordem de descoberta.

---

<a id="def-001"></a>

## DEF-001 — A API responde sempre HTTP 200 e esconde o código real no corpo

- **Tipo:** bug de contrato
- **Severidade:** Alta
- **Frente:** Contrato da API
- **Evidência:** [`evidencias/api/def-001-*.md`](evidencias/api/) · Teste: [`known-defects/def-001-http-status-semantics.cy.js`](../cypress/e2e/known-defects/def-001-http-status-semantics.cy.js)

**Passos para reproduzir**

1. `POST https://automationexercise.com/api/productsList` (método não suportado por esse recurso).
2. Olhar o status HTTP da resposta e o corpo.

**Resultado esperado**
Status HTTP `405 Method Not Allowed`. O status HTTP é o canal padrão para o
cliente saber o que aconteceu.

**Resultado obtido**
Status HTTP `200 OK`, e o erro real aparece só no corpo:

```json
{ "responseCode": 405, "message": "This request method is not supported." }
```

O mesmo acontece com `PUT /brandsList` (405 no corpo, HTTP 200) e com
`POST /searchProduct` sem parâmetro (400 no corpo, HTTP 200).

Há ainda uma **inconsistência interna**: nos métodos errados que estão na lista
oficial, a API devolve HTTP 200 + `{"responseCode": 405}`; mas em métodos que a
lista não documenta (ex.: `GET /createAccount`, `GET /deleteAccount`), o framework
responde o HTTP 405 **nativo e correto**, com outro formato de corpo
(`{"detail": "Method \"GET\" not allowed."}`). Ou seja, a mesma situação ("método
não permitido") tem dois contratos diferentes — o cliente não tem como tratar de
forma consistente. Isso está mapeado no teste
[`metodos-nao-aceitos.cy.js`](../cypress/e2e/regression/api-contract/metodos-nao-aceitos.cy.js).

**Impacto para o negócio**
Qualquer sistema que consome essa API (um ERP, um gateway, um parceiro, o nosso
próprio monitoramento) decide sucesso/erro pelo status HTTP. Com tudo voltando
200, uma falha passa como sucesso: um pedido que não foi criado parece criado,
um alerta de erro 5xx nunca dispara, um retry automático nunca acontece. É o tipo
de problema que não aparece no teste feliz e estoura em integração.

**Sugestão de correção**
Mapear o `responseCode` do corpo para o status HTTP correspondente (200/201 para
sucesso, 400 para requisição inválida, 401/403 para autenticação/autorização,
404 para não encontrado, 405 para método não suportado). O corpo pode continuar
trazendo o detalhe; o status HTTP é que precisa ser verdadeiro.

---

<a id="def-002"></a>

## DEF-002 — Respostas JSON chegam com `Content-Type: text/html`

- **Tipo:** bug de contrato
- **Severidade:** Média
- **Frente:** Contrato da API
- **Evidência:** [`evidencias/api/def-001-get-productslist.md`](evidencias/api/def-001-get-productslist.md) (cabeçalho) · Teste: [`known-defects/def-002-content-type.cy.js`](../cypress/e2e/known-defects/def-002-content-type.cy.js)

**Passos para reproduzir**

1. `GET https://automationexercise.com/api/productsList`.
2. Ler o cabeçalho `Content-Type`.

**Resultado esperado**
`Content-Type: application/json`, porque o corpo é JSON.

**Resultado obtido**
`Content-Type: text/html; charset=utf-8`.

**Impacto para o negócio**
Cliente que faz o parsing com base no `Content-Type` (prática comum, e o padrão
de várias bibliotecas) não reconhece a resposta como JSON. Isso não é teórico:
nesta própria base de automação, o Cypress deixou de fazer o parsing automático
por causa desse cabeçalho e tivemos que tratar a resposta como texto antes de
convertê-la (ver comentário em [`apiClient.js`](../cypress/support/api/apiClient.js)).
É atrito garantido para qualquer integrador.

**Sugestão de correção**
Enviar `Content-Type: application/json` nas respostas JSON. Correção pequena e de
baixo risco; normalmente anda junto com o DEF-001.

---

<a id="def-003"></a>

## DEF-003 — Dado pessoal completo exposto sem autenticação

- **Tipo:** bug de segurança
- **Severidade:** **Crítica**
- **Frente:** Conta e dado pessoal
- **Evidência:** [`evidencias/api/def-003-pii-exposure.md`](evidencias/api/def-003-pii-exposure.md) · Teste: [`known-defects/def-003-exposicao-dado-pessoal.cy.js`](../cypress/e2e/known-defects/def-003-exposicao-dado-pessoal.cy.js)

**Passos para reproduzir**

1. Ter (ou criar) uma conta qualquer, por exemplo `qa_evid_...@example.com`.
2. Sem nenhum login, token ou sessão, chamar:
   `GET https://automationexercise.com/api/getUserDetailByEmail?email=<e-mail da conta>`.

**Resultado esperado**
Sem credencial válida, a API não pode devolver dado pessoal. O esperado é um
`401/403`, e em nenhuma hipótese o endereço, a data de nascimento ou a empresa de
outra pessoa.

**Resultado obtido**
Devolve o perfil **completo**, só com o e-mail e sem autenticação nenhuma:

```json
{
  "responseCode": 200,
  "user": {
    "name": "QA_Evid",
    "email": "qa_evid_...@example.com",
    "birth_day": "10",
    "birth_month": "5",
    "birth_year": "1990",
    "address1": "Rua Ficticia 123",
    "address2": "Apt 1",
    "company": "QA Co",
    "city": "Sampa",
    "state": "SP",
    "zipcode": "00000"
  }
}
```

**Impacto para o negócio**
Qualquer pessoa na internet, com um e-mail, recupera nome, data de nascimento e
endereço do titular. Combinado com o DEF-004 (descobrir quais e-mails têm conta),
isso permite montar uma base de clientes com dado pessoal. Além do risco de
fraude e engenharia social contra o cliente, é exposição de imagem para a loja.

Vale notar que **não é falta de mecanismo de autenticação no sistema** — as
operações de escrita da mesma conta exigem a senha (`PUT /updateAccount` e
`DELETE /deleteAccount` devolvem 404 "Account not found!" quando a senha está
errada, comportamento que validei). É justamente a **leitura** do perfil que não
pede nada. Essa inconsistência mostra que proteger o endpoint é viável e esperado,
e torna o defeito ainda mais claro.

**Risco à LGPD**
Dado pessoal (e dado que, cruzado, identifica a pessoa) sendo entregue sem
controle de acesso. Fere o dever de segurança do tratamento (art. 46) e o
princípio de que só quem tem base legal acessa o dado. É um incidente de
segurança comunicável à ANPD e ao titular (art. 48) se acontecer em produção com
dado real.

**Correção que eu exigiria (bloqueia produção)**

1. O endpoint passa a exigir autenticação e autorização: só o próprio titular
   (ou um papel administrativo com base legal) acessa o perfil.
2. Nunca retornar endereço, nascimento e documentos para quem não é o titular.
3. Enquanto não houver correção, o endpoint deveria ser desativado.

---

<a id="def-004"></a>

## DEF-004 — Enumeração de contas pelo e-mail

- **Tipo:** bug de segurança
- **Severidade:** Alta
- **Frente:** Conta e dado pessoal
- **Evidência:** [`evidencias/api/def-003-pii-exposure.md`](evidencias/api/def-003-pii-exposure.md) (resposta 200 para conta existente) + resposta 404 para inexistente · Teste: [`known-defects/def-004-enumeracao-de-contas.cy.js`](../cypress/e2e/known-defects/def-004-enumeracao-de-contas.cy.js)

**Passos para reproduzir**

1. Chamar `getUserDetailByEmail` com um e-mail que tem conta.
2. Chamar o mesmo com um e-mail que não tem conta.
3. Comparar as respostas.

**Resultado esperado**
A resposta não deveria permitir deduzir se o e-mail tem conta na loja.

**Resultado obtido**
Conta existente devolve `200` com o perfil; conta inexistente devolve
`{"responseCode": 404, "message": "Account not found with this email, try another email!"}`.
A diferença confirma, a cada chamada, se o e-mail é cliente. O mesmo vazamento
aparece no cadastro, que responde "Email Address already exist!".

**Impacto para o negócio**
Dá para varrer uma lista de e-mails e separar quem é cliente da loja — o primeiro
passo de uma campanha de phishing direcionada ou de fraude.

**Risco à LGPD**
"Fulano é cliente desta loja" já é dado pessoal. Entregá-lo a qualquer um é
tratamento sem base legal e sem segurança adequada.

**Correção que eu exigiria (bloqueia produção)**

1. Resolver junto com o DEF-003: com o endpoint autenticado, a enumeração some.
2. Em cadastro e recuperação de senha, usar mensagem neutra que não confirme a
   existência da conta.
3. Rate limiting para dificultar varredura.

---

<a id="def-005"></a>

## DEF-005 — Cadastro aceita e-mail inválido e senha de 1 caractere

- **Tipo:** bug / regra de validação faltando
- **Severidade:** Média
- **Frente:** Conta
- **Evidência:** [`evidencias/api/def-005-validacao-cadastro.md`](evidencias/api/def-005-validacao-cadastro.md)

**Passos para reproduzir**

1. `POST /api/createAccount` com `email=qa_bad_..._at_example.com` (sem `@`) e `password=1`.
2. Conferir a resposta e depois consultar a conta.

**Resultado esperado**
`400`, recusando o e-mail fora de formato e a senha fraca.

**Resultado obtido**
`{"responseCode": 201, "message": "User created!"}`. A conta é criada e fica
consultável. Só a ausência total do campo é barrada ("password parameter is
missing"); formato e força não são checados.

**Impacto para o negócio**
Base de clientes suja (e-mails que nunca recebem comunicação, porque não são
e-mails), senhas triviais que facilitam invasão de conta, e métricas de cadastro
infladas. Também abre espaço para criação de contas em massa.

**Sugestão de correção**
Validar formato de e-mail e uma política mínima de senha no servidor (não só no
front), devolvendo `400` com mensagem clara. Idealmente, confirmar o e-mail por
link antes de ativar a conta.

---

<a id="def-006"></a>

## DEF-006 — Preço só como texto (`"Rs. 500"`), sem valor e moeda estruturados

- **Tipo:** melhoria / risco
- **Severidade:** Baixa
- **Frente:** Pedido e fatura / API
- **Evidência:** [`evidencias/api/def-001-get-productslist.md`](evidencias/api/def-001-get-productslist.md) (campo `price`) · Teste: [`known-defects/def-006-preco-nao-numerico.cy.js`](../cypress/e2e/known-defects/def-006-preco-nao-numerico.cy.js)

**Passos para reproduzir**

1. `GET /api/productsList` e olhar o campo `price`.

**Resultado esperado (premissa)**
Preço como número (`500`) e moeda separada (`"INR"`), para o cliente calcular
total sem adivinhar o formato.

**Resultado obtido**
`"price": "Rs. 500"` — número, símbolo e moeda grudados em uma string.

**Impacto para o negócio**
Todo cálculo de total e toda conferência de fatura dependem de quebrar a string.
Isso é frágil (muda o formato, quebra o cálculo) e inviabiliza multimoeda. Hoje
trato isso na automação convertendo a string para número, mas é uma gambiarra que
a loja não deveria obrigar o cliente da API a fazer.

**Sugestão de correção**
Expor `price` numérico + `currency` no contrato. Manter a string formatada só
para exibição, se quiser.

---

<a id="def-007"></a>

## DEF-007 — Erros de carga voltam como página HTML (503), fora do contrato da API

- **Tipo:** risco
- **Severidade:** Baixa
- **Frente:** Contrato da API / infraestrutura

**Passos para reproduzir**

1. Chamar qualquer endpoint da API em um momento de pico.

**Resultado obtido**
Em vez de um erro JSON, volta uma página HTML "This website is under heavy load
(queue full)" com HTTP 503. Observado várias vezes durante a análise.

**Impacto para o negócio**
O cliente da API precisa de dois tratamentos de erro diferentes (JSON e HTML) e
pode quebrar ao tentar fazer parsing do HTML como JSON. Mistura indisponibilidade
de infra com contrato de aplicação.

**Sugestão de correção**
Padronizar a resposta de erro da API como JSON mesmo sob carga, e deixar a tela
servir o HTML. Observação: parte disso é característica do ambiente compartilhado
e não necessariamente do módulo entregue — registro como risco, não como bug de
aceite.

---

<a id="def-008"></a>

## DEF-008 — Login e dado pessoal trafegam sem HTTPS obrigatório

- **Tipo:** bug de segurança
- **Severidade:** **Crítica**
- **Frente:** Conta e dado pessoal / infraestrutura
- **Evidência:** [`evidencias/api/def-008-login-e-pii-sem-https.md`](evidencias/api/def-008-login-e-pii-sem-https.md) · Teste: [`known-defects/def-008-login-sem-https.cy.js`](../cypress/e2e/known-defects/def-008-login-sem-https.cy.js)

**Passos para reproduzir**

1. Acessar `http://automationexercise.com/login` (HTTP puro, sem `s`).
2. Enviar e-mail e senha pelo formulário por HTTP.
3. Consultar `http://automationexercise.com/api/getUserDetailByEmail?email=...` por HTTP.

**Resultado esperado**
Todo o site deveria forçar HTTPS: a URL HTTP redireciona (301/308) para HTTPS antes
de qualquer dado trafegar, e o servidor envia o cabeçalho `Strict-Transport-Security`
(HSTS). Credencial e dado pessoal nunca podem andar em texto puro.

**Resultado obtido**
Só a raiz `/` redireciona para HTTPS. As rotas `/login`, `/products` e as de API
respondem **HTTP 200 em texto puro**. O `POST` de login por HTTP retorna `302` com um
`sessionid` válido — ou seja, dá para autenticar inteiramente sem TLS. O
`getUserDetailByEmail` devolve o perfil por HTTP. **Não há cabeçalho HSTS.**

**Impacto para o negócio**
Em qualquer rede não confiável (Wi-Fi público, rede corporativa comprometida), um
intermediário lê e-mail, senha, cookie de sessão e dado pessoal do cliente em
trânsito. Com o `sessionid` capturado, sequestra a sessão. É o caminho clássico de
roubo de conta e de dado.

**Risco à LGPD**
Dado pessoal trafegando sem criptografia fere diretamente o dever de segurança do
tratamento (art. 46). Criptografia em trânsito é medida básica esperada; a ausência
dela, por si só, caracteriza tratamento inadequado.

**Correção que eu exigiria (bloqueia produção)**

1. Redirecionar todo HTTP para HTTPS (301) em todas as rotas, não só na raiz.
2. Enviar `Strict-Transport-Security` com `max-age` longo e `includeSubDomains`.
3. Marcar os cookies de sessão como `Secure`.

---

<a id="def-009"></a>

## DEF-009 — `DEBUG=True` em produção expõe stacktrace e rotas internas

- **Tipo:** bug de segurança (exposição de informação)
- **Severidade:** Alta
- **Frente:** Infraestrutura / API
- **Evidência:** [`evidencias/api/def-009-debug-true.md`](evidencias/api/def-009-debug-true.md) + captura [`evidencias/ui/def-debug-true-pagina-404.png`](evidencias/ui/def-debug-true-pagina-404.png) · Teste: [`known-defects/def-009-debug-exposto.cy.js`](../cypress/e2e/known-defects/def-009-debug-exposto.cy.js)

**Passos para reproduzir**

1. Acessar uma rota inexistente, ex.: `https://automationexercise.com/payment_done/-1`.

**Resultado esperado**
Página de erro genérica (404/500), sem detalhe interno.

**Resultado obtido**
Página de erro do Django com `DEBUG=True`: lista a **URLconf completa** (todas as 33
rotas, incluindo as de API), o módulo `automation_exercise.urls` e a mensagem
"You're seeing this error because you have `DEBUG = True`". Em erros 500, o mesmo
modo exporia o stacktrace e trechos de código.

**Impacto para o negócio**
Entrega de graça o mapa interno da aplicação a um atacante — todas as rotas, a
estrutura do projeto, e potencialmente variáveis de ambiente e stacktrace em erros 500. É o primeiro passo de reconhecimento de qualquer ataque dirigido.

**Risco à LGPD**
Em um erro 500 durante uma operação com dado pessoal, o modo debug pode vazar esse
dado no stacktrace. Indiretamente, amplia a superfície de um incidente.

**Correção que eu exigiria (bloqueia produção)**
Definir `DEBUG=False` em produção e configurar páginas de erro próprias. É mudança de
configuração, de baixíssimo custo.

---

<a id="def-010"></a>

## DEF-010 — Carrinho aceita quantidade negativa (total negativo, pedido fecha)

- **Tipo:** bug / regra de negócio
- **Severidade:** Alta
- **Frente:** Carrinho / pedido
- **Evidência:** [`evidencias/api/def-010-quantidade-negativa.md`](evidencias/api/def-010-quantidade-negativa.md) + captura [`evidencias/ui/def-quantidade-negativa-revisao.png`](evidencias/ui/def-quantidade-negativa-revisao.png) · Teste: [`known-defects/def-010-quantidade-negativa.cy.js`](../cypress/e2e/known-defects/def-010-quantidade-negativa.cy.js)

**Passos para reproduzir**

1. Abrir a página de um produto, trocar a quantidade para `-3` e adicionar ao carrinho.
2. Abrir o carrinho e seguir o checkout até o fim.

**Resultado esperado**
O sistema recusa quantidade menor que 1. A quantidade e o total nunca ficam negativos.

**Resultado obtido**
A requisição `add_to_cart/<id>?quantity=-3` é aceita (HTTP 200). O carrinho mostra
quantidade negativa e **total de linha `Rs. -1000`**; a revisão do pedido mostra
**"Total Amount: Rs. -1000"**; e o fluxo conclui em `/payment_done/-1000`. Ou seja, o
pedido é aceito com valor negativo.

**Impacto para o negócio**
Falta de validação de regra de negócio no valor do pedido. Dependendo de como um
sistema financeiro consuma esses pedidos, um total negativo vira crédito, estorno ou
inconsistência contábil. Mesmo sem integração financeira, é um pedido inválido que o
sistema aceita e registra.

**Sugestão de correção**
Validar a quantidade no servidor (inteiro ≥ 1) antes de montar o carrinho e antes de
fechar o pedido, recusando qualquer valor fora da faixa. Não confiar em validação só
no campo da tela.

---

## Nota sobre reprodutibilidade

Os itens de API foram capturados com `curl` (arquivos em
[`evidencias/api/`](evidencias/api/)); os de tela têm captura em
[`evidencias/ui/`](evidencias/ui/). Cada defeito tem um teste em
[`cypress/e2e/known-defects/`](../cypress/e2e/known-defects/) que falha enquanto
o defeito existir. Para reproduzir os defeitos de uma vez:

```bash
npm run test:known-defects   # cada falha = um defeito ainda aberto
```
