import { api } from '../../support/api/apiClient';

/**
 * DEF-001 | Severidade: Alta | Ref: docs/03-relatorio-de-defeitos.md#def-001
 *
 * A API nao usa o status HTTP para comunicar o resultado. Devolve SEMPRE 200 e
 * esconde o codigo real no corpo (responseCode). Um metodo nao suportado deveria
 * responder 405; uma validacao falha deveria responder 400.
 *
 * Estes testes afirmam o comportamento CORRETO e, por isso, FALHAM hoje.
 * Quando o defeito for corrigido, eles passam a passar (viram regressao).
 */
describe('DEF-001 - semantica de status HTTP', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] POST em /productsList deveria responder 405', () => {
    api.raw('POST', '/productsList').then((res) => {
      expect(res.status, 'status HTTP real').to.eq(405);
    });
  });

  it('[FALHA ESPERADA] PUT em /brandsList deveria responder 405', () => {
    api.raw('PUT', '/brandsList').then((res) => {
      expect(res.status, 'status HTTP real').to.eq(405);
    });
  });

  it('[FALHA ESPERADA] /searchProduct sem parametro deveria responder 400', () => {
    api.raw('POST', '/searchProduct').then((res) => {
      expect(res.status, 'status HTTP real').to.eq(400);
    });
  });
});
