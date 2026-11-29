# Evidencia - DEF-003 (CRITICO/LGPD): perfil pessoal completo retornado SEM autenticacao, so com o e-mail

Capturado em: 2026-11-29 07:12:28 -03
Requisicao:  GET https://automationexercise.com/api/getUserDetailByEmail?email=qa_evid_1795947142@example.com

```http
HTTP/2 200 
content-type: text/html; charset=utf-8
server: cloudflare

--- corpo da resposta ---
{"responseCode": 200, "user": {"id": 3314580, "name": "QA_Evid", "email": "qa_evid_1795947142@example.com", "title": "Mr", "birth_day": "10", "birth_month": "5", "birth_year": "1990", "first_name": "QA", "last_name": "Tester", "company": "QA Co", "address1": "Rua Ficticia 123", "address2": "Apt 1", "country": "United States", "state": "SP", "city": "Sampa", "zipcode": "00000"}}
```
