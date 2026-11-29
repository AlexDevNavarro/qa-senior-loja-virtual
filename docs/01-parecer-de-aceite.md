# Parecer de aceite — Módulo de loja virtual

**Para:** gestão da squad de sistemas esportivos
**De:** QA
**Data:** 29/11/2026
**Assunto:** aceitar ou não a entrega da loja virtual feita pela empresa contratada

---

## Decisão

**Aceito com ressalvas, mas não libero para produção ainda.** A loja funciona no
que ela se propõe a fazer — testei a compra do começo ao fim, criei conta, comprei
um produto e recebi a confirmação do pedido, tudo passou. O problema não é a
loja vender; é que **dois defeitos de privacidade precisam ser corrigidos antes de
qualquer cliente real entrar.**

Em uma frase: a entrega está no caminho certo e não precisa ser refeita, mas volta
para a empresa corrigir dois pontos de dado pessoal, e aí sim entra em produção.

---

## Como cheguei nessa decisão

Avaliei quatro frentes: a compra (do carrinho até a fatura), a conta e os dados
pessoais, o carrinho, e a API (a "parte de trás" que outros sistemas usam). Usei
três critérios para decidir:

1. **A loja faz o que precisa?** Sim. O caminho de compra funciona.
2. **Tem algum risco que exponha a gente ou o cliente?** Sim, e é aqui que trava.
3. **O que der para arrumar depois sem risco, pode esperar?** Sim, listei o que é.

---

## O que mais pesa (e por quê)

Dois problemas, os dois sobre **dado pessoal do cliente**:

- **Qualquer pessoa consegue ver os dados de um cliente só com o e-mail dele.**
  Sem senha, sem login. Nome, data de nascimento e endereço ficam acessíveis.
  Isso é exposição de dado pessoal e cai direto na LGPD: se acontecer com cliente
  real, é um incidente que teríamos que comunicar à ANPD e ao próprio cliente, com
  risco de multa e de desgaste de imagem para o Comitê.

- **Dá para descobrir quais e-mails têm conta na loja.** Parece pequeno, mas é o
  que um golpista usa para montar uma lista e aplicar phishing direcionado nos
  nossos clientes.

Esses dois são o motivo de eu não liberar para produção. O custo de corrigir é
baixo; o custo de ignorar é um incidente de privacidade.

---

## O que precisa ser corrigido antes de produção

| Precisa antes de produção | Pode ficar para depois |
|---|---|
| Proteger a consulta de dados do cliente (exigir login e que só o dono veja os próprios dados) | Padronizar as respostas da API para o formato correto (hoje elas sempre dizem "deu certo" mesmo quando dá erro) |
| Parar de confirmar, para estranhos, quais e-mails são clientes | Validar e-mail e senha no cadastro (hoje aceita e-mail sem "@" e senha de 1 caractere) |
| | Ajustes de formato de preço e de resposta sob carga |

A lista completa, com evidência e passo a passo, está no
[relatório de defeitos](03-relatorio-de-defeitos.md) que vai para a empresa
contratada. O que está na coluna da direita não é "menos importante para sempre" —
é o que não impede a loja de abrir com segurança, e combinamos um prazo para
entregar.

---

## Como vou validar a correção quando ela voltar

1. **Reteste dirigido dos dois bloqueantes.** Já existe um teste automatizado para
   cada um; hoje ele falha de propósito. Quando a empresa corrigir, o teste passa a
   verde sozinho — essa é a prova objetiva de que foi resolvido, sem depender de
   "confia que arrumei".
2. **Rodo a suíte inteira de novo** para garantir que a correção não quebrou a
   compra nem a conta (regressão).
3. **Confirmo que nenhum dado pessoal volta sem autenticação**, inclusive testando
   com um e-mail de outra pessoa.
4. Só depois de tudo verde eu dou o aceite final para produção.

Esse reteste é rápido (minutos, automatizado) e repetível a cada nova entrega da
empresa, então não vira gargalo.

---

## Resumo para decisão rápida

- **A loja vende e o fluxo principal está ok.** Não precisa refazer.
- **Não vai para produção enquanto dois problemas de dado pessoal não forem
  corrigidos** — risco de LGPD, correção barata.
- **O resto entra como ressalva com prazo combinado.**
- **A validação da correção é automática e rápida**, então o ciclo com a empresa
  não trava.
