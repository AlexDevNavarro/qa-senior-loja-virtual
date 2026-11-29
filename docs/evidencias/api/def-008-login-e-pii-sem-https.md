Capturado em: 2026-11-29 07:59:12 -03

## 1. Redirecionamento HTTP -> HTTPS por rota
GET http://automationexercise.com/                    -> 301 https://automationexercise.com/
GET http://automationexercise.com/login               -> 200 
GET http://automationexercise.com/products            -> 200 
GET http://automationexercise.com/api/productsList    -> 200 

## 2. Dado pessoal servido por HTTP (sem criptografia), conta ficticia recem-criada
GET http://automationexercise.com/api/getUserDetailByEmail?email=qa_tls_1795949951@example.com
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
{"responseCode": 200, "user": {"id": 3314763, "name": "QA_Tls", "email": "qa_tls_1795949951@example.com", "title": "Mr", "birth_day": "10", "birth_month": "5", "birth_year": "1990", "first_name": "QA", "last_name": "Tls", "company": "QA Co", "address1": "Rua Ficticia 1", "address2": "Sala 1", "country": "Canada", "state": "Teste", "city": "Cidade Teste", "zipcode": "00000"}}

## 3. HSTS na versao HTTPS
Strict-Transport-Security: (ausente)

## 4. Cookie csrftoken emitido por HTTP
Set-Cookie: csrftoken=<omitido>; expires=Sun, 28 Nov 2027 10:59:15 GMT; Max-Age=31449600; Path=/; SameSite=Lax
