import { api } from '../../support/api/apiClient';
import { buildUser } from '../../support/factories/userFactory';

/**
 * DEF-003 | Severidade: CRITICA (risco LGPD) | Ref: docs/03-relatorio-de-defeitos.md#def-003
 *
 * GET /getUserDetailByEmail devolve o perfil pessoal COMPLETO (nome, data de
 * nascimento, endereco, empresa, cidade/estado/CEP) de qualquer conta informando
 * apenas o e-mail, SEM autenticacao. Isso e exposicao de dado pessoal.
 *
 * O comportamento correto: sem credencial valida, a API nao pode devolver dado
 * pessoal (401/403), e nunca o endereco/nascimento de terceiros.
 * Afirma o correto -> FALHA hoje.
 */
describe(
  'DEF-003 - exposicao de dado pessoal sem autenticacao',
  { tags: ['@known-defect'] },
  () => {
    it('[FALHA ESPERADA] consultar perfil por e-mail deveria exigir autenticacao', () => {
      const user = buildUser();
      api.createAccount(user).then(() => cy.registerForCleanup(user));

      // Um terceiro, sem token/sessao, consulta o perfil so com o e-mail.
      api.getUserByEmail(user.email).then((res) => {
        // Correto seria negar (401/403). Hoje devolve 200 com o perfil completo.
        expect(res.body.responseCode, 'acesso a dado pessoal deveria ser negado').to.be.oneOf([
          401, 403,
        ]);
      });
    });

    it('[FALHA ESPERADA] a API nao deveria devolver endereco/nascimento de terceiros', () => {
      const user = buildUser();
      api.createAccount(user).then(() => cy.registerForCleanup(user));

      api.getUserByEmail(user.email).then((res) => {
        const perfil = res.body.user || {};
        // Campos sensiveis nao podem vazar para um chamador nao autenticado.
        expect(perfil, 'perfil nao deveria conter endereco').to.not.have.property('address1');
        expect(perfil, 'perfil nao deveria conter data de nascimento').to.not.have.property(
          'birth_year'
        );
      });
    });
  }
);
