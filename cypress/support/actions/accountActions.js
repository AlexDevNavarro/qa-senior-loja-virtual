/**
 * App Actions de conta.
 *
 * Filosofia (ver DECISOES.md): estado se monta pela API (rapido e isolado) e
 * so se valida pela tela o que e de tela. Criar conta pela UI em todo teste
 * seria lento e frageil; entao a conta nasce pela API e o teste de UI foca no
 * comportamento que importa.
 *
 * Toda conta criada e registrada para limpeza automatica no afterEach
 * (ver commands.js -> registerForCleanup), inclusive quando o teste falha.
 */
import { api } from '../api/apiClient';
import { buildUser } from '../factories/userFactory';
import { selectors } from '../selectors';

const { auth, header } = selectors;

/** Cria uma conta ficticia pela API e devolve o usuario gerado. */
export function createAccountViaApi(overrides = {}) {
  const user = buildUser(overrides);
  return api.createAccount(user).then((res) => {
    expect(res.body.responseCode, 'conta criada (responseCode no corpo)').to.eq(201);
    cy.registerForCleanup(user);
    return cy.wrap(user, { log: false });
  });
}

/** Apaga a conta pela API. Usado na limpeza; nao falha o teste se ja nao existir. */
export function deleteAccountViaApi(user) {
  return api.deleteAccount(user.email, user.password);
}

/** Faz login pela TELA (quando o alvo do teste e o fluxo visual de login). */
export function loginViaUi(user) {
  cy.visit('/login');
  cy.get(auth.loginEmail).type(user.email);
  cy.get(auth.loginPassword).type(user.password, { log: false });
  cy.get(auth.loginButton).click();
  cy.get(header.loggedInAs).should('contain', user.name);
}

/** Atalho: conta pronta pela API + sessao logada na tela, cacheada por usuario. */
export function registerAndLogin(overrides = {}) {
  return createAccountViaApi(overrides).then((user) => {
    cy.session(
      user.email,
      () => {
        loginViaUi(user);
      },
      { cacheAcrossSpecs: false }
    );
    return cy.wrap(user, { log: false });
  });
}
