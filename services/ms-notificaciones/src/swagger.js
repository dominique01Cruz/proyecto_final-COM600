const swaggerUi = require('swagger-ui-express');
const yaml = require('js-yaml');
const fs = require('fs');
const path = require('path');

module.exports = function montarSwagger(app) {
  const doc = yaml.load(
    fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8')
  );
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(doc));
  app.get('/openapi.yaml', (_req, res) => {
    res.set('Content-Type', 'application/yaml');
    res.sendFile(path.join(__dirname, '..', 'openapi.yaml'));
  });
};
