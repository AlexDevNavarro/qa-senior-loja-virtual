/**
 * App Actions de checkout e pagamento.
 * Dados de cartao sao SEMPRE ficticios (regra do ambiente).
 */
import { selectors } from '../selectors';

const { cart, checkout, payment } = selectors;

export function proceedToCheckout() {
  cy.get(cart.proceedToCheckout).first().click();
}

/** Preenche um comentario e confirma o pedido na tela de revisao. */
export function placeOrder(comment = 'Pedido de teste automatizado - QA') {
  cy.get(checkout.commentTextarea).type(comment);
  cy.contains('a', 'Place Order').click();
}

/** Paga com cartao ficticio. */
export function payWithFakeCard(nameOnCard) {
  cy.get(payment.nameOnCard).type(nameOnCard);
  cy.get(payment.cardNumber).type('4111111111111111');
  cy.get(payment.cvc).type('123');
  cy.get(payment.expiryMonth).type('12');
  cy.get(payment.expiryYear).type('2030');
  cy.get(payment.payButton).click();
}
