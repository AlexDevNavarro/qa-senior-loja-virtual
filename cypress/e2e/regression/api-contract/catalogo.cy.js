import { api } from '../../../support/api/apiClient';

/**
 * Contrato das APIs de catalogo (API 1 a 6 da lista publica).
 *
 * Fixam o comportamento ATUAL e valido do catalogo (regressao). Validamos o
 * responseCode NO CORPO, porque esta API sempre devolve HTTP 200 (ver DEF-001);
 * a divergencia de status HTTP tem cobertura propria em known-defects.
 */
describe('Contrato de API - Catalogo', { tags: ['@regression', '@api'] }, () => {
  // API 1
  it('GET /productsList devolve a lista dentro do contrato', () => {
    api.getProducts().then((res) => {
      expect(res.body.responseCode).to.eq(200);
      cy.validateContract('productsList.schema.json', res.body);
    });
  });

  // API 2
  it('POST /productsList reporta metodo nao suportado (no corpo)', () => {
    api.raw('POST', '/productsList').then((res) => {
      expect(res.body.responseCode).to.eq(405);
      expect(res.body.message).to.match(/not supported/i);
    });
  });

  // API 3
  it('GET /brandsList devolve as marcas dentro do contrato', () => {
    api.getBrands().then((res) => {
      expect(res.body.responseCode).to.eq(200);
      cy.validateContract('brandsList.schema.json', res.body);
    });
  });

  // API 4
  it('PUT /brandsList reporta metodo nao suportado (no corpo)', () => {
    api.raw('PUT', '/brandsList').then((res) => {
      expect(res.body.responseCode).to.eq(405);
      expect(res.body.message).to.match(/not supported/i);
    });
  });

  // API 5
  it('POST /searchProduct encontra produtos pelo termo', () => {
    api.searchProduct('tshirt').then((res) => {
      expect(res.body.responseCode).to.eq(200);
      expect(res.body.products).to.have.length.greaterThan(0);
      res.body.products.forEach((p) => {
        expect(`${p.name} ${p.category.category}`.toLowerCase()).to.match(/tshirt|shirt|top/);
      });
    });
  });

  // API 6
  it('POST /searchProduct sem parametro reporta erro de validacao (no corpo)', () => {
    api.raw('POST', '/searchProduct').then((res) => {
      expect(res.body.responseCode).to.eq(400);
      expect(res.body.message).to.match(/search_product parameter is missing/i);
    });
  });
});
