const User = require("../models/user");
const Rol = require("../models/rol");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const keys = require("../config/keys");
const storage = require("../utils/cloud_storage");

module.exports = {
  async updateWithoutImage(req, res) {
    try {
      const user = req.body; //tenemos que parsear para usar firebase
      const userId = await User.updateWithoutImage(user);
      const updatedUser = await User.findById(userId);
      updatedUser.session_token = user.session_token;
      res.status(201).json({
        success: true,
        message: "Usuario actualizado correctamente",
        data: updatedUser,
      });
    } catch (error) {
      return res.status(501).json({
        success: false,
        message: "Hubo un error con lla actualización del usuario",
        error,
      });
    }
  },

  async updateWithImage(req, res) {
    try {
      const user = JSON.parse(req.body.user); //tenemos que parsear para usar firebase
      const files = req.files;
      if (files.length > 0) {
        const path = `image_${Date.now()}`; //nombre de la imagen
        const url = await storage(files[0], path);

        if (url != undefined && url != null) {
          user.photo_url = url;
        }
      }
      const userId = await User.update(user);
      const updatedUser = await User.findById(userId);
      updatedUser.session_token = user.session_token;
      return res.status(201).json({
        success: true,
        message: "Se actualizo correctamente",
        data: updatedUser,
      });
    } catch (error) {
      return res.status(501).json({
        success: false,
        message: "Hubo un error con la actualizacion del usuario",
        error,
      });
    }
  },
  async registerWithImage(req, res) {
    try {
      const rawUser = req.body.user;
      if (!rawUser) throw new Error("Falta el campo user en el body");

      const user = JSON.parse(rawUser);
      const files = req.files ?? [];

      if (files.length > 0) {
        const path = `image_${Date.now()}`;
        const url = await storage(files[0], path);
        if (url) user.photo_url = url;
      }

      const userId = await User.create(user);
      user.id = `${userId}`;
      const token = jwt.sign(
        { id: user.id, email: user.email },
        keys.secretOrKey
      );
      user.session_token = `JWT ${token}`;
      await Rol.create(user.id, 2);

      res.status(201).json({
        success: true,
        message: "El registro se realizó correctamente",
        data: user,
      });
    } catch (error) {
      console.error("Error en registerWithImage:", error);
      res.status(500).json({
        // usa 500 para errores internos genéricos
        success: false,
        message: "Error en la creación del usuario",
        error: error.message || error,
      });
    }
  },

  async register(req, res) {
    try {
      const user = req.body; //Capturando datos del cliente
      const userId = await User.create(user);
      user.id = `${userId}`;
      const token = jwt.sign(
        { id: user.id, email: user.email },
        keys.secretOrKey
      );
      user.session_token = `JWT ${token}`;
      return res.status(201).json({
        success: true,
        message: "Registro exitoso",
        data: user,
      });
    } catch (error) {
      return res.status(501).json({
        success: false,
        message: "Hubo un error en el registro del usuario",
        error,
      });
    }
  },

  async login(req, res) {
    try {
      const email = req.body.email;
      const password = req.body.password;
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "El email no fue encontrado",
        });
      }
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "La contraseña es incorrecta",
        });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        keys.secretOrKey
      );
      user.session_token = `JWT ${token}`;

      return res.status(201).json({
        success: true,
        message: "El usuario fue autenticado",
        data: user,
      });
    } catch (error) {
      return res.status(501).json({
        success: false,
        message: "Hubo un error en la autenticacion del usuario",
        error,
      });
    }
  },
};
