const pool = require('../config/config');

const Propiedad = {};

Propiedad.findByFilters = async (filters) => {
  const whereClauses = [];
  const values = [];

  if (filters.location) {
    whereClauses.push('location LIKE ?');
    values.push(`%${filters.location}%`);
  }

  if (filters.minPrice) {
    whereClauses.push('price_price >= ?');
    values.push(filters.minPrice);
  }

  if (filters.maxPrice) {
    whereClauses.push('price_price <= ?');
    values.push(filters.maxPrice);
  }

  if (filters.roomType) {
    whereClauses.push('roomType = ?');
    values.push(filters.roomType);
  }

  if (filters.propertyType) {
    whereClauses.push('propertyType = ?');
    values.push(filters.propertyType);
  }

  if (filters.personCapacity) {
    whereClauses.push('personCapacity >= ?');
    values.push(filters.personCapacity);
  }

  let sql = `
    SELECT
      id,
      seoTitle,
      title,
      location,
      coordinates_latitude,
      coordinates_longitude,
      price_price,
      rating_value,
      roomType,
      propertyType,
      personCapacity
    FROM Propiedades_Airbnb
  `;

  if (whereClauses.length > 0) {
    sql += ' WHERE ' + whereClauses.join(' AND ');
  }

  const [rows] = await pool.query(sql, values);
  return rows;
};

module.exports = Propiedad;
