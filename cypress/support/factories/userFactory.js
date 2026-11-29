/**
 * Fabrica de dados de usuario.
 *
 * Gera dados ficticios e UNICOS por execucao, respeitando as regras do ambiente:
 *  - nome de conta sempre comeca com o prefixo QA_
 *  - e-mail unico em dominio de exemplo (example.com)
 *  - nenhum dado real (CPF, telefone, endereco ou cartao)
 *
 * A unicidade vem de timestamp + sufixo aleatorio, para dois testes rodando
 * em paralelo no mesmo ambiente compartilhado nunca colidirem.
 */
const PREFIX = Cypress.env('accountPrefix') || 'QA_';
const DOMAIN = Cypress.env('emailDomain') || 'example.com';

function uniqueToken() {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  return `${ts}_${rand}`;
}

export function buildUser(overrides = {}) {
  const token = uniqueToken();
  return {
    name: `${PREFIX}user_${token}`,
    email: `qa_${token}@${DOMAIN}`,
    password: 'QaSenha!123',
    title: 'Mr',
    birth_date: '10',
    birth_month: '5',
    birth_year: '1990',
    firstname: 'QA',
    lastname: 'Automacao',
    company: 'QA Co (ficticia)',
    address1: 'Rua Ficticia, 123',
    address2: 'Sala 1',
    country: 'United States',
    zipcode: '00000',
    state: 'SP',
    city: 'Cidade Teste',
    mobile_number: '0000000000',
    ...overrides,
  };
}
