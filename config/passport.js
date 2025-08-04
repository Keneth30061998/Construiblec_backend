const JwtStrategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const Keys = require("./keys");
const User = require("../models/user");

module.exports = (passport) => {
  const opts = {};
  opts.jwtFromRequest = ExtractJwt.fromAuthHeaderWithScheme("JWT");
  opts.secretOrKey = Keys.secretOrKey;
  passport.use(
    new JwtStrategy(opts, async (jwt_payload, done) => {
      try {
        console.log(`Verificando JWT para ID: ${jwt_payload.id}`);
        
        const user = await User.findById(jwt_payload.id);

        if (user) {
          console.log(`Usuario autenticado: ${user.email}`);
          return done(null, user);
        } else {
          console.warn(`Usuario no encontrado con ID: ${jwt_payload.id}`);
          return done(null, false);
        }
      } catch (err) {
        console.error('Error autenticando usuario en Passport:', err.message || err);
        // Manejo específico si la base de datos está caída o se agotó el tiempo
        if (err.code === 'ETIMEDOUT') {
          console.error('Tiempo de espera agotado al consultar la base de datos');
        }
        return done(err, false); // retorna el error para evitar que caiga todo el sistema
      }
    })
  );
};
