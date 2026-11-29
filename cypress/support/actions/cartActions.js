/**
 * App Actions de carrinho.
 *
 * Acoes expressas na linguagem do usuario ("adicione o produto X ao carrinho").
 * Os seletores vem do mapa central; o produto vem do catalogo (dado dinamico).
 */
import { selectors } from '../selectors';

const { products, cart } = selectors;

/** Adiciona ao carrinho, pela tela, o produto cujo id e conhecido. */
export function addProductToCart(productId) {
  cy.visit('/products');
  // Seletor por data-product-id: estavel e independente de ordem/posicao no grid.
  cy.get(`a.add-to-cart[data-product-id="${productId}"]`).first().click();
  cy.get(products.continueShopping).should('be.visible').click();
}

/** Vai para a pagina do carrinho. */
export function openCart() {
  cy.visit('/view_cart');
  cy.get(cart.table).should('be.visible');
}

/** Remove um item do carrinho pelo id do produto. */
export function removeProduct(productId) {
  cy.get(cart.deleteByRow(productId)).click();
  cy.get(cart.rowById(productId)).should('not.exist');
}
