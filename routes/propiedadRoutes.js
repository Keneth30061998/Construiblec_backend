const propiedadController = require('../controllers/propiedadController');

module.exports = (app) => {
  app.get('/api/propiedades', propiedadController.findByFilters);
};
