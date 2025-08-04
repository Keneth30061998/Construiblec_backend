const pool = require('../config/config');

const Rol = {};

Rol.create = async ( id_user, id_rol) => {
    const sql = `
        INSERT INTO
            user_has_roles(
                id_user,
                id_rol,
                created_at,
                updated_at
            )
        VALUES (?, ?, ?, ?)

    `;

    const [res] = await pool.query(
        sql,
        [
            id_user,
            id_rol,
            new Date(),
            new Date(),
        ]
    );
    console.log('Rol asignado. Id: ', res.insertId);
    return res.insertId;

}

module.exports = Rol;