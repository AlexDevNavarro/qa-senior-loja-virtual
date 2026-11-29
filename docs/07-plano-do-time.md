# Plano para o time — fechando a frente em uma sprint

**Contexto:** eu + 2 QAs plenos, uma sprint de 2 semanas, com a empresa contratada do
outro lado corrigindo o que a gente apontar. O objetivo da sprint: dar o aceite da
loja com segurança e deixar a base de automação de pé para o time manter.

---

## Como divido o trabalho

A minha régua para dividir: **eu fico com o que é decisão, risco e fundação; os
plenos ficam com a execução onde a fundação já existe.** Divido por frente (não por
tipo de tarefa), para cada pessoa ter dono de ponta a ponta e contexto completo.

| Quem           | Fica com                                                                                                                                                                  | Por quê                                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Eu (líder)** | Parecer de aceite, relatório de defeitos, interlocução com a empresa e com o PO, fundação do framework (`support/`, config, CI), decisões de arquitetura, revisão dos PRs | É o que não dá para delegar: decisão de aceite, risco de LGPD, o alicerce que todo mundo vai usar. Se a fundação estiver errada, o trabalho dos dois rende menos. |
| **QA pleno 1** | Frente **Conta e dado pessoal** + **Contrato de API**                                                                                                                     | São as frentes de maior risco e mais "de API". Dou para quem tiver mais tato com API/segurança. Inclui os testes dos defeitos bloqueantes.                        |
| **QA pleno 2** | Frente **Pedido/fatura** + **Carrinho** (UI)                                                                                                                              | Jornada de compra pela tela, onde está a receita. Mais trabalho de interface.                                                                                     |

Os dois também fazem **exploratório na própria frente antes de automatizar** e
escrevem os itens de defeito que acharem (eu consolido no relatório).

---

## Plano das 2 semanas

**Semana 1 — mapear o risco e firmar a fundação**

- Dia 1-2: eu subo a fundação do framework (config por ambiente, App Actions base,
  cliente de API, fábrica, CI rodando). Em paralelo, os dois fazem exploratório nas
  frentes deles e já registram defeitos.
- Dia 3-4: cada pleno automatiza o smoke e os primeiros casos de regressão da frente.
  Eu reviso os PRs e vou fechando o relatório de defeitos.
- Dia 5: consolido o relatório, mando para a empresa, e escrevo o parecer de aceite
  preliminar. Alinhamento com o PO nas dúvidas em aberto.

**Semana 2 — cobertura, defeitos conhecidos e aceite**

- Dia 6-8: completar a regressão das frentes, escrever os testes de defeito conhecido
  (um por bloqueante) e fechar as pontas de isolamento/limpeza.
- Dia 9: reteste do que a empresa for devolvendo. Os testes de defeito conhecido viram
  o termômetro: viraram verde? corrigiu.
- Dia 10: parecer de aceite final, suíte verde no CI, documentação (CONTRIBUTING,
  README) revisada. Retrospectiva curta do que foi instável e precisa de atenção.

---

## O que delego, o que reviso e o que faço eu mesmo

- **Faço eu mesmo:** decisão de aceite, relatório de defeitos de segurança/LGPD,
  fundação do framework, conversa com empresa/PO, decisões de arquitetura. São as
  coisas com maior custo de errar.
- **Delego com autonomia:** a automação de cada frente, o exploratório, a redação dos
  defeitos funcionais. Dou o padrão (CONTRIBUTING) e o alicerce, e deixo os plenos
  decidirem o "como" dentro dele. Delegar não é abandonar: fico disponível e faço
  pair nos pontos espinhosos (ex.: montar a primeira App Action nova com a pessoa).
- **Reviso tudo que entra na base:** todo PR passa por mim enquanto a base é nova. É
  onde eu ensino o padrão e mantenho a consistência, sem virar gargalo — revisão no
  mesmo dia, comentário objetivo, bloqueia só o que precisa.

Conforme os dois pegam o padrão, eu solto a revisão: PR de teste de frente pode ser
aprovado por um pleno; só mudança na base compartilhada continua passando por mim.

---

## Como acompanho o andamento

- **Board por frente**, com colunas simples (a fazer / fazendo / em revisão / feito).
  Cada card é um comportamento ou um defeito, não uma tarefa vaga.
- **Daily de 15 min**, focada em bloqueio, não em status (status está no board).
  Minha pergunta favorita: "o que está te travando?".
- **O CI é o painel de verdade.** Suíte verde = frente saudável. Teste de defeito
  conhecido vermelho = defeito ainda aberto. Isso me dá o estado real sem reunião.
- **Métrica que olho:** cobertura das frentes de risco (não número total de testes) e
  estabilidade da suíte (teste que falha sem defeito real é dívida que eu priorizo).

---

## Como reporto ao gestor

O gestor não é técnico, então reporto em termos de **risco e decisão**, não de número
de testes. Uma vez por semana, três linhas:

1. **Podemos liberar a loja?** (sim / não / não ainda, e o que falta) — a pergunta que
   ele realmente tem.
2. **O que está travando o aceite** e o que estou fazendo a respeito (ex.: "os
   problemas de dado pessoal já estão com a empresa, com reteste automático pronto").
3. **Previsão** de quando o aceite sai, e o que muda se a empresa atrasar.

Quando houver risco de LGPD ou de prazo, não espero a reunião semanal: aviso na hora,
curto e direto, com a recomendação já junto.
