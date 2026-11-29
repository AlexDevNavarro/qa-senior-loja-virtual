const { defineConfig } = require('cypress');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Carrega a configuracao do ambiente alvo.
 *
 * A mesma suite roda em qualquer ambiente trocando apenas a variavel:
 *   npx cypress run --env configFile=staging
 *
 * Precedencia: variavel de ambiente do SO (CYPRESS_*) > arquivo do ambiente > default.
 * Nenhuma credencial fica no repositorio: o que for secreto vem de .env / CI.
 */
function loadEnvironmentConfig(configFile) {
  const file = path.resolve('cypress', 'config', `${configFile}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Config de ambiente nao encontrada: ${file}. Ambientes validos: ` +
        fs.readdirSync(path.resolve('cypress', 'config')).join(', ')
    );
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

module.exports = defineConfig({
  // Sem retry global escondendo instabilidade real: 1 retry em run (ambiente
  // compartilhado devolve 503 intermitente), 0 em modo interativo para o dev ver a falha.
  retries: { runMode: 1, openMode: 0 },
  defaultCommandTimeout: 10000,
  requestTimeout: 15000,
  responseTimeout: 15000,
  video: true,
  screenshotOnRunFailure: true,
  watchForFileChanges: false,
  blockHosts: [
    '*.googlesyndication.com',
    '*.doubleclick.net',
    '*.google-analytics.com',
    '*.googletagmanager.com',
    '*.googletagservices.com',
    '*.adtrafficquality.google',
    'fundingchoicesmessages.google.com',
  ],
  e2e: {
    setupNodeEvents(on, config) {
      // eslint-disable-next-line global-require
      const { validateSchema } = require('./cypress/support/api/schemaValidator');
      on('task', {
        validateSchema,
        log(message) {
          console.log(message);
          return null;
        },
      });

      const target = config.env.configFile || 'production';
      const envConfig = loadEnvironmentConfig(target);

      config.baseUrl = process.env.CYPRESS_BASE_URL || envConfig.baseUrl;
      config.env = {
        ...config.env,
        ...envConfig,
        environmentName: target,
        apiUrl: process.env.CYPRESS_API_URL || envConfig.apiUrl,
        // Filtro por tag ad-hoc (ex.: --env grepTags=@api): quando ativo, nem abre
        // os specs sem teste correspondente. Os portoes principais usam --spec por
        // pasta (ver package.json); grep e so para recortes pontuais.
        grepFilterSpecs: true,
        grepOmitFiltered: true,
      };

      // eslint-disable-next-line global-require
      require('@cypress/grep/src/plugin')(config);
      return config;
    },
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
  },
});
