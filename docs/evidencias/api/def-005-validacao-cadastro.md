# Evidencia - DEF-005: cadastro aceita e-mail invalido e senha fraca (sem validacao)

Capturado em: 2026-11-29 07:14:33 -03

## Caso 1: e-mail SEM "@" e senha de 1 caractere -> criado (deveria rejeitar 400)

```http
POST /api/createAccount  (email=qa_bad_1795947273_at_example.com, password=1)
{"responseCode": 201, "message": "User created!"}
# confirmacao de que a conta invalida existe:
{"responseCode": 200, "user": {"id": 3314582, "name": "QA_BadData", "email": "qa_bad_1795947273_at_example.com", "title": "Mr", "birth_day": "10", "birth_month": "5", "birth_year": "1990", "first_name": "QA", "last_name": "T", "company": "x", "address1": "x", "address2": "x", "country": "United States", "state": "x", "city": "x", "zipcode": "0"}}
```

> conta de evidencia apagada apos a captura.
