/**
 * DEF-009 | Severidade: Alta (exposicao de informacao) | Ref: docs/03-relatorio-de-defeitos.md#def-009
 *
 * O ambiente roda com DEBUG=True: paginas de erro (404/500) expoem o stacktrace
 * do Django, o modulo de rotas e a URLconf completa da aplicacao. Isso entrega a
 * um atacante o mapa interno do sistema.
 *
 * Afirma o comportamento CORRETO (pagina de erro generica) -> FALHA hoje.
 */
describe('DEF-009 - DEBUG=True expoe detalhes internos', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] pagina de erro nao deveria vazar stacktrace/rotas do Django', () => {
    cy.request({ url: '/payment_done/-1', failOnStatusCode: false }).then((res) => {
      expect(res.body, 'nao deveria conter o aviso de DEBUG').to.not.match(/DEBUG = True/i);
      expect(res.body, 'nao deveria listar a URLconf interna').to.not.match(
        /automation_exercise\.urls/i
      );
    });
  });
});
