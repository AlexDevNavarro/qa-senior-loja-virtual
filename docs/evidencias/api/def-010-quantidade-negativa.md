# Evidencia - DEF-010: quantidade negativa aceita (total negativo, pedido fecha)

Capturado em: 2026-11-29 08:10:42 -03

Observado via execucao Cypress (logs) e capturas de tela:

- add_to_cart/<id>?quantity=-3 respondeu HTTP 200 (requisicao aceita)
- carrinho exibiu quantidade -2 e total de linha 'Rs. -1000'
- revisao do pedido exibiu 'Total Amount: Rs. -1000'
- o fluxo concluiu em /payment_done/-1000 (pedido aceito com valor negativo)

Capturas: ui/def-quantidade-negativa-revisao.png
