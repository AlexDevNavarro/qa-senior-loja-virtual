import { api } from '../../support/api/apiClient';

/**
 * DEF-006 | Severidade: Baixa (melhoria/risco) | Ref: docs/03-relatorio-de-defeitos.md#def-006
 *
 * O preco vem como texto ("Rs. 500"), com numero, simbolo e moeda grudados. O
 * contrato deveria expor um valor numerico e a moeda separada, para o cliente
 * calcular total sem quebrar string.
 *
 * Afirma o comportamento CORRETO (preco numerico + moeda) -> FALHA hoje.
 */
describe('DEF-006 - preco nao numerico no contrato', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] cada produto deveria expor preco numerico e moeda', () => {
    api.getProducts().then((res) => {
      const produto = res.body.products[0];
      expect(produto, 'deveria existir um campo numerico de preco').to.satisfy(
        (p) => typeof p.price === 'number' || typeof p.price_amount === 'number'
      );
      expect(produto, 'deveria existir um campo de moeda').to.have.property('currency');
    });
  });
});
