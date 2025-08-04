const Propiedad = require('../models/propiedad');

module.exports = {
  async findByFilters(req, res) {
    try {
      const filters = req.query; // filtros desde la URL

      const propiedades = await Propiedad.findByFilters(filters);
      res.status(200).json({
        success: true,
        message: 'Propiedades encontradas',
        data: propiedades,
      });
    } catch (error) {
      console.error('Error al buscar propiedades:', error);
      res.status(500).json({
        success: false,
        message: 'Error al buscar propiedades',
        error: error.message,
      });
    }
  },
};
