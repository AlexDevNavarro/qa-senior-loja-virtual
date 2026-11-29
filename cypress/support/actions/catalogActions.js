/**
 * App Actions de catalogo.
 *
 * Fonte unica de dados dinamicos: nenhum teste escreve id de produto ou preco
 * fixo. Quem precisa de um produto pede aqui, e o dado vem da API no momento da
 * execucao. Se o catalogo mudar, os testes continuam valendo.
 */
import { api } from '../api/apiClient';

/** Primeiro produto da lista (determinístico para asserts de UI). */
export function getFirstProduct() {
  return api.getProducts().then((res) => {
    expect(res.body.products, 'catalogo tem produtos').to.have.length.greaterThan(0);
    return res.body.products[0];
  });
}

/** Produto aleatorio do catalogo (bom para espalhar cobertura sem acoplar a 1 id). */
export function getRandomProduct() {
  return api.getProducts().then((res) => {
    const list = res.body.products;
    expect(list, 'catalogo tem produtos').to.have.length.greaterThan(0);
    return list[Math.floor(Math.random() * list.length)];
  });
}

/** Converte "Rs. 500" em 500 para conferencia de totais. */
export function priceToNumber(priceString) {
  return Number(String(priceString).replace(/[^0-9]/g, ''));
}
