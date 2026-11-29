import { api } from '../../../support/api/apiClient';
import { buildUser } from '../../../support/factories/userFactory';

/**
 * Contrato das APIs de conta (API 7 a 14 da lista publica).
 * Cada teste cria o proprio dado e limpa o que criou (isolamento).
 */
describe('Contrato de API - Conta', { tags: ['@regression', '@api'] }, () => {
  // API 11 + 7 + 14 + 12: ciclo de vida completo
  it('cria, autentica, consulta e apaga uma conta (ciclo de vida)', () => {
    const user = buildUser();

    api.createAccount(user).then((res) => {
      expect(res.body.responseCode, 'conta criada').to.eq(201); // API 11
      expect(res.body.message).to.match(/user created/i);
    });

    api.verifyLogin(user.email, user.password).then((res) => {
      expect(res.body.responseCode, 'login valido').to.eq(200); // API 7
      expect(res.body.message).to.match(/user exists/i);
    });

    api.getUserByEmail(user.email).then((res) => {
      expect(res.body.responseCode).to.eq(200); // API 14
      cy.validateContract('userDetail.schema.json', res.body);
      expect(res.body.user.email).to.eq(user.email);
    });

    api.deleteAccount(user.email, user.password).then((res) => {
      expect(res.body.responseCode, 'conta apagada').to.eq(200); // API 12
    });

    api.getUserByEmail(user.email).then((res) => {
      expect(res.body.responseCode, 'confirma remocao').to.eq(404);
    });
  });

  // API 13
  it('PUT /updateAccount atualiza os dados da conta', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    const atualizado = { ...user, firstname: 'QA_Atualizado', city: 'Nova Cidade' };
    api.updateAccount(atualizado).then((res) => {
      expect(res.body.responseCode).to.eq(200);
      expect(res.body.message).to.match(/user updated/i);
    });

    api.getUserByEmail(user.email).then((res) => {
      expect(res.body.user.first_name).to.eq('QA_Atualizado');
      expect(res.body.user.city).to.eq('Nova Cidade');
    });
  });

  // API 13 - seguranca: atualizacao exige a senha correta
  it('PUT /updateAccount com senha errada nao atualiza', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    api.updateAccount({ ...user, password: 'SenhaErrada!999', city: 'Invadida' }).then((res) => {
      expect(res.body.responseCode).to.eq(404);
      expect(res.body.message).to.match(/account not found/i);
    });
  });

  // API 10
  it('POST /verifyLogin com senha errada nao autentica', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    api.verifyLogin(user.email, 'SenhaErrada!999').then((res) => {
      expect(res.body.responseCode).to.eq(404);
      expect(res.body.message).to.match(/user not found/i);
    });
  });

  // API 8
  it('POST /verifyLogin sem o parametro email reporta erro de validacao', () => {
    api.verifyLoginRaw({ password: 'qualquer' }).then((res) => {
      expect(res.body.responseCode).to.eq(400);
      expect(res.body.message).to.match(/missing in POST request/i);
    });
  });

  // API 9
  it('DELETE /verifyLogin reporta metodo nao suportado (no corpo)', () => {
    api.raw('DELETE', '/verifyLogin').then((res) => {
      expect(res.body.responseCode).to.eq(405);
      expect(res.body.message).to.match(/not supported/i);
    });
  });

  // Regra de negocio: cadastro duplicado
  it('POST /createAccount com e-mail ja existente e recusado', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    api.createAccount(user).then((res) => {
      expect(res.body.responseCode).to.eq(400);
      expect(res.body.message).to.match(/email already exists/i);
    });
  });
});
