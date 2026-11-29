import { api } from '../../support/api/apiClient';
import { buildUser } from '../../support/factories/userFactory';

/**
 * DEF-004 | Severidade: Alta (risco LGPD) | Ref: docs/03-relatorio-de-defeitos.md#def-004
 *
 * A API permite descobrir se um e-mail tem conta na loja: respostas distintas
 * para e-mail existente (200) e inexistente (404, "Account not found"). Isso e
 * enumeracao de contas - um atacante mapeia quem e cliente.
 *
 * Correto: a resposta nao deveria diferenciar os dois casos a ponto de confirmar
 * a existencia da conta. Afirma o correto -> FALHA hoje.
 */
describe('DEF-004 - enumeracao de contas', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] resposta para e-mail existente e inexistente nao deveria diferir', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    const inexistente = `qa_naoexiste_${Date.now()}@example.com`;

    api.getUserByEmail(user.email).then((existe) => {
      api.getUserByEmail(inexistente).then((naoExiste) => {
        expect(
          existe.body.responseCode,
          'a resposta nao deveria confirmar se a conta existe'
        ).to.eq(naoExiste.body.responseCode);
      });
    });
  });
});
