import { api } from '../../../support/api/apiClient';

/**
 * Metodos que nao deveriam ser aceitos (Parte 4 do escopo).
 *
 * Mapeia o comportamento ATUAL (regressao) e evidencia uma inconsistencia real
 * do contrato, que reforça o DEF-001:
 *
 *  - Nos endpoints da lista oficial, metodo errado volta HTTP 200 com
 *    {responseCode: 405} no corpo (tratamento proprio da aplicacao).
 *  - Em metodos NAO documentados, o framework responde o HTTP 405 nativo com
 *    corpo {"detail": "Method ... not allowed."} (formato diferente).
 *
 * Ou seja: a mesma situacao ("metodo nao permitido") tem dois contratos
 * diferentes. Um cliente nao tem como tratar isso de forma consistente.
 * A expectativa correta (sempre HTTP 405, formato unico) vive em known-defects.
 */
describe('Contrato de API - metodos nao aceitos', { tags: ['@regression', '@api'] }, () => {
  context('endpoints da lista oficial: 405 no CORPO, HTTP 200', () => {
    const casos = [
      { metodo: 'POST', rota: '/productsList' },
      { metodo: 'PUT', rota: '/brandsList' },
      { metodo: 'DELETE', rota: '/verifyLogin' },
    ];
    casos.forEach(({ metodo, rota }) => {
      it(`${metodo} ${rota} -> HTTP 200 + responseCode 405 no corpo`, () => {
        api.raw(metodo, rota).then((res) => {
          expect(res.status, 'HTTP real (hoje 200 - ver DEF-001)').to.eq(200);
          expect(res.body.responseCode).to.eq(405);
          expect(res.body.message).to.match(/not supported/i);
        });
      });
    });
  });

  context('metodos nao documentados: HTTP 405 nativo, outro formato', () => {
    const casos = [
      { metodo: 'GET', rota: '/createAccount' },
      { metodo: 'GET', rota: '/deleteAccount' },
      { metodo: 'GET', rota: '/updateAccount' },
    ];
    casos.forEach(({ metodo, rota }) => {
      it(`${metodo} ${rota} -> HTTP 405 nativo + {detail}`, () => {
        api.raw(metodo, rota).then((res) => {
          expect(res.status, 'aqui o HTTP 405 vem correto').to.eq(405);
          expect(res.body).to.have.property('detail');
          expect(res.body.detail).to.match(/not allowed/i);
        });
      });
    });
  });
});
