import { createAccountViaApi, loginViaUi } from '../../../support/actions/accountActions';
import { selectors } from '../../../support/selectors';

/**
 * Frente 2 pela tela: login e validacao de campos da conta.
 * A conta nasce pela API (estado) e o teste valida o comportamento visual.
 */
describe('Conta - login e validacao', { tags: ['@regression', '@account'] }, () => {
  it('login valido pela tela leva o usuario para a area logada', () => {
    createAccountViaApi().then((user) => {
      loginViaUi(user);
      cy.get(selectors.header.logout).should('be.visible');
    });
  });

  it('login com senha errada mostra mensagem de erro e nao autentica', () => {
    createAccountViaApi().then((user) => {
      cy.visit('/login');
      cy.get(selectors.auth.loginEmail).type(user.email);
      cy.get(selectors.auth.loginPassword).type('SenhaErrada!999', { log: false });
      cy.get(selectors.auth.loginButton).click();

      cy.get(selectors.auth.loginError).should('contain', 'incorrect');
      cy.get(selectors.header.logout).should('not.exist');
    });
  });

  it('cadastro com e-mail ja existente e bloqueado', () => {
    createAccountViaApi().then((user) => {
      cy.visit('/login');
      cy.get(selectors.auth.signupName).type('QA_duplicado');
      cy.get(selectors.auth.signupEmail).type(user.email);
      cy.get(selectors.auth.signupButton).click();

      cy.contains(/email address already exist/i).should('be.visible');
    });
  });
});
