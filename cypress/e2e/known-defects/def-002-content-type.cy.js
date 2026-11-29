import { api } from '../../support/api/apiClient';

/**
 * DEF-002 | Severidade: Media | Ref: docs/03-relatorio-de-defeitos.md#def-002
 *
 * As respostas sao JSON mas chegam com Content-Type: text/html. Qualquer cliente
 * que confie no cabecalho (ou faca parsing automatico por tipo) quebra.
 *
 * Afirma o comportamento CORRETO -> FALHA hoje.
 */
describe('DEF-002 - Content-Type das respostas da API', { tags: ['@known-defect'] }, () => {
  it('[FALHA ESPERADA] /productsList deveria responder application/json', () => {
    api.getProducts().then((res) => {
      expect(res.headers['content-type']).to.match(/application\/json/);
    });
  });
});
