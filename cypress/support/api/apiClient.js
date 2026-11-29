/**
 * Cliente da API da loja.
 *
 * Centraliza todas as chamadas em um lugar so, para os testes falarem a
 * linguagem do negocio ("crie uma conta") e nao de HTTP. A URL vem sempre do
 * ambiente (Cypress.env('apiUrl')), nunca escrita fixa no teste.
 *
 * failOnStatusCode: false de proposito. Esta API devolve HTTP 200 para quase
 * tudo e enterra o codigo real em response.body.responseCode (ver DEF-001 no
 * relatorio de defeitos). Quem decide se a chamada passou e o teste, olhando
 * o corpo. O cliente apenas transporta.
 */
function apiUrl() {
  const base = Cypress.env('apiUrl');
  if (!base) {
    throw new Error('apiUrl nao configurada para este ambiente.');
  }
  return base;
}

function request(method, path, form) {
  const options = {
    method,
    url: `${apiUrl()}${path}`,
    failOnStatusCode: false,
  };
  if (form) {
    options.form = true;
    options.body = form;
  }
  // Como a API devolve Content-Type: text/html (ver DEF-002), o Cypress nao faz
  // parse automatico do JSON. Normalizamos aqui: se o corpo vier como string de
  // JSON, convertemos; senao, mantemos como veio (ex.: pagina 503 de HTML).
  return cy.request(options).then((res) => {
    if (typeof res.body === 'string') {
      try {
        res.body = JSON.parse(res.body);
      } catch {
        // corpo nao-JSON (ex.: 503 "under heavy load") -> deixa como string
      }
    }
    return res;
  });
}

export const api = {
  // Catalogo
  getProducts: () => request('GET', '/productsList'),
  getBrands: () => request('GET', '/brandsList'),
  searchProduct: (term) => request('POST', '/searchProduct', { search_product: term }),

  // Conta
  createAccount: (user) => request('POST', '/createAccount', user),
  updateAccount: (user) => request('PUT', '/updateAccount', user),
  deleteAccount: (email, password) => request('DELETE', '/deleteAccount', { email, password }),
  verifyLogin: (email, password) => request('POST', '/verifyLogin', { email, password }),
  verifyLoginRaw: (form) => request('POST', '/verifyLogin', form),
  getUserByEmail: (email) =>
    request('GET', `/getUserDetailByEmail?email=${encodeURIComponent(email)}`),

  // Utilitario para os testes de contrato validarem metodos nao aceitos
  raw: (method, path, form) => request(method, path, form),
};
