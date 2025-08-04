const pool = require("../config/config");
const bcrypt = require("bcryptjs");

const User = {};

//funcion para actualizr los datos sin imagen
User.updateWithoutImage = async (user) => {
  const sql = `
    UPDATE
      users
    SET
      name = ?,
      lastname = ?,
      phone = ?,
      ci = ?,
      updated_at = ?
    WHERE
      id = ?
  `;

  await pool.query(sql, [
    user.name,
    user.lastname,
    user.phone,
    user.ci,
    new Date(),
    user.id,
  ]);
  return user.id.toString();
};

//funcion para actualizar datos con imagen
User.update = async (user) => {
  const sql = `
    UPDATE
      users
    SET
      name = ?,
      lastname = ?,
      phone = ?,
      photo_url = ?,
      ci = ?,
      updated_at = ?
    WHERE
      id = ?
  `;
  await pool.query(sql, [
    user.name,
    user.lastname,
    user.phone,
    user.photo_url,
    user.ci,
    new Date(),
    user.id,
  ]);
  return user.id.toString();
};

//funcion para encontrar un usuario por su email
User.findByEmail = async (email) => {
  const sql = `
        select
            U.id,
            U.email,
            U.name,
            U.lastname,
            U.photo_url,
            U.ci,
            U.phone,
            U.password,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'id', CONVERT(R.id, char),
                    'name', R.name,
                    'image', R.image,
                    'route', R.route
                )
            ) as roles
        from 
            users as  U
        inner join
            user_has_roles as UHR
        on 
            UHR.id_user = U.id
        inner join
            roles as R
        on R.id = UHR.id_rol
        where email = ?
        group by U.id
    `;

  const [rows] = await pool.query(sql, [email]);
  if (rows.length > 0) {
    rows[0].id = rows[0].id.toString();
    return rows[0];
  }
  return null;
};

//funcion para encontrar un usuario por su id
User.findById = async (id) => {
  const sql = `
        select
            CONVERT(U.id, char) as id,
            U.email,
            U.name,
            U.lastname,
            U.photo_url,
            U.ci,
            U.phone,
            U.password,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'id', CONVERT(R.id, char),
                    'name', R.name,
                    'image', R.image,
                    'route', R.route
                )
            ) as roles
        from 
            users as  U
        inner join
            user_has_roles as UHR
        inner join
            roles as R
        on 
            UHR.id_rol = R.id            
        on 
            UHR.id_user = U.id
        where U.id = ?
        group by U.id
    `;

  const [rows] = await pool.query(sql, [id]);
  return rows[0];
};

//funcion para crear/registrar un nuevo usuario
User.create = async (user) => {
  //para encriptar la contraseña del usuario
  const hash = await bcrypt.hash(user.password, 10);

  const sql = `
        INSERT INTO
            users(
                name,
                lastname,
                email,
                ci,
                password,
                phone,
                photo_url,
                created_at,
                updated_at
            )
        VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
  const [res] = await pool.query(sql, [
    user.name,
    user.lastname,
    user.email,
    user.ci,
    hash,
    user.phone,
    user.photo_url,
    new Date(),
    new Date(),
  ]);
  return res.insertId.toString();
};

module.exports = User;
