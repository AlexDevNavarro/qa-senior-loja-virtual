# Evidencia - DEF-001/validacao: searchProduct sem parametro devolve HTTP 200 com responseCode 400

Capturado em: 2026-11-29 07:12:26 -03
Requisicao:  POST https://automationexercise.com/api/searchProduct

```http
HTTP/2 200 
content-type: text/html; charset=utf-8
server: cloudflare

--- corpo da resposta ---
{"responseCode": 400, "message": "Bad request, search_product parameter is missing in POST request."}
```
