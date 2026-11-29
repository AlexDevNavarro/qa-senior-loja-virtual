// Suporte global carregado antes de cada spec.
import './commands';
import registerCypressGrep from '@cypress/grep';

// @cypress/grep v4 exige registrar explicitamente no support (nao basta importar).
registerCypressGrep();

// Limpeza garantida: roda depois de CADA teste, passe ou falhe.
// Mantem o ambiente compartilhado limpo e os testes independentes entre si.
afterEach(() => {
  cy.runCleanup();
});

// O site compartilhado as vezes devolve 503 "under heavy load". Isso e ruido de
// ambiente, nao defeito do app: nao deixamos uma excecao nao capturada derrubar
// o teste sem contexto. O retry configurado (runMode: 1) cobre o caso.
Cypress.on('uncaught:exception', (err) => {
  if (/heavy load|queue full/i.test(err.message)) {
    return false;
  }
  return true;
});
