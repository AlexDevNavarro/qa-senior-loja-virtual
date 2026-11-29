import { getFirstProduct } from '../../support/actions/catalogActions';
import { selectors } from '../../support/selectors';

/**
 * DEF-010 | Severidade: Alta (regra de negocio) | Ref: docs/03-relatorio-de-defeitos.md#def-010
 *
 * O carrinho aceita quantidade negativa: informando -3 na pagina do produto, o
 * carrinho fica com quantidade negativa e total de linha negativo. Falta validacao
 * de regra de negocio no servidor.
 *
 * Afirma o comportamento CORRETO (quantidade nunca negativa) -> FALHA hoje.
 */
describe('DEF-010 - quantidade negativa no carrinho', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] quantidade negativa deveria ser recusada', () => {
    getFirstProduct().then((produto) => {
      cy.visit(`/product_details/${produto.id}`);
      cy.get('#quantity').clear();
      cy.get('#quantity').type('-3');
      cy.get('button.cart').click();
      cy.get(selectors.products.continueShopping).should('be.visible').click();

      cy.visit('/view_cart');
      cy.get(selectors.cart.quantityByRow(produto.id))
        .invoke('text')
        .then((texto) => {
          const quantidade = Number(texto.trim());
          expect(
            quantidade,
            'a quantidade no carrinho nunca deveria ser negativa'
          ).to.be.greaterThan(0);
        });
    });
  });
});
