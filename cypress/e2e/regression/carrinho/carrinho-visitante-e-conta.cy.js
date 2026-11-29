import { createAccountViaApi, loginViaUi } from '../../../support/actions/accountActions';
import { addProductToCart, openCart } from '../../../support/actions/cartActions';
import { getFirstProduct } from '../../../support/actions/catalogActions';
import { selectors } from '../../../support/selectors';

/**
 * Frente 3 do desafio: o que acontece com o carrinho quando o visitante entra e
 * sai da conta.
 *
 * Comportamento esperado (premissa, ver estrategia): o carrinho montado como
 * visitante se mantem ao entrar na conta, e persiste associado a conta entre
 * sessoes (sair e voltar nao perde o item).
 */
describe('Carrinho - visitante e conta', { tags: ['@regression', '@cart'] }, () => {
  it('o carrinho do visitante e mantido ao entrar na conta e persiste apos re-login', () => {
    createAccountViaApi().then((user) => {
      getFirstProduct().then((produto) => {
        // 1. Visitante (sem login) monta o carrinho.
        addProductToCart(produto.id);
        openCart();
        cy.get(selectors.cart.rowById(produto.id)).should('exist');

        // 2. Entra na conta: o item do visitante continua no carrinho.
        loginViaUi(user);
        openCart();
        cy.get(selectors.cart.rowById(produto.id)).should('exist');

        // 3. Sai e volta: o carrinho persiste associado a conta.
        cy.get(selectors.header.logout).click();
        loginViaUi(user);
        openCart();
        cy.get(selectors.cart.rowById(produto.id)).should('exist');
      });
    });
  });
});
