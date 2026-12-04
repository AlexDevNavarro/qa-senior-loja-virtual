describe('Carrinho', () => {
  it('adiciona produto', () => {
    cy.visit('https://www.automationexercise.com/products')
    cy.wait(5000)
    cy.get('.productinfo > .btn').eq(0).click()
    cy.wait(2000)
    cy.get('.modal-footer > .btn').click()
    cy.visit('https://www.automationexercise.com/view_cart')
    cy.get('#product-1').should('exist')
    cy.get('.cart_total_price').should('contain', 'Rs. 500')
  })

  it('faz login e confere o carrinho', () => {
    cy.visit('https://www.automationexercise.com/login')
    cy.get('[data-qa="login-email"]').type('teste.qa@gmail.com')
    cy.get('[data-qa="login-password"]').type('Senha@123')
    cy.get('[data-qa="login-button"]').click()
    cy.wait(3000)
    cy.visit('https://www.automationexercise.com/view_cart')
    cy.get('#product-1').should('exist')
  })

  it('remove produto', () => {
    cy.visit('https://www.automationexercise.com/view_cart')
    cy.get('.cart_quantity_delete').click({ force: true })
    cy.get('#product-1').should('not.exist')
  })
})
