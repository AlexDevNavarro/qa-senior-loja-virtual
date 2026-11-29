import { api } from '../../../support/api/apiClient';
import { buildUser } from '../../../support/factories/userFactory';

/**
 * Contrato das APIs de conta: ciclo de vida completo pela API.
 * Cada teste cria o proprio dado e limpa o que criou (isolamento).
 */
describe('Contrato de API - Conta', { tags: ['@regression', '@api'] }, () => {
  it('cria, autentica, consulta e apaga uma conta (ciclo de vida)', () => {
    const user = buildUser();

    api.createAccount(user).then((res) => {
      expect(res.body.responseCode, 'conta criada').to.eq(201);
    });

    api.verifyLogin(user.email, user.password).then((res) => {
      expect(res.body.responseCode, 'login valido').to.eq(200);
      expect(res.body.message).to.match(/user exists/i);
    });

    api.getUserByEmail(user.email).then((res) => {
      expect(res.body.responseCode).to.eq(200);
      cy.validateContract('userDetail.schema.json', res.body);
      expect(res.body.user.email).to.eq(user.email);
    });

    api.deleteAccount(user.email, user.password).then((res) => {
      expect(res.body.responseCode, 'conta apagada').to.eq(200);
    });

    // Confirma que sumiu de verdade.
    api.getUserByEmail(user.email).then((res) => {
      expect(res.body.responseCode).to.eq(404);
    });
  });

  it('verifyLogin com senha errada nao autentica', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    api.verifyLogin(user.email, 'SenhaErrada!999').then((res) => {
      expect(res.body.responseCode).to.eq(404);
      expect(res.body.message).to.match(/user not found/i);
    });
  });
});
