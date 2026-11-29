/**
 * Mapa central de seletores.
 *
 * Decisao de arquitetura (ver DECISOES.md): nao usamos Page Objects classicos,
 * mas concentramos TODOS os seletores aqui. Se a tela mudar, muda-se em um
 * unico arquivo, sem caca aos seletores espalhados pelos testes. As App Actions
 * consomem este mapa; os testes nunca escrevem um seletor cru.
 *
 * Preferencia: atributos data-qa quando o produto os expoe; CSS estavel como
 * fallback. Evitamos seletores frageis (posicao, texto volatil, nth-child).
 */
export const selectors = {
  header: {
    loginNavLink: 'a[href="/login"]',
    cartNavLink: 'a[href="/view_cart"]',
    loggedInAs: 'a:contains("Logged in as")',
    logout: 'a[href="/logout"]',
    deleteAccount: 'a[href="/delete_account"]',
  },

  auth: {
    signupName: '[data-qa="signup-name"]',
    signupEmail: '[data-qa="signup-email"]',
    signupButton: '[data-qa="signup-button"]',
    loginEmail: '[data-qa="login-email"]',
    loginPassword: '[data-qa="login-password"]',
    loginButton: '[data-qa="login-button"]',
    loginError: '.login-form p[style*="color: red"]',
  },

  products: {
    list: '.features_items .product-image-wrapper',
    addToCartByOverlay: '.product-overlay .add-to-cart',
    viewCartModalLink: '.modal-content a[href="/view_cart"]',
    continueShopping: '.modal-footer .btn',
  },

  cart: {
    table: '#cart_info_table',
    rowById: (productId) => `#product-${productId}`,
    quantityByRow: (productId) => `#product-${productId} .cart_quantity button`,
    priceByRow: (productId) => `#product-${productId} .cart_price p`,
    totalByRow: (productId) => `#product-${productId} .cart_total_price`,
    deleteByRow: (productId) => `#product-${productId} .cart_quantity_delete`,
    emptyCart: '#empty_cart',
    proceedToCheckout: '.check_out',
  },

  checkout: {
    addressDelivery: '#address_delivery',
    orderReviewTable: '#cart_info',
    commentTextarea: '.form-control[name="message"]',
    placeOrder: '.check_out, a[href="/payment"]',
  },

  payment: {
    nameOnCard: '[data-qa="name-on-card"]',
    cardNumber: '[data-qa="card-number"]',
    cvc: '[data-qa="cvc"]',
    expiryMonth: '[data-qa="expiry-month"]',
    expiryYear: '[data-qa="expiry-year"]',
    payButton: '[data-qa="pay-button"]',
    orderConfirmation: '[data-qa="order-placed"], .order-placed',
  },
};
