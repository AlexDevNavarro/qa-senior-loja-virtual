import { api } from '../../support/api/apiClient';
import { buildUser } from '../../support/factories/userFactory';

/**
 * DEF-008 | Severidade: CRITICA (risco LGPD) | Ref: docs/03-relatorio-de-defeitos.md#def-008
 *
 * Login e dado pessoal trafegam sem HTTPS obrigatorio: a URL http:// nao
 * redireciona para https:// (fora a raiz), aceita e-mail+senha em texto puro e
 * serve o perfil do usuario. Nao ha HSTS. Dado pessoal em transito sem criptografia.
 *
 * Afirma o comportamento CORRETO (forcar HTTPS) -> FALHA hoje.
 */
describe('DEF-008 - login e dado pessoal sem HTTPS', { tags: ['@known-defect'] }, () => {
  const httpBase = () =>
    Cypress.env('apiUrl')
      .replace(/^https:/, 'http:')
      .replace(/\/api$/, '');

  it('[FALHA ESPERADA] http://.../login deveria redirecionar para https', () => {
    cy.request({ url: `${httpBase()}/login`, followRedirect: false, failOnStatusCode: false }).then(
      (res) => {
        expect(res.status, 'deveria ser redirect 301/308 para https').to.be.oneOf([301, 308]);
        expect(res.redirectedToUrl || '').to.match(/^https:/);
      }
    );
  });

  it('[FALHA ESPERADA] a resposta HTTPS deveria trazer o cabecalho HSTS', () => {
    cy.request(`${httpBase().replace('http:', 'https:')}/login`).then((res) => {
      expect(res.headers).to.have.property('strict-transport-security');
    });
  });

  it('[FALHA ESPERADA] dado pessoal nao deveria ser servido por http sem TLS', () => {
    const user = buildUser();
    api.createAccount(user).then(() => cy.registerForCleanup(user));

    cy.request({
      url: `${httpBase()}/api/getUserDetailByEmail?email=${encodeURIComponent(user.email)}`,
      followRedirect: false,
      failOnStatusCode: false,
    }).then((res) => {
      // Correto: http redireciona para https (nao entrega dado por canal inseguro).
      expect(res.status, 'http deveria redirecionar, nao responder 200').to.be.oneOf([301, 308]);
    });
  });
});
