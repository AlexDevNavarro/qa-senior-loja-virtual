# Evidencia - DEF-009: DEBUG=True em producao (stacktrace + rotas expostas)

Capturado em: 2026-11-29 08:10:39 -03

```http
GET https://automationexercise.com/payment_done/-1 -> HTTP 404
GET https://automationexercise.com/download_invoice/-1 -> HTTP 404
GET https://automationexercise.com/product_details/abc -> HTTP 404

# A pagina de erro lista a URLconf completa do Django (33 rotas) e o modulo automation_exercise.urls.
```

Captura de tela: ui/def-debug-true-pagina-404.png
