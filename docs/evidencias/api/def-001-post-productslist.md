# Evidencia - DEF-001: POST em /productsList devolve HTTP 200 com responseCode 405 no corpo

Capturado em: 2026-11-29 07:12:24 -03
Requisicao:  POST https://automationexercise.com/api/productsList

```http
HTTP/2 200 
content-type: text/html; charset=utf-8
server: cloudflare

--- corpo da resposta ---
{"responseCode": 405, "message": "This request method is not supported."}
```
