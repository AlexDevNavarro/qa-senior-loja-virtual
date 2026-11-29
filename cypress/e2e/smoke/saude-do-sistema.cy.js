import { api } from '../../support/api/apiClient';
import { selectors } from '../../support/selectors';

/**
 * Smoke: caminhos criticos minimos. Roda rapido, antes de qualquer entrega.
 * Se algo aqui quebra, nem vale a pena rodar o resto.
 */
describe('Smoke - saude do sistema', { tags: '@smoke' }, () => {
  it('a home da loja carrega', () => {
    cy.visit('/');
    cy.get(selectors.header.cartNavLink).should('be.visible');
  });

  it('a API de catalogo responde com produtos', () => {
    api.getProducts().then((res) => {
      expect(res.body.responseCode).to.eq(200);
      expect(res.body.products).to.have.length.greaterThan(0);
    });
  });

  it('a tela de login esta acessivel', () => {
    cy.visit('/login');
    cy.get(selectors.auth.loginEmail).should('be.visible');
    cy.get(selectors.auth.loginButton).should('be.visible');
  });
});
