import { api } from '../../../support/api/apiClient';

/**
 * Contrato das APIs de catalogo.
 *
 * Estes testes fixam o comportamento ATUAL e valido do catalogo (regressao).
 * Observacao importante: validamos o responseCode NO CORPO, porque esta API
 * sempre devolve HTTP 200 (ver DEF-001). A divergencia de status HTTP esta
 * coberta separadamente em cypress/e2e/known-defects.
 */
describe('Contrato de API - Catalogo', { tags: ['@regression', '@api'] }, () => {
  it('GET /productsList devolve a lista dentro do contrato', () => {
    api.getProducts().then((res) => {
      expect(res.body.responseCode).to.eq(200);
      cy.validateContract('productsList.schema.json', res.body);
    });
  });

  it('POST /searchProduct encontra produtos pelo termo', () => {
    api.searchProduct('tshirt').then((res) => {
      expect(res.body.responseCode).to.eq(200);
      expect(res.body.products).to.have.length.greaterThan(0);
      res.body.products.forEach((p) => {
        expect(`${p.name} ${p.category.category}`.toLowerCase()).to.match(/tshirt|shirt|top/);
      });
    });
  });

  it('POST /searchProduct sem parametro reporta erro de validacao no corpo', () => {
    api.raw('POST', '/searchProduct').then((res) => {
      expect(res.body.responseCode).to.eq(400);
      expect(res.body.message).to.match(/search_product parameter is missing/i);
    });
  });
});
