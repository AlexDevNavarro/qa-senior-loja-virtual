/**
 * Validador de contrato de API baseado em JSON Schema (AJV).
 *
 * Roda no processo do Node (via cy.task) para nao carregar AJV no bundle do
 * browser. O schema descreve o contrato ESPERADO; se a resposta divergir, o
 * teste falha mostrando exatamente qual campo quebrou o contrato.
 */
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

function validateSchema({ schema, data }) {
  const validate = ajv.compile(schema);
  const valid = validate(data);
  return {
    valid,
    errors: valid ? [] : validate.errors.map((e) => `${e.instancePath || '(root)'} ${e.message}`),
  };
}

module.exports = { validateSchema };
