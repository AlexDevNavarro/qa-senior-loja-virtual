/**
 * Comandos customizados + limpeza automatica de dados.
 *
 * Regra do ambiente: toda conta criada deve ser apagada ao fim da execucao,
 * inclusive quando o teste falha. Aqui cada conta criada se registra numa fila
 * e o afterEach global (e2e.js) esvazia a fila apagando tudo pela API.
 */
import { api } from './api/apiClient';

const cleanupQueue = [];

/** Registra uma conta para ser apagada no fim do teste. */
Cypress.Commands.add('registerForCleanup', (user) => {
  cleanupQueue.push(user);
});

/** Apaga tudo que foi criado no teste. Idempotente: ignora conta ja removida. */
Cypress.Commands.add('runCleanup', () => {
  while (cleanupQueue.length) {
    const user = cleanupQueue.pop();
    api.deleteAccount(user.email, user.password);
  }
});

/** Valida o corpo contra um JSON Schema do diretorio fixtures/schemas. */
Cypress.Commands.add('validateContract', (schemaFile, data) => {
  return cy.fixture(`schemas/${schemaFile}`).then((schema) => {
    return cy.task('validateSchema', { schema, data }).then((result) => {
      expect(result.valid, `contrato ${schemaFile}: ${result.errors.join(' | ')}`).to.be.true;
    });
  });
});
