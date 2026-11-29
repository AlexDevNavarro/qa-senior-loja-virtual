import { addProductToCart, openCart, removeProduct } from '../../../support/actions/cartActions';
import { getFirstProduct, priceToNumber } from '../../../support/actions/catalogActions';
import { selectors } from '../../../support/selectors';

/**
 * Carrinho do visitante (sem login).
 *
 * Esta e a versao reescrita do teste que veio no PR do QA pleno (ver
 * docs/05-code-review.md): dado dinamico vindo da API, sem sleep, sem id nem
 * preco escrito fixo, e asserts que conferem o calculo (total = preco x qtd).
 */
describe('Carrinho - visitante', { tags: ['@regression', '@cart'] }, () => {
  it('adiciona um produto e o carrinho reflete produto, preco e total', () => {
    getFirstProduct().then((produto) => {
      addProductToCart(produto.id);
      openCart();

      cy.get(selectors.cart.rowById(produto.id)).should('exist');

      // Total da linha = preco unitario x quantidade (nao um valor chumbado).
      cy.get(selectors.cart.quantityByRow(produto.id))
        .invoke('text')
        .then((qtdText) => {
          const qtd = Number(qtdText.trim());
          const precoUnit = priceToNumber(produto.price);
          cy.get(selectors.cart.totalByRow(produto.id))
            .invoke('text')
            .then((totalText) => {
              expect(priceToNumber(totalText)).to.eq(precoUnit * qtd);
            });
        });
    });
  });

  it('remove o produto e o carrinho fica vazio', () => {
    getFirstProduct().then((produto) => {
      addProductToCart(produto.id);
      openCart();
      removeProduct(produto.id);
      cy.get(selectors.cart.emptyCart).should('be.visible');
    });
  });
});
