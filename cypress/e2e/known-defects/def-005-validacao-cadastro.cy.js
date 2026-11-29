import { api } from '../../support/api/apiClient';

/**
 * DEF-005 | Severidade: Media | Ref: docs/03-relatorio-de-defeitos.md#def-005
 *
 * O cadastro nao valida formato de e-mail nem forca de senha: aceita e-mail sem
 * "@" e senha de 1 caractere, criando a conta.
 *
 * Afirma o comportamento CORRETO (deveria recusar) -> FALHA hoje.
 */
describe('DEF-005 - validacao de cadastro', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] cadastro com e-mail invalido e senha fraca deveria ser recusado', () => {
    const emailInvalido = `qa_bad_${Date.now()}_at_example.com`; // sem "@"
    const conta = {
      name: 'QA_BadData',
      email: emailInvalido,
      password: '1',
      title: 'Mr',
      birth_date: '10',
      birth_month: '5',
      birth_year: '1990',
      firstname: 'QA',
      lastname: 'T',
      company: 'x',
      address1: 'x',
      address2: 'x',
      country: 'United States',
      zipcode: '0',
      state: 'x',
      city: 'x',
      mobile_number: '0',
    };

    api.createAccount(conta).then((res) => {
      // Se por acaso criar (comportamento atual), garante a limpeza.
      if (res.body.responseCode === 201) {
        cy.registerForCleanup({ email: emailInvalido, password: '1' });
      }
      expect(res.body.responseCode, 'dados invalidos deveriam ser recusados').to.eq(400);
    });
  });
});
