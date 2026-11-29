import { registerAndLogin } from '../../../support/actions/accountActions';
import { addProductToCart, openCart } from '../../../support/actions/cartActions';
import { getFirstProduct } from '../../../support/actions/catalogActions';
import {
  proceedToCheckout,
  placeOrder,
  payWithFakeCard,
} from '../../../support/actions/checkoutActions';
import { selectors } from '../../../support/selectors';

/**
 * Frente 1 do desafio: pedido e fatura de ponta a ponta.
 * Conta criada pela API, compra feita pela tela, confirmacao conferida.
 */
describe('Pedido - compra de ponta a ponta', { tags: ['@regression', '@checkout'] }, () => {
  it('cliente logado compra um produto e recebe a confirmacao do pedido', () => {
    registerAndLogin().then((user) => {
      getFirstProduct().then((produto) => {
        addProductToCart(produto.id);
        openCart();
        proceedToCheckout();

        // A revisao do pedido deve mostrar o produto comprado.
        cy.get(selectors.checkout.orderReviewTable).should('contain', produto.name);

        placeOrder();
        payWithFakeCard(user.firstname);

        cy.contains(/order placed|congratulations|order has been confirmed/i).should('be.visible');
      });
    });
  });
});
